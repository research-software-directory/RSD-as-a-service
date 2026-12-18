
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import {UseFormSetValue, useForm} from 'react-hook-form'


import useSmallScreen from '~/config/useSmallScreen'
import ControlledImageInput, {FormInputsForImage} from '~/components/form/ControlledImageInput'
import ControlledTextField from '~/components/form/ControlledTextField'
import SubmitButtonWithListener from '~/components/form/SubmitButtonWithListener'
import {ContactInfoProps, NewContact} from './apiContactInfo'
import {config} from './config'

export type EditContactForm = NewContact & {
  id?: string
  contact_info_id?: string
  // new image to upload
  logo_id: string | null
  logo_b64: string | null
  logo_mime_type: string | null
}

type EditContactModalProps = {
  onCancel: () => void,
  onSubmit: (data:EditContactForm) => void,
  // onDeleteLogo: (logo_id:string) => void,
  contact: NewContact | ContactInfoProps
  // pos?: number
}

const formId='edit-organisation-modal'

export default function EditOrganisationModal({onCancel, onSubmit, contact}: EditContactModalProps) {
  const smallScreen = useSmallScreen()
  const {handleSubmit, watch, control, register, setValue, formState:{isValid,isDirty}} = useForm<EditContactForm>({
    mode: 'onChange',
    defaultValues: {
      ...contact,
      logo_id: contact.avatar_id,
      logo_b64: null,
      logo_mime_type: null
    }
  })

  const [
    name,description,email,telephone,address,logo_id,logo_b64
  ] = watch([
    'name','description','email','telephone','address','logo_id','logo_b64'
  ])

  return (
    <Dialog
      // use fullScreen modal for small screens (< 600px)
      fullScreen={smallScreen}
      open={true}
      onClose={onCancel}
    >
      <DialogTitle>
        {config.modal.title}
      </DialogTitle>
      <form
        id={formId}
        onSubmit={handleSubmit((data) => onSubmit(data))}
        autoComplete="off"
      >
        {/* hidden inputs */}
        <input type="hidden"
          {...register('id')}
        />
        <input type="hidden"
          {...register('position')}
        />
        <input type="hidden"
          {...register('logo_id')}
        />
        <input type="hidden"
          {...register('logo_b64')}
        />
        <input type="hidden"
          {...register('logo_mime_type')}
        />
        <DialogContent>
          <section className="grid grid-cols-[1fr_3fr] gap-8">
            <ControlledImageInput
              name={name}
              logo_id={logo_id}
              logo_b64={logo_b64}
              setValue={setValue as unknown as UseFormSetValue<FormInputsForImage>}
            />
            <div className="flex flex-col gap-4">
              <ControlledTextField
                control={control}
                options={{
                  name: 'name',
                  label: config.modal.name.label,
                  useNull: true,
                  defaultValue: name,
                  helperTextMessage: config.modal.name.help,
                  helperTextCnt: `${name?.length || 0}/${config.modal.name.validation.maxLength.value}`
                }}
                rules={config.modal.name.validation}
              />
              <ControlledTextField
                control={control}
                options={{
                  name: 'description',
                  label: config.modal.description.label,
                  useNull: true,
                  defaultValue: description,
                  helperTextMessage: config.modal.description.help,
                  helperTextCnt: `${description?.length || 0}/${config.modal.description.validation.maxLength.value}`,
                }}
                rules={config.modal.description.validation}
              />
            </div>
          </section>
          <div className="flex gap-4">
            <ControlledTextField
              control={control}
              options={{
                type: 'email',
                name: 'email',
                label: config.modal.email.label,
                useNull: true,
                defaultValue: email,
                helperTextMessage: config.modal.email.help,
                helperTextCnt: `${email?.length ?? 0}/${config.modal.email.validation.maxLength.value}`,
              }}

              rules={config.modal.email.validation}
            />
            <ControlledTextField
              control={control}
              options={{
                name: 'telephone',
                label: config.modal.telephone.label,
                useNull: true,
                defaultValue: telephone,
                helperTextMessage: config.modal.telephone.help,
                helperTextCnt: `${telephone?.length ?? 0}/${config.modal.telephone.validation.maxLength.value}`,
              }}
              rules={config.modal.telephone.validation}
            />
          </div>
          <ControlledTextField
            control={control}
            options={{
              name: 'address',
              label: config.modal.address.label,
              useNull: true,
              multiline: true,
              rows: 3,
              defaultValue: address,
              helperTextMessage: config.modal.address.help,
              helperTextCnt: `${address?.length ?? 0}/${config.modal.address.validation.maxLength.value}`,
            }}
            rules={config.modal.address.validation}
          />

        </DialogContent>
        <DialogActions>
          <SubmitButtonWithListener
            formId={formId}
            disabled={isSaveDisabled()}
          />
          <Button
            onClick={onCancel}
            color="secondary"
          >
            Cancel
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
  function isSaveDisabled() {

    if (isValid === false) return true
    if (isDirty === false) return true

    return false
  }
}
