'use client'

import {notFound} from 'next/navigation'
import {useProfileContext} from '../context/ProfileContext'
import ReactMarkdownWithSettings from '~/components/layout/ReactMarkdownWithSettings'
import BaseSurfaceRounded from '~/components/layout/BaseSurfaceRounded'

export default function ProfileProjects() {
  const {about_me} = useProfileContext()

  // if there is about_me markdown defined for profile
  if (about_me){
    return (
      <BaseSurfaceRounded className='flex-1'>
        {/* ARTICLE BODY (markdown) */}
        <ReactMarkdownWithSettings
          markdown={about_me}
          className='p-4 md:pt-8 xl:w-[64rem] xl:mx-auto'
        />
      </BaseSurfaceRounded>
    )
  }

  // else return no content
  // NOTE! this will be shown only if deep linking is used
  return notFound()

}
