// SPDX-FileCopyrightText: 2023 - 2025 Dusan Mijatovic (Netherlands eScience Center)
// SPDX-FileCopyrightText: 2023 - 2025 Netherlands eScience Center
//
// SPDX-License-Identifier: Apache-2.0

import TerminalIcon from '@mui/icons-material/Terminal'
import ListAltIcon from '@mui/icons-material/ListAlt'
import PersonPinIcon from '@mui/icons-material/PersonPin'

import {OrganisationTabItemProps} from '~/components/organisation/tabs/OrganisationTabItems'
import config from '~/components/user/settings/about/config'

export type ProfileTabKey = 'software' | 'projects' | 'about_me'

export type ProfileTabProps = {
  [key in ProfileTabKey]: OrganisationTabItemProps
}

export const defaultTabId = 'software'

export const profileTabItems:ProfileTabProps = {
  software: {
    id:'software',
    label:({software_cnt})=>`Software (${software_cnt ?? 0})`,
    icon: <TerminalIcon />,
    isVisible: ({modules}) => modules?.includes('software')
  },
  projects:{
    id:'projects',
    label: ({project_cnt})=>`Projects (${project_cnt ?? 0})`,
    icon: <ListAltIcon />,
    isVisible: ({modules}) => modules?.includes('projects')
  },
  about_me:{
    id:'about_me',
    label: ()=>'About Me',
    icon: <PersonPinIcon />,
    isVisible: ({description}) => {
      // if description is present we show About Me page
      if (description){
        return description?.length > config.description.validation.minLength.value
      }
      return false
    }
  }
}
