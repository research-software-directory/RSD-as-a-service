
import {useCallback, useEffect, useState} from 'react'
import {useSession} from '~/auth/AuthProvider'
import {saveBase64Image} from '~/utils/editImage'
import useSnackbar from '~/components/snackbar/useSnackbar'
import {ScreenReaderMessage} from '~/components/a11y/StatusForReaders'
import useSoftwareContext from '~/components/software/edit/context/useSoftwareContext'
import {ModalProps, ModalStates} from '~/components/software/edit/editSoftwareTypes'
import {ContactInfoProps, deleteContactInfoForSoftware, EditContact, getContactInfoForSoftware, NewContact, patchContactPositions, updateContactInfo} from './apiContactInfo'
import {EditContactForm} from './EditContactModal'

type EditContactModal = ModalProps & {
  contact?: ContactInfoProps | NewContact
}

export default function useSoftwareContacts() {
  const {token} = useSession()
  const {software} = useSoftwareContext()
  const {showErrorMessage} = useSnackbar()
  const [loading, setLoading] = useState(true)
  const [contacts, setContacts] = useState<ContactInfoProps[]>([])
  const [notification, setNotification] = useState<ScreenReaderMessage>('')
  const [modal, setModal] = useState<ModalStates<EditContactModal>>({
    edit: {
      open: false
    },
    delete: {
      open: false
    }
  })

  const getContacts = useCallback(async()=>{
    // make call
    const data = await getContactInfoForSoftware({software:software.id,token})
    // update local state
    setContacts(data)
    setLoading(false)
  },[software.id,token])

  const addContact = useCallback(async(contact:NewContact)=>{
    if (software.id && token){
      // console.log('addContact...', contact)

      setNotification({
        prio: 'assertive',
        text: `${contact.name} added to contacts list.`
      })
    }
  },[software.id,token])

  const updateContact = useCallback(async(contact:ContactInfoProps)=>{
    if (software.id && token){
      // console.log('updateContact...', contact)
      if (contact?.avatar_id?.startsWith('data:')){
        const upload = await saveBase64Image({
          base64: contact.avatar_id,
          token
        })
        // debugger
        if (upload.status === 201) {
          // update avatar_id
          contact.avatar_id = upload.message
        } else {
          showErrorMessage(`Failed to upload image. ${upload.message}`)
          return
        }
      }
      const data:EditContact={
        id: contact.contact_info_id,
        name: contact.name,
        description: contact.description,
        email: contact.email,
        telephone: contact.telephone,
        address: contact.address,
        avatar_id: contact.avatar_id
      }
      const resp = await updateContactInfo({
        contact: data,
        token
      })
      if (resp.status === 200) {
        setNotification({
          prio: 'assertive',
          text: `${contact.name} successfully updated.`
        })
        // reload
        getContacts()
      } else {
        showErrorMessage(`Failed to update contact. ${resp.message}`)
        setNotification('Failed to update contact. Try again later.')
      }
    }
  },[software.id,token,getContacts])

  const onSubmitEditModal = useCallback(async(data:EditContactForm)=>{
    debugger
    if (data.id && data.contact_info_id){
      updateContact({
        id: data.id,
        contact_info_id: data.contact_info_id,
        name: data.name,
        description: data.description,
        email: data.email,
        telephone: data.telephone,
        address: data.address,
        avatar_id: data.avatar_b64,
        position: data.position
      })
    }else{
      addContact({
        name: data.name,
        description: data.description,
        email: data.email,
        telephone: data.telephone,
        address: data.address,
        avatar_id: data.avatar_b64,
        position: data.position
      })
    }
    // close modals
    setModal({
      edit:{open:false},
      delete:{open:false}
    })
  },[addContact,updateContact])

  const onSortedContacs = useCallback(async(newList:ContactInfoProps[])=>{
    if (newList.length > 0){
      const oldList = [...contacts]
      // update ui first
      setContacts(newList)
      // update db
      const resp = await patchContactPositions({
        contacts: newList,
        token
      })
      // debugger
      if (resp.status !== 200) {
        // revert back
        setContacts(oldList)
        // show error message
        showErrorMessage(`Failed to update contact positions. ${resp.message}`)
        setNotification('Failed to update contact positions. Try again later.')
      }
      setNotification('Contact position in the list successfully changed.')
    }
  // ignore showErrorMessage dependency
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[token,contacts])

  const deleteContact = useCallback(async({id,displayName}:{id:string,displayName:string})=>{
    if (software.id && token){

      const resp = await deleteContactInfoForSoftware({id,token})

      if (resp.status===200){
        // console.log('deleteContact...', contact)
        setNotification(`${displayName} removed from contacts`)
        // reload list
        getContacts()
      }else{
        showErrorMessage(`Failed to remove contact. ${resp.message}`)
      }
    }
  // ignore showErrorMessage
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[software.id,token])

  // Show edit modal with contact values
  const onEditContact = useCallback((contact:ContactInfoProps)=>{
    // open modal for editing
    setModal({
      edit: {
        open: true,
        contact
      },
      delete: {
        open: false
      }
    })
  },[])

  // Show delete modal
  const onDeleteContact = useCallback((contact:ContactInfoProps)=>{
    // open modal for delete
    setModal({
      edit: {
        open: false,
      },
      delete: {
        open: true,
        id: contact.id,
        displayName: contact.name
      }
    })
  },[])

  const closeModals = useCallback(()=>{
    setModal({
      edit:{open:false},
      delete:{open:false}
    })
  },[])

  // load initial list of contacts
  useEffect(() => {
    let abort = false
    if (software.id && token && !abort) getContacts()
    return ()=>{abort = true}
  },[software.id,token,getContacts])

  return {
    loading,
    contacts,
    notification,
    modal,
    setModal,
    addContact,
    updateContact,
    deleteContact,
    onEditContact,
    onDeleteContact,
    onSortedContacs,
    onSubmitEditModal,
    closeModals
  }
}
