-- ---------------------------------
-- CONTACTS TABLE
-- ---------------------------------
CREATE TABLE contact_info (
	id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
	name VARCHAR(200) NOT NULL,
	description VARCHAR(400),
	email VARCHAR(200) NOT NULL,
	telephone VARCHAR(200),
	address VARCHAR(500),
	avatar_id VARCHAR(40) REFERENCES image(id),
	created_at TIMESTAMPTZ NOT NULL,
	updated_at TIMESTAMPTZ NOT NULL
);

-- Case-insensitive unique index on email
CREATE UNIQUE INDEX contact_info_email_unique_idx ON contact_info (LOWER(TRIM(email)));

-- SANITISE INSERT
CREATE FUNCTION sanitise_insert_contact_info() RETURNS TRIGGER LANGUAGE plpgsql AS
$$
BEGIN
	NEW.id = gen_random_uuid();
	NEW.email = LOWER(TRIM(NEW.email));
	NEW.created_at = CURRENT_TIMESTAMP;
	NEW.updated_at = NEW.created_at;
	return NEW;
END
$$;
CREATE TRIGGER sanitise_insert_contact_info BEFORE INSERT ON contact_info FOR EACH ROW EXECUTE PROCEDURE sanitise_insert_contact_info();

-- SANITISE UPDATE
CREATE FUNCTION sanitise_update_contact_info() RETURNS TRIGGER LANGUAGE plpgsql AS
$$
BEGIN
	NEW.id = OLD.id;
	NEW.email = LOWER(TRIM(NEW.email));
	NEW.created_at = OLD.created_at;
	NEW.updated_at = CURRENT_TIMESTAMP;
	return NEW;
END
$$;
CREATE TRIGGER sanitise_update_contact_info BEFORE UPDATE ON contact_info FOR EACH ROW EXECUTE PROCEDURE sanitise_update_contact_info();

-- CLEANUP ORPHANED contact_info RECORDS
-- After deleting entry in contact_for_software OR contact_for_project this trigger is called
-- see TRIGGERS cleanup_orphaned_contact_for_software and cleanup_orphaned_contact_for_project
CREATE FUNCTION delete_orphaned_contact_info() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS
$$
DECLARE
	v_avatar_id VARCHAR(40);
BEGIN
	IF NOT EXISTS (
		SELECT 1 FROM contact_for_software WHERE contact_info = OLD.contact_info
	) AND NOT EXISTS (
		SELECT 1 FROM contact_for_project WHERE contact_info = OLD.contact_info
	) THEN
		-- delete item from contact_info table
		DELETE FROM contact_info WHERE id = OLD.contact_info
		RETURNING avatar_id INTO v_avatar_id;

		-- delete the avatar image BUT ignore if still referenced by other tables/rows
		IF v_avatar_id IS NOT NULL THEN
			BEGIN
				DELETE FROM image WHERE id = v_avatar_id;
			EXCEPTION
				WHEN foreign_key_violation THEN
					-- Image is still used elsewhere; ignore error
					NULL;
			END;
		END IF;
	END IF;
	RETURN OLD;
END
$$;

-- ------------------------------------------------
-- CONTACT FOR SOFTWARE
-- ------------------------------------------------
CREATE TABLE contact_for_software (
	id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
	contact_info UUID REFERENCES contact_info (id) NOT NULL,
	software UUID REFERENCES software (id) NOT NULL,
	position INTEGER
);

CREATE INDEX contact_for_software_software_idx ON contact_for_software(software);
CREATE INDEX contact_for_software_contact_idx ON contact_for_software(contact_info);
CREATE UNIQUE INDEX contact_for_software_unique_idx ON contact_for_software(software, contact_info);

CREATE TRIGGER cleanup_orphaned_contact_for_software
	AFTER DELETE ON contact_for_software
	FOR EACH ROW EXECUTE FUNCTION delete_orphaned_contact_info();

