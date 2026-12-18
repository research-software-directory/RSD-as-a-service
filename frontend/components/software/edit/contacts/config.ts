
export const config = {
  findContact: {
    title: 'Add contact info',
    subtitle: 'We search by name or email in existing RSD contacts',
    label: 'Find or add contact',
    help: 'Type at least 2 letters of name or email',
    validation: {
      // custom validation rule, not in use by react-hook-form
      minLength: 2,
    }
  },
  modal:{
    title: 'Contact info',
    name:{
      label: 'Title',
      help: 'Type the contact name',
      validation:{
        required: 'Name is required',
        minLength: {value: 2, message: 'Minimum length is 2'},
        maxLength: {value: 200, message: 'Maximum length is 200'},
      }
    },
    description:{
      label: 'Description',
      help: 'Text under the title',
      validation:{
        maxLength: {value: 400, message: 'Maximum length is 400'},
      }
    },
    email:{
      label: 'Contact email',
      help: 'Email shown on page',
      validation:{
        required: 'Valid email is required',
        maxLength: {value: 200, message: 'Maximum length is 200'},
        pattern: {
          value: /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
          message: 'Invalid email address'
        }
      }
    },
    telephone:{
      label: 'Telephone number',
      help: 'Telephone number for contact.',
      validation:{
        maxLength: {value: 200, message: 'Maximum length is 200'},
      }
    },
    address:{
      label: 'Contact address',
      help: 'Address shown on the page.',
      validation:{
        maxLength: {value: 500, message: 'Maximum length is 500'},
      }
    }
  }
}
