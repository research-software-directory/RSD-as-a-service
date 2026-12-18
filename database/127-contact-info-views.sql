
-- RPC: Get ordered contacts for a specific software item
CREATE FUNCTION contacts_for_software(software_id UUID)
RETURNS TABLE (
  id UUID,
  contact_info_id UUID,
  "position" INT,
  name VARCHAR(200),
  description VARCHAR(400),
  email VARCHAR(200),
  telephone VARCHAR(200),
  address VARCHAR(500),
  avatar_id VARCHAR(40),
  updated_at TIMESTAMPTZ NOT NULL
)
LANGUAGE sql STABLE AS
$$
  SELECT
    cfs.id,
    ci.id AS contact_info_id,
    cfs.position,
    ci.name,
    ci.description,
    ci.email,
    ci.telephone,
    ci.address,
    ci.avatar_id,
    ci.updated_at
  FROM
    contact_for_software cfs
  INNER JOIN
    contact_info ci ON ci.id = cfs.contact_info
  WHERE
    cfs.software = software_id
  ORDER BY
    cfs.position ASC NULLS LAST, ci.name ASC;
$$;

-- RPC: Get ordered contacts for a specific project item
CREATE FUNCTION contacts_for_project(project_id UUID)
RETURNS TABLE (
  id UUID,
  contact_info_id UUID,
  "position" INT,
  name VARCHAR(200),
  description VARCHAR(400),
  email VARCHAR(200),
  telephone VARCHAR(200),
  address VARCHAR(500),
  avatar_id VARCHAR(40)
)
LANGUAGE sql STABLE AS
$$
  SELECT
    cfp.id,
    ci.id AS contact_info_id,
    cfp.position,
    ci.name,
    ci.description,
    ci.email,
    ci.telephone,
    ci.address,
    ci.avatar_id
  FROM
    contact_for_project cfp
  INNER JOIN
    contact_info ci ON ci.id = cfp.contact_info
  WHERE
    cfp.project = project_id
  ORDER BY
    cfp.position ASC NULLS LAST, ci.name ASC;
$$;
