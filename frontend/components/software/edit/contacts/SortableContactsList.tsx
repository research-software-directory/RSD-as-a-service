// SPDX-FileCopyrightText: 2022 - 2023 Dusan Mijatovic (dv4all)
// SPDX-FileCopyrightText: 2022 - 2023 dv4all
// SPDX-FileCopyrightText: 2023 Christian Meeßen (GFZ) <christian.meessen@gfz-potsdam.de>
// SPDX-FileCopyrightText: 2023 Helmholtz Centre Potsdam - GFZ German Research Centre for Geosciences
// SPDX-FileCopyrightText: 2026 Dusan Mijatovic (Netherlands eScience Center)
// SPDX-FileCopyrightText: 2026 Netherlands eScience Center
//
// SPDX-License-Identifier: Apache-2.0

import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'

import SortableList from '~/components/layout/SortableList'
import SortableContactItem from './SortableContactItem'
import {ContactInfoProps} from './apiContactInfo'

type SortableContactsListProps = {
  contacts: ContactInfoProps[],
  onEdit: (contact: ContactInfoProps) => void
  onDelete: (contact: ContactInfoProps) => void
  onSorted: (contacts:ContactInfoProps[])=>void
}

export default function SortableContactsList({contacts, onEdit, onDelete, onSorted}:SortableContactsListProps) {

  if (contacts.length === 0) {
    return (
      <Alert
        data-testid="no-contributor-alert"
        severity="warning" sx={{marginTop: '0.5rem'}}>
        <AlertTitle sx={{fontWeight:500}}>No contacts</AlertTitle>
        Add contact using the <strong>search form!</strong>
      </Alert>
    )
  }

  function onRenderItem(item:ContactInfoProps,index:number) {
    return <SortableContactItem
      key={item.id ?? index}
      item={item}
      onEdit={()=>onEdit(item)}
      onDelete={()=>onDelete(item)}
    />
  }

  return (
    <SortableList
      items={contacts}
      onSorted={onSorted}
      onRenderItem={onRenderItem}
    />
  )
}
