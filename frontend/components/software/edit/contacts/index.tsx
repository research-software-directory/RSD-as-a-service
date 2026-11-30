
'use client'

import Button from '@mui/material/Button'

import {Person} from '~/types/Contributor'
import StatusForReaders from '~/components/a11y/StatusForReaders'
import EditSectionTitle from '~/components/layout/EditSectionTitle'
import EditSection from '~/components/layout/EditSection'
import ContributorPrivacyHint from '~/components/layout/ContributorPrivacyHint'
import ConfirmDeleteModal from '~/components/layout/ConfirmDeleteModal'
import FindPerson from '~/components/person/FindPerson'
import {AggregatedPerson} from '~/components/person/groupByOrcid'
import useSoftwareContext from '~/components/software/edit/context/useSoftwareContext'
import {NewContact} from './apiContactInfo'
import useSoftwareContacts from './useSoftwareContacts'
import {config} from './config'
import SortableContactsList from './SortableContactsList'
import EditContactModal from './EditContactModal'

export default function EditSoftwareContributors() {
  const {software} = useSoftwareContext()
  const {
    loading,modal,contacts,notification,
    onSubmitEditModal,deleteContact,
    onSortedContacs, onEditContact, onDeleteContact,
    closeModals,setModal
  } = useSoftwareContacts()


  function onCreateContact(person: Person) {
    // debugger
    if (person && software?.id) {
      // construct contributor
      const contact:NewContact = {
        name: `${person.given_names} ${person.family_names}`,
        description: `${person.role}, ${person.affiliation}`,
        email: person.email_address,
        telephone: null,
        address: null,
        avatar_id: person.avatar_id,
        position: contacts.length + 1
      }
      // show modal and pass data
      setModal({
        edit: {
          open: true,
          contact
        },
        delete: {
          open: false
        }
      })
    }
  }

  function onFoundPerson(person:AggregatedPerson){
    if (person && software?.id) {
      const contact:NewContact = {
        name: `${person.given_names} ${person.family_names}`,
        description:`${person.role_options[0]}, ${person.affiliation_options[0]}`,
        email: person.email_options[0],
        telephone: null,
        address: null,
        avatar_id: person.avatar_options[0],
        position: contacts.length + 1
      }
      // show modal and pass data
      setModal({
        edit: {
          open: true,
          contact
        },
        delete: {
          open: false
        }
      })

    }
  }

  return (
    <>
      <EditSection
        className='md:flex md:flex-col-reverse md:justify-end xl:grid xl:grid-cols-[3fr_2fr] xl:px-0 xl:gap-[3rem]'
      >
        <StatusForReaders message={notification}/>
        <section
          aria-label={`${contacts?.length ?? 0} contacts`}
          className="py-4"
        >
          <h2 className="flex pr-4 pb-4 justify-between">
            <span>Contacts</span>
            <span>{contacts?.length}</span>
          </h2>
          <SortableContactsList
            contacts={contacts}
            onEdit={onEditContact}
            onDelete={onDeleteContact}
            onSorted={onSortedContacs}
          />
        </section>
        <section
          aria-label="Add contact"
          className="py-4">
          <EditSectionTitle
            title={config.findContact.title}
            subtitle={config.findContact.subtitle}
          />
          <FindPerson
            onCreate={onCreateContact}
            onAdd={onFoundPerson}
            config={{
              minLength: config.findContact.validation.minLength,
              label: config.findContact.label,
              help: config.findContact.help,
              // clear options after selection
              reset: true,
              // DO NOT include ORCID api?
              include_orcid: false
            }}
          />
          <ContributorPrivacyHint />
          <div className="pt-8 pb-0">
            <Button>New contact</Button>
          </div>
        </section>
      </EditSection>
      {modal.edit.open && modal.edit.contact ?
        <EditContactModal
          // pos={modal.edit.pos}
          contact={modal.edit.contact}
          onCancel={closeModals}
          onSubmit={onSubmitEditModal}
        />
        : null
      }
      {modal.delete.open ?
        <ConfirmDeleteModal
          open={modal.delete.open}
          title="Remove contact"
          body={
            <p>Are you sure you want to remove <strong>{modal.delete.displayName ?? 'No name'}</strong> from contacts?</p>
          }
          onCancel={closeModals}
          onDelete={()=>{
            if (typeof modal.delete.id != 'undefined'){
              deleteContact({
                id: modal.delete.id,
                displayName: modal.delete.displayName ?? 'No name'
              })
            }
            closeModals()
          }}
        />
        : null
      }
    </>
  )
}