--
-- ROW LEVEL SECURITY (RLS) FOR contact_for_software
--
ALTER TABLE contact_for_software ENABLE ROW LEVEL SECURITY;

CREATE POLICY anyone_can_read ON contact_for_software FOR SELECT
	TO rsd_web_anon, rsd_user
	USING (true);

CREATE POLICY maintainer_all_rights ON contact_for_software FOR ALL
	TO rsd_user
	USING (software IN (SELECT software_of_current_maintainer()))
	WITH CHECK (software IN (SELECT software_of_current_maintainer()));

CREATE POLICY admin_all_rights ON contact_for_software FOR ALL
	TO rsd_admin
	USING (true)
	WITH CHECK (true);


-- ----------------------------------
-- CONTACT FOR PROJECT
-- ----------------------------------
CREATE TABLE contact_for_project (
	id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
	contact_info UUID REFERENCES contact_info (id) NOT NULL,
	project UUID REFERENCES project (id) NOT NULL,
	position INTEGER
);

CREATE INDEX contact_for_project_project_idx ON contact_for_project(project);
CREATE INDEX contact_for_project_contact_idx ON contact_for_project(contact_info);
CREATE UNIQUE INDEX contact_for_project_unique_idx ON contact_for_project(project, contact_info);

CREATE TRIGGER cleanup_orphaned_contact_for_project
	AFTER DELETE ON contact_for_project
	FOR EACH ROW EXECUTE FUNCTION delete_orphaned_contact_info();

--
-- ROW LEVEL SECURITY (RLS) FOR contact_for_project
--
ALTER TABLE contact_for_project ENABLE ROW LEVEL SECURITY;

CREATE POLICY anyone_can_read ON contact_for_project FOR SELECT
	TO rsd_web_anon, rsd_user
	USING (true);

CREATE POLICY maintainer_all_rights ON contact_for_project FOR ALL
	TO rsd_user
	USING (project IN (SELECT projects_of_current_maintainer()))
	WITH CHECK (project IN (SELECT projects_of_current_maintainer()));

CREATE POLICY admin_all_rights ON contact_for_project FOR ALL
	TO rsd_admin
	USING (true)
	WITH CHECK (true);


--
-- ROW LEVEL SECURITY (RLS) FOR contact_info
--
ALTER TABLE contact_info ENABLE ROW LEVEL SECURITY;

-- Anyone (anonymous and logged-in) can read contact info
CREATE POLICY anyone_can_read ON contact_info FOR SELECT
	TO rsd_web_anon, rsd_user
	USING (true);

-- Authenticated users can insert new contact records (mirrors the `image` table pattern in RSD)
CREATE POLICY user_can_insert ON contact_info FOR INSERT
	TO rsd_user
	WITH CHECK (true);

-- Only maintainers of a linked software or project can update the contact info
CREATE POLICY maintainer_can_update ON contact_info FOR UPDATE
	TO rsd_user
	USING (
		id IN (
			SELECT contact_info FROM contact_for_software
			WHERE software IN (SELECT software_of_current_maintainer())
		)
		OR id IN (
			SELECT contact_info FROM contact_for_project
			WHERE project IN (SELECT projects_of_current_maintainer())
		)
	)
	WITH CHECK (true);

-- Only maintainers of a linked software or project can delete the contact info
CREATE POLICY maintainer_can_delete ON contact_info FOR DELETE
	TO rsd_user
	USING (
		id IN (
			SELECT contact_info FROM contact_for_software
			WHERE software IN (SELECT software_of_current_maintainer())
		)
		OR id IN (
			SELECT contact_info FROM contact_for_project
			WHERE project IN (SELECT projects_of_current_maintainer())
		)
	);

-- Admins have full access
CREATE POLICY admin_all_rights ON contact_info FOR ALL
	TO rsd_admin
	USING (true)
	WITH CHECK (true);
