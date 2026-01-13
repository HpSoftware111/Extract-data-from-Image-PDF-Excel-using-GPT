import { Box } from '@mui/material'
import React, { FC } from 'react'
import Image from './Image'
import Text from './Text'

interface IconOutlinedBtnProps {
  icon?: any,
  title: string,
  isRtl?: boolean,
  goTo: () => void,
}

const IconOutlinedBtn: FC<IconOutlinedBtnProps> = (props) => {
  const { icon, title, goTo } = props
  const movePage = () => {
    goTo()
  }

  return (
    <Box onClick={movePage} className="h-10 md:ml-4 px-4 w-fit flex flex-row gap-3 items-center justify-center min-w-[200px] rounded-lg border border-gray-100 hover:border-gray-600 cursor-pointer">
      {
        icon &&
        <Image source={icon} classes='w-6 h-6 object-contain' />
      }
      <Text title={title} kind={"content"} classes={"!text-black !font-semibold"} />
    </Box>
  )
}

export default IconOutlinedBtn
