import { Box } from '@mui/material'
import CircularProgress from '@mui/material/CircularProgress'
import React, { FC } from 'react'
import Text from './Text'


interface ColorBtnProps {
  color?: string,
  shadowColor?: string,
  onAction?: () => void,
  title: string,
  classes?: string,
  textClasses?: string,
  isLoading?: boolean,
  height?: number
}

const ColorBtnAnother: FC<ColorBtnProps> = (props) => {

  const { color = 'orange-primary', onAction = () => { }, title, classes, textClasses, isLoading = false, shadowColor = 'primary' } = props

  const btnColor = `bg-${color}`
  const shadow = shadowColor === 'primary' ? 'shadow-custom' : 'shadow-secondary'
  return (
    <Box onClick={onAction} sx={{ height: 50 }} className={`${" w-fit px-6 rounded-lg flex flex-col items-center justify-center cursor-pointer "} ${shadow} ${btnColor} ${classes}`}>
      {
        isLoading ? <CircularProgress size={18} color='warning' /> :
          <Text title={title} kind={"content"} classes={`text-white ${textClasses}`} />
      }
    </Box>
  )
}

export default ColorBtnAnother
