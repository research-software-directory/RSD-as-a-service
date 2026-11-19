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
  const displayInitials = item.name.split(' ').map(i => i[0]).join('')

  // console.group('SortableContactItem')
  // console.log('displayInitials...', displayInitials)
  // console.log('item...', item)
  // console.groupEnd()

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
            displayInitials={displayInitials}
          />
        </ListItemAvatar>
      }
      <ListItemText primary={item.name} secondary={
        `${item.description}, ${item.email}`
      } />
    </SortableListItem>
  )
}
