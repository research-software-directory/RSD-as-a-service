
import Alert from '@mui/material/Alert'

export default function ContributorPrivacyHint() {
  return (
    <>
      <Alert severity="info" sx={{marginTop:'1rem'}}>
        You can search for existing contact entries by name or email.
        If you cannot find existing contact entry that fits your needs you can use first option in the dropdown with the text <strong>Add ...</strong>
      </Alert>
      <Alert severity="warning" sx={{marginTop:'1rem'}}>
        If you use existing contact entry it will be shared among multiple instances. When contact entry is changed it will be changed in all instances where it is used.
      </Alert>
    </>
  )
}
