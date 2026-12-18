
import {HTMLAttributes, useState} from 'react'

import {useSession} from '~/auth/AuthProvider'
import AsyncAutocompleteSC,{AutocompleteOption} from '~/components/form/AsyncAutocompleteSC'
import ContributorAvatar from '~/components/software/ContributorAvatar'
import {ContactInfoProps, contactToAutocompleteOption, NewContact, searchForContact} from './apiContactInfo'
import {getImageUrl} from '~/utils/editImage'

type FindContactProps = Readonly<{
  // create new Person
  onCreate: (contact: NewContact) => void
  // edit aggregated person
  onAdd: (contact: ContactInfoProps) => void
  config: {
    minLength: number,
    label: string,
    help: string,
    reset?: boolean,
    include_orcid?: boolean,
  }
}>

export default function FindContact({onCreate,onAdd,config}:FindContactProps) {
  const {token} = useSession()
  const [options, setOptions] = useState<AutocompleteOption<ContactInfoProps>[]>([])
  const [status, setStatus] = useState<{
    loading: boolean,
    foundFor: string | undefined
  }>({
    loading: false,
    foundFor: undefined
  })

  // console.group('FindContact')
  // console.log('options...',options)
  // console.log('status...', status)
  // console.groupEnd()

  async function searchContact(searchFor: string) {
    setStatus({loading:true,foundFor:undefined})
    const contacts = await searchForContact({
      searchFor,
      token
    })
    const options = contactToAutocompleteOption(contacts)
    // set options
    setOptions(options)
    // stop loading
    setStatus({
      loading: false,
      foundFor: searchFor
    })
  }

  function onAddContact(selected:AutocompleteOption<ContactInfoProps>) {
    if (selected?.data) {
      // debugger
      onAdd(selected.data)
      // reset options
      if (config?.reset){
        setOptions([])
      }
      setStatus({
        loading: false,
        foundFor: undefined
      })
    }
  }

  function createContact(newInputValue: string) {
    const newContact:NewContact={
      name: newInputValue,
      description: null,
      email: null,
      telephone: null,
      address: null,
      avatar_id: null,
      position: 0
    }
    if (newInputValue.includes('@')){
      // add new contributor
      newContact.email = newInputValue
      onCreate(newContact)
    }else{
      onCreate(newContact)
    }
    // reset options
    if (config?.reset){
      setOptions([])
    }
    setStatus({
      loading: false,
      foundFor: undefined
    })
  }

  function renderAddOption(props: HTMLAttributes<HTMLLIElement>,
    option: AutocompleteOption<ContactInfoProps>) {
    // if more than one option we add border at the bottom
    // we assume that first option is Add "new item"
    if (options.length > 1) {
      if (props?.className) {
        props.className+=' mb-2 border-b'
      } else {
        props.className='mb-2 border-b'
      }
    }
    return (
      <li {...props} key={option.key}>
        {/* if new option (has input) show label and count  */}
        <strong>{`Add "${option.label}"`}</strong>
      </li>
    )
  }

  function renderOption(props: HTMLAttributes<HTMLLIElement>,
    option: AutocompleteOption<ContactInfoProps>) {
    // console.log('renderOption...', option)
    // when value is not found option returns input prop
    if (option?.input) {
      // we offer an option to create this entry
      return renderAddOption(props,option)
    }

    const displayInitials = option.data?.name.split(' ').map(i => i[0]).join('')

    return (
      <li {...props} key={option.key}>
        <div className="flex-1 flex gap-2">
          <ContributorAvatar
            avatarUrl={getImageUrl(option.data?.avatar_id ?? null) ?? ''}
            displayName={option.data.name ?? ''}
            displayInitials={displayInitials}
          />
          <div className="flex-1">
            <div className="grid grid-cols-[3fr_1fr] gap-2">
              <div className="flex items-center">
                <strong><span className="flex-1">{option.label}</span></strong>
              </div>
              <span
                className="text-right"
                aria-label="Source RSD"
              >Source RSD</span>
            </div>
            <div className="py-1 text-[0.75rem]">
              {option.data.email}
            </div>
          </div>
        </div>
      </li>
    )
  }

  return (
    <section className="flex items-center">
      <AsyncAutocompleteSC
        status={status}
        options={options}
        onSearch={searchContact}
        onAdd={onAddContact}
        onCreate={createContact}
        onRenderOption={renderOption}
        config={{
          freeSolo: true,
          forceShowAdd: true,
          // pass received config
          ...config
        }}
      />
    </section>
  )
}
