import Button from '@mui/material/Button'
import React, { FC, useRef } from 'react'

import { Any } from '../types'
import Image from './Image'

interface CommonButtonPropTypes {
  title?: string,
  kind?:
  'main' |
  'dark' |
  'darkNotHover' |
  'light' |
  'red' |
  'custom' |
  'gray' |
  'grayHoverBlack' |
  'gray3' |
  'gray5' |
  'gray100' |
  'gray200' |
  'gray850' |
  'transparentUnderline' |
  '',
  classes?: string,
  icon?: any,
  suffix?: any,
  iconClasses?: string,
  disabled?: boolean,
  suffixClasses?: string,
  onAction: () => void,
  type?: string,
  children?: any,
}


const CommonButton: FC<CommonButtonPropTypes | Any> = (props) => {
  const {
    title,
    kind = 'dark',
    icon,
    classes = '',
    suffix,
    disabled = false,
    iconClasses,
    suffixClasses,
    onAction = () => { },
    type = 'text',
    children
  } = props

  const styles = () => {
    switch (kind) {
      case 'main':
        return `!text-white ${disabled ? '!bg-gray-500' : '!bg-orange-primary'} hover:!bg-red-500`
      case 'dark':
        return '!text-white !bg-gray-900 hover:!bg-red-500'
      case 'darkNotHover':
        return '!text-white !bg-gray-900'
      case 'light':
        return '!text-gray-900 !bg-white hover:!text-white hover:!bg-red-500'
      case 'red':
        return '!text-white !bg-red-500 hover:!bg-red-600'
      case 'gray':
        return '!bg-gray-50 !text-gray-900 hover:!bg-gray-100'
      case 'grayHoverBlack':
        return '!bg-gray-50 !text-gray-900 hover:!bg-black hover:!text-white'
      case 'gray3':
        return '!bg-gray-3 !text-gray-500 hover:!bg-gray-100'
      case 'gray5':
        return ' !text-gray-500 hover:!bg-gray-1000'
      case 'gray100':
        return 'bg-gray-100 !text-black '
      case 'gray200':
        return ' !text-gray-500 !bg-gray-200'
      case 'gray850':
        return ' !text-[#BABABA] !bg-gray-850 hover:!bg-[#2d2b2b]'
      case 'transparentUnderline':
        return ' !text-gray-800 !bg-transparent !underline !underline-offset-1 !w-fit'
      default:
        return ''
    }
  }

  const hiddenFileInput = useRef<any>(null)
  const handleClick = () => {
    hiddenFileInput.current.click()
  }

  const onFileChange = (event: any) => {
    onAction(event.target.files[0])
  }

  return (
    <>
      <Button
        className={`w-full !rounded-2xl h-12 !text-sm !normal-case !font-normal ${styles()} ${classes}`}
        onClick={(e) => {
          if (type === 'upload') {
            handleClick()
          } else {
            e.preventDefault()
            e.stopPropagation()
            onAction()
          }
        }}
        disabled={disabled}
      >
        {icon && <Image source={icon} classes={iconClasses} />}
        {children ? children : title}
        {suffix && <Image source={suffix} classes={suffixClasses} />}
      </Button>
      {
        type === 'upload' &&
        <input type={"file"} className='hidden' ref={hiddenFileInput} onChange={onFileChange} />
      }
    </>
  )
}

export default CommonButton
