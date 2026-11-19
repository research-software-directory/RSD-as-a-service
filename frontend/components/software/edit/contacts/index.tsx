
'use client'

import StatusForReaders from '~/components/a11y/StatusForReaders'
import EditSectionTitle from '~/components/layout/EditSectionTitle'
import EditSection from '~/components/layout/EditSection'
import ConfirmDeleteModal from '~/components/layout/ConfirmDeleteModal'
import useSoftwareContext from '~/components/software/edit/context/useSoftwareContext'
import {ContactInfoProps, NewContact} from './apiContactInfo'
import useSoftwareContacts from './useSoftwareContacts'
import {config} from './config'
import SortableContactsList from './SortableContactsList'
import EditContactModal from './EditContactModal'
import FindContact from './FindContact'
import ContactInfo from './ContactInfo'

export default function EditSoftwareContacts() {
  const {software} = useSoftwareContext()
  const {
    modal,contacts,notification,
    onSubmitEditModal,deleteContact,
    onSortedContacts,onEditContact,
    onDeleteContact,closeModals,
    onContactForSoftware, setModal
  } = useSoftwareContacts()

  // console.group('EditSoftwareContacts')
  // console.log('contacts...', contacts)
  // console.log('software...', software)
  // console.log('loading...', loading)
  // console.log('modal...', modal)
  // console.log('notification...', notification)
  // console.groupEnd()

  function onCreateContact(contact: NewContact) {
    // debugger
    if (contact && software?.id) {
      contact.position = contacts.length + 1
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

  function onFoundContact(contact:ContactInfoProps){
    if (contact && software?.id) {
      // convert to expected format
      const data = {
        contact_info: contact.id,
        software: software?.id,
        position: contacts.length + 1
      }
      // add existing contact_info entry to this software immediately
      onContactForSoftware({data,name: contact.name})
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
            onSorted={onSortedContacts}
          />
        </section>
        <section
          aria-label="Add contact"
          className="py-4">
          <EditSectionTitle
            title={config.findContact.title}
            subtitle={config.findContact.subtitle}
          />
          <FindContact
            onCreate={onCreateContact}
            onAdd={onFoundContact}
            config={{
              minLength: config.findContact.validation.minLength,
              label: config.findContact.label,
              help: config.findContact.help,
              // clear options after selection
              reset: true
            }}
          />
          <ContactInfo />
        </section>
      </EditSection>
      {modal.edit.open && modal.edit.contact ?
        <EditContactModal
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
