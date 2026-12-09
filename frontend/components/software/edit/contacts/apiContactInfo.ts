import logger from '~/utils/logger'
import {createJsonHeaders, extractReturnMessage, getBaseUrl} from '~/utils/fetchHelpers'

type ContactBase = {
  name: string
  description: string|null
  email: string|null
  telephone: string|null
  address: string|null
  avatar_id: string|null
}

export type EditContact = ContactBase & {
  id: string
}

export type NewContact = ContactBase & {
  position: number
}

export type ContactInfoProps= EditContact & NewContact & {
  contact_info_id: string
}

export async function getContactInfoForSoftware({software,token}:{software:string,token:string}){
  try{
    // build url
    const url = `${getBaseUrl()}/rpc/contacts_for_software?software_id=${software}`
    // make request
    const resp = await fetch(url, {
      method: 'GET',
      headers: {
        ...createJsonHeaders(token),
      }
    })

    if (resp.status === 200) {
      return await resp.json() as ContactInfoProps[]
    }
    logger(`getContactInfoForSoftware: ${resp.status} - ${resp.statusText}: [${url}]`, 'warn')
    // query not found
    return []
  }catch(e:any){
    logger(`getContactInfoForSoftware: ${e?.message}`, 'error')
    return []
  }
}

export async function addContactInfoForSoftware({contact,software,token}:{contact:NewContact, software:string, token:string}){
  try{

  }catch(e:any){
    logger(`addContactInfoForSoftware: ${e?.message}`, 'error')
  }
}

export async function updateContactInfo({contact,token}:{contact:EditContact, token:string}){
  try{
    const url = `${getBaseUrl()}/contact_info?id=eq.${contact.id}`
    const resp = await fetch(url, {
      method: 'PATCH',
      headers: {
        ...createJsonHeaders(token),
      },
      body: JSON.stringify(contact)
    })
    return extractReturnMessage(resp)
  }catch(e:any){
    logger(`updateContactInfo: ${e?.message}`, 'error')
    return {
      status: 500,
      message: e?.message
    }
  }
}

export async function patchContactPositions({contacts,token}:{contacts:ContactInfoProps[],token:string}){
  try{
    if (contacts.length === 0) return {
      status: 400,
      message: 'Empty contacts list'
    }
    // create all requests
    const requests = contacts.map(contact => {
      const url = `${getBaseUrl()}/contact_for_software?id=eq.${contact.id}`
      return fetch(url, {
        method: 'PATCH',
        headers: {
          ...createJsonHeaders(token),
        },
        // just update position!
        body: JSON.stringify({
          position: contact.position
        })
      })
    })
    // execute them in parallel
    const responses = await Promise.all(requests)
    // check for errors
    return extractReturnMessage(responses[0])
  }catch(e:any){
    logger(`patchContactPositions: ${e?.message}`, 'error')
    return {
      status: 500,
      message: e?.message
    }
  }
}

export async function deleteContactInfoForSoftware({id,token}:{id:string,token:string}){
  try{
    const url = `${getBaseUrl()}/contact_for_software?id=eq.${id}`
    const resp = await fetch(url, {
      method: 'DELETE',
      headers: {
        ...createJsonHeaders(token),
      }
    })
    return extractReturnMessage(resp, id)
  }catch(e:any){
    logger(`deleteContactInfoForSoftware: ${e?.message}`, 'error')
    return {
      status: 500,
      message: e?.message
    }
  }
}
