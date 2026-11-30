
export const config = {
  findContact: {
    title: 'Add contact',
    subtitle: 'We search by name or ORCID in RSD database',
    label: 'Find or add contact',
    help: 'Type at least 2 letters, use first name, last name or ORCID',
    validation: {
      // custom validation rule, not in use by react-hook-form
      minLength: 2,
    }
  },
  modal:{
    title: 'Contact',
    name:{
      label: 'Contact Name',
      help: 'Type the contact name',
      validation:{
        required: 'Valid markdown URL is required',
        maxLength: {value: 200, message: 'Maximum length is 200'},
      }
    },
    description:{
      label: 'Contact Description',
      help: 'Provide role, affiliation',
      validation:{
        // required: 'Valid markdown URL is required',
        maxLength: {value: 400, message: 'Maximum length is 400'},
      }
    },
    email:{
      label: 'Contact email',
      help: 'Provide contact email to be shown on the page',
      validation:{
        required: 'Valid markdown URL is required',
        maxLength: {value: 200, message: 'Maximum length is 200'},
      }
    },
    telephone:{
      label: 'Telephone number',
      help: 'Provide complete telephone number to be shown on the page.',
      validation:{
        maxLength: {value: 200, message: 'Maximum length is 200'},
      }
    },
    address:{
      label: 'Contact address',
      help: 'Provide contact address to be shown on the page.',
      validation:{
        maxLength: {value: 500, message: 'Maximum length is 500'},
      }
    }
  }
}
