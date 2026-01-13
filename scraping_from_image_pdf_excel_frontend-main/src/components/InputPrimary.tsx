import { Box, TextField } from '@mui/material'
import React, { FC } from 'react'
import Image from './Image'

interface InputPrimaryProps {
  placeholder?: string,
  icon?: any,
  isRtl?: boolean,
  handleValue: (text: string) => void,
  defaultValue?: string
}

const InputPrimary: FC<InputPrimaryProps> = (props) => {
  const { placeholder = "", icon, isRtl = true, handleValue, defaultValue = "" } = props
  const paddingHorizental = icon ? (isRtl ? { paddingRight: '48px' } : { paddingLeft: '48px' }) : {}
  const iconPositon = isRtl ? 'right-3' : 'left-3'

  const handleChange = (event: any) => {
    handleValue(event.target.value)
  }

  return (
    <Box className="relative">
      <TextField
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChange={handleChange}
        sx={[{
          width: '100%',
          '& .MuiOutlinedInput-input': {
            padding: '12.5px',
            ...paddingHorizental
          },
          '& .MuiInputBase-root.MuiOutlinedInput-root': {
            backgroundColor: 'white !important',
          },
          '& .MuiInputLabel-outlined ': {
            display: 'none',
          },
          '& .MuiFormHelperText-root ': {
            marginLeft: 0,
            paddingLeft: 0,
            fontSize: 14,
            color: '#FF0909',
          },
          '& .MuiInputBase-root.MuiOutlinedInput-root ::placeholder': {
            color: '#B5B5B5 !important',
            fontWeight: '300 !important',
            fontSize: 14,
          },
          '& .MuiOutlinedInput-root': {
            '&.Mui-focused fieldset': {
              borderWidth: 1,
              borderColor: '#82C441',
            },
          },
          '& legend': { display: 'none' },
          '& fieldset': { top: 0 },
        }]}
      />
      {
        icon &&
        <Image source={icon} classes={`${'absolute w-6 h-6 object-contain top-3'} ${iconPositon}`} />
      }
    </Box>
  )
}

export default InputPrimary
