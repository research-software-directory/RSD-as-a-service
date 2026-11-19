import {useId} from 'react'
import logger from '~/utils/logger'
import {createJsonHeaders, extractReturnMessage, getBaseUrl} from '~/utils/fetchHelpers'
import {AutocompleteOption} from '~/types/AutocompleteOptions'

export type ContactBase = {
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

export type ContactInfoForSoftware={
  contact_info: string,
  software: string,
  position:number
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

export async function upsertContactInfo({contact,token}:{contact:ContactBase, token:string}){
  try{
    const url = `${getBaseUrl()}/contact_info`
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        ...createJsonHeaders(token),
        'Prefer': 'resolution=merge-duplicates,return=headers-only'
      },
      body: JSON.stringify(contact)
    })
    if (resp.ok) {
      const id = resp.headers.get('location')?.split('.')[1]
      if (id) {
        return {
          status: 201,
          message: id
        }
      }
      return {
        status: 400,
        message: 'Id is missing'
      }
    }
    // already exists return existing id
    if (resp.status===409){
      // debugger
      const url = `${getBaseUrl()}/contact_info?email=eq.${contact.email?.toLocaleLowerCase()}`
      const find = await fetch(url, {
        method: 'GET',
        headers: {
          ...createJsonHeaders(token)
        }})
      if (find.ok){
        const data:ContactInfoProps[] = await find.json()
        if (data.length>0){
          return {
            status: 201,
            message: data[0]?.id
          }
        }
      }
      return extractReturnMessage(resp)
    }
    return extractReturnMessage(resp)
  }catch(e:any){
    logger(`addContactInfoForSoftware: ${e?.message}`, 'error')
    return {
      status: 500,
      message: e?.message
    }
  }
}

export async function addContactInfoForSoftware({data,token}:{data:ContactInfoForSoftware, token:string}){
  try{
    const url = `${getBaseUrl()}/contact_for_software`
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        ...createJsonHeaders(token),
      },
      body: JSON.stringify(data)
    })
    return extractReturnMessage(resp)
  }catch(e:any){
    logger(`addContactInfoForSoftware: ${e?.message}`, 'error')
    return {
      status: 500,
      message: e?.message
    }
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

export async function searchForContact({searchFor,token,limit=30}:{searchFor:string,token:string,limit?:number}){
  try{
    // build query url
    const query = `&or=(name.ilike.*${searchFor}*,email.ilike.*${searchFor}*)`
    const url = `${getBaseUrl()}/contact_info?limit=${limit}${query}`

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
    logger(`searchForContact: ${resp.status} - ${resp.statusText}: [${url}]`, 'warn')
    // query not found
    return []

  }catch(e:any){
    logger(`searchForContact: ${e?.message}`, 'error')
    return []
  }
}

export function contactToAutocompleteOption(contacts:ContactInfoProps[]){
  if (!contacts) return []
  const options: AutocompleteOption<ContactInfoProps>[] = contacts.map(item => {
    return {
      key: item.email ?? useId(),
      label: item.name ?? item.email,
      data: item
    }
  })
  return options
}
