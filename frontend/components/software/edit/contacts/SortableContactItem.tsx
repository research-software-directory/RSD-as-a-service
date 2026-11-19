// SPDX-FileCopyrightText: 2022 - 2023 Dusan Mijatovic (dv4all)
// SPDX-FileCopyrightText: 2022 - 2023 dv4all
// SPDX-FileCopyrightText: 2025 - 2026 Dusan Mijatovic (Netherlands eScience Center)
// SPDX-FileCopyrightText: 2025 - 2026 Netherlands eScience Center
// SPDX-FileCopyrightText: 2026 Ewan Cahen (Netherlands eScience Center) <e.cahen@esciencecenter.nl>
//
// SPDX-License-Identifier: Apache-2.0

import ListItemText from '@mui/material/ListItemText'
import ListItemAvatar from '@mui/material/ListItemAvatar'

import {getImageUrl} from '~/utils/editImage'
import useSmallScreen from '~/config/useSmallScreen'
import SortableListItem from '~/components/layout/SortableListItem'
import SortableListItemActions from '~/components/layout/SortableListItemActions'
import ContributorAvatar from '~/components/software/ContributorAvatar'
import {ContactInfoProps} from './apiContactInfo'

type SortableContactItemProps = Readonly<{
  item: ContactInfoProps,
  onEdit: () => void,
  onDelete: () => void,
}>

export default function SortableContactItem({item, onEdit, onDelete}: SortableContactItemProps) {
  const smallScreen = useSmallScreen()
  // const displayName = getDisplayName(item)
  // const displayInitials = getDisplayInitials(item.name)

  return (
    <SortableListItem
      data-testid="contributor-item"
      key={item.id}
      item={item}
      secondaryAction={
        <SortableListItemActions
          onEdit={onEdit}
          onDelete={onDelete}
        />
      }
      sx={{
        '&:hover': {
          backgroundColor:'grey.100'
        },
      }}
    >
      {smallScreen ? null :
        <ListItemAvatar>
          <ContributorAvatar
            avatarUrl={getImageUrl(item.avatar_id) ?? ''}
            displayName={item.name ?? ''}
            displayInitials={item.name}
          />
        </ListItemAvatar>
      }
      <ListItemText primary={item.name} secondary={item.description} />
    </SortableListItem>
  )
}
