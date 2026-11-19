// SPDX-FileCopyrightText: 2022 - 2023 Dusan Mijatovic (dv4all)
// SPDX-FileCopyrightText: 2022 - 2023 dv4all
// SPDX-FileCopyrightText: 2023 - 2026 Dusan Mijatovic (Netherlands eScience Center)
// SPDX-FileCopyrightText: 2023 - 2026 Netherlands eScience Center
// SPDX-FileCopyrightText: 2023 Dusan Mijatovic (dv4all) (dv4all)
// SPDX-FileCopyrightText: 2026 Ewan Cahen (Netherlands eScience Center) <e.cahen@esciencecenter.nl>
//
// SPDX-License-Identifier: Apache-2.0

import {useCallback, useEffect, useState} from 'react'
import {useSession} from '~/auth/AuthProvider'
import {Contributor, PatchContributor, PersonProps} from '~/types/Contributor'
import {deleteImage, saveBase64Image} from '~/utils/editImage'
import {getDisplayName} from '~/utils/getDisplayName'
import {sortOnNumProp} from '~/utils/sortFn'
import {getPropsFromObject} from '~/utils/getPropsFromObject'
import {ScreenReaderMessage} from '~/components/a11y/StatusForReaders'
import useSnackbar from '~/components/snackbar/useSnackbar'
import useSoftwareContext from '../context/useSoftwareContext'
import {FormPerson} from '~/components/person/AggregatedPersonModal'
import {ContactBase} from '../contacts/apiContactInfo'
import useSoftwareContacts from '../contacts/useSoftwareContacts'
import {
  getRawContributorsForSoftware, postContributor,
  patchContributor, patchContributorPositions,
  deleteContributorsById
} from './apiContributors'

// TODO! remove contact person flags
// /**
//  * Replace contributor item and reset contact person flag on other items in the list
//  * if the contributor is contact person (it can be only ONE contact person in the list).
//  * @param contributor
//  * @param contributors
//  * @returns contributors (updated)
//  */
// function resetContactPersons(contributor:Contributor,contributors:Contributor[],token:string){
//   // const resetContactPersons:Contributor[] = []
//   const newList = contributors.map(item=>{
//     // if current contributor
//     if (item.id === contributor.id){
//       // replace item with new contributor data
//       return contributor
//     }else if (item.is_contact_person===true && contributor.is_contact_person===true){
//       // change item value to false because it can only be one contact person
//       item.is_contact_person = false
//       // patch contributor table without waiting for response
//       patchContributor({
//         contributor:{
//           id: item.id ?? '',
//           is_contact_person: item.is_contact_person
//         } as PatchContributor,
//         token
//       })
//       return item
//     } else {
//       return item
//     }
//   })
//   // return updated contributors list
//   return newList
// }

