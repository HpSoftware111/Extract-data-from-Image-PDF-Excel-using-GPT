import { Box } from '@mui/material'
import React, { FC } from 'react'
import { useAuth } from '../hooks/useAuth'

interface LoadingProviderProps {
  children: any
}

const LoadingProvider: FC<LoadingProviderProps> = ({ children }) => {

  const { openModal } = useAuth()

  const sx = openModal? { filter: 'blur(8px)'}: {}
  return (
    <Box sx={sx}>
      {children}
    </Box>
  )
}

export default LoadingProvider