export default function useSoftwareContributors() {
  const {token} = useSession()
  const {software} = useSoftwareContext()
  const {showErrorMessage} = useSnackbar()
  const {addContact} = useSoftwareContacts()
  const [contributors, setContributors] = useState<Contributor[]>([])
  const [loading, setLoading] = useState(true)
  const [loadedSoftware, setLoadedSoftware] = useState<string>('')
  const [notification, setNotification] = useState<ScreenReaderMessage>('')

  const addContributor = useCallback(async(person:FormPerson)=>{
    if (software.id){
      // new base64 image to upload
      if (person?.avatar_id?.startsWith('data:')){
        const upload = await saveBase64Image({
          base64: person.avatar_id,
          token
        })
        // debugger
        if (upload.status === 201) {
          // update avatar_id
          person.avatar_id = upload.message
        } else {
          showErrorMessage(`Failed to upload image. ${upload.message}`)
          return
        }
      }
      // construct contributor
      const contributor = {
        ...getPropsFromObject(person,PersonProps,true),
        software: software.id
      } as Contributor
      // new contributor to add
      const resp = await postContributor({
        contributor,
        token
      })
      // debugger
      if (resp.status === 201) {
        // update contributor id
        contributor.id = resp.message
        // TODO! remove contact person flags
        // if (contributor.is_contact_person===true){
        //   const newList = [
        //     ...resetContactPersons(contributor,contributors,token),
        //     contributor
        //   ]
        //   setContributors(newList)
        // }else {
        const newList = [
          ...contributors,
          contributor
        ]
        setContributors(newList)
        // }
        setNotification({
          prio: 'assertive',
          text: `${contributor.given_names} added to contributors list.`
        })
      } else {
        showErrorMessage(`Failed to add contributor. ${resp.message}`)
        setNotification({
          prio: 'assertive',
          text: 'Failed to add contributor. Try again later.'
        })
      }
    }
  // ignore showErrorMessage as dependency
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[software.id,contributors,token])

  const updateContributor = useCallback(async(person:FormPerson)=>{
    if (software.id){
      // new base64 image to upload
      if (person?.avatar_id?.startsWith('data:')){
        const upload = await saveBase64Image({
          base64: person.avatar_id,
          token
        })
        // debugger
        if (upload.status === 201) {
          // update avatar_id
          person.avatar_id = upload.message
        } else {
          showErrorMessage(`Failed to upload image. ${upload.message}`)
          return
        }
      }
      if (person.initial_avatar_id && person.avatar_id !== person.initial_avatar_id){
        // debugger
        // avatar is changed, try to remove old avatar from rsd without waiting
        deleteImage({
          id: person.initial_avatar_id,
          token
        })
      }
      // construct contributor
      const contributor:PatchContributor = {
        ...getPropsFromObject(person,PersonProps,true),
        software: software.id
      }
      // update existing contributor
      const resp = await patchContributor({
        contributor,
        token
      })
      // debugger
      if (resp.status === 200) {
        // TODO! remove contact person flags
        // const newList = resetContactPersons(contributor,contributors,token)
        setContributors([
          ...contributors,
          contributor
        ])
        setNotification(`${contributor.given_names} successfully updated.`)
      } else {
        showErrorMessage(`Failed to update contributor. ${resp.message}`)
        setNotification('Failed to update contributor. Try again later.')
      }
    }
  // ignore showErrorMessage as dependency
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[software.id,contributors,token])

  const sortedContributors = useCallback(async(newList:Contributor[])=>{
    if (newList.length > 0) {
      const oldList = [...contributors]
      // update ui first
      setContributors(newList)
      // update db
      const resp = await patchContributorPositions({
        contributors: newList,
        token
      })
      // debugger
      if (resp.status !== 200) {
        // revert back
        setContributors(oldList)
        // show error message
        showErrorMessage(`Failed to update contributor positions. ${resp.message}`)
        setNotification('Failed to update contributor positions. Try again later.')
      }
      setNotification('Contributor position in the list successfully changed.')
    } else {
      setContributors([])
    }
  // ignore showErrorMessage as dependency
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[token,contributors])

  const deleteContributor = useCallback(async(contributor:Contributor)=>{
    // existing contributor
    if (contributor.id) {
      // remove from database
      const ids = [contributor.id]
      const resp = await deleteContributorsById({ids, token})
      // debugger
      if (resp.status === 200) {
        const newList = contributors
          // remove contributor from the list
          .filter(item=>item.id !== contributor.id)
          // renumber positions
          .map((item, pos) => {
            item.position = pos + 1
            return item
          })
          // order by position
          .sort((a,b)=>sortOnNumProp(a,b,'position'))
        // now patch the positions
        sortedContributors(newList)
        setNotification(`${contributor.given_names} removed from contributors`)
      } else {
        showErrorMessage(`Failed to remove ${getDisplayName(contributor)}. Error: ${resp.message}`)
        setNotification(`Failed to remove ${contributor.given_names}. Try again later.`)
      }
      // try to remove member avatar
      // without waiting for result
      if (contributor.avatar_id) {
        deleteImage({
          id: contributor.avatar_id,
          token
        })
      }
    } else {
      showErrorMessage(`Failed to remove ${getDisplayName(contributor)}. Error: contributor id missing`)
      setNotification(`Failed to remove ${contributor.given_names}. Try again later.`)
    }
  // ignore showErrorMessage as dependency
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[token,contributors,sortedContributors])

  const addToContacts = useCallback(async(contributor:Contributor)=>{
    // convert contributor to contact
    const contact:ContactBase={
      name: `${contributor.given_names} ${contributor.family_names}`,
      description: `${contributor.role}, ${contributor.affiliation}`,
      email: contributor.email_address,
      telephone: null,
      address: null,
      avatar_id: contributor.avatar_id,
    }
    // use addContact hook from useSoftwareContacts
    // it handles further
    addContact(contact)
  },[addContact])

  useEffect(() => {
    let abort = false
    const getContributors = async (software: string, token: string) => {
      setLoading(true)
      const data = await getRawContributorsForSoftware({
        software,
        token
      }) as Contributor[]
      if (abort) return
      // update state
      setContributors(data ?? [])
      setLoadedSoftware(software)
      setLoading(false)
      setNotification(`Contributors list loaded. List contains ${data?.length} items.`)
    }
    if (software?.id && token &&
      software.id !== loadedSoftware) {
      getContributors(software.id,token)
    }
    return () => { abort = true }
  }, [software?.id,loadedSoftware,token])

  return {
    loading,
    contributors,
    notification,
    addContributor,
    updateContributor,
    deleteContributor,
    sortedContributors,
    setContributors,
    addToContacts
  }
}
