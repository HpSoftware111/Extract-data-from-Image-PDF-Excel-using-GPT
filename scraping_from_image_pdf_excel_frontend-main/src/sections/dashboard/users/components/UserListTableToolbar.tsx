import React from "react"
import { Box, Toolbar, Typography } from "@mui/material"
import { Text } from "../../../../components"

interface EnhancedTableToolbarProps {
  handleOpenCreateUserModal: () => void;
}

const UserListTableToolbar = (props: EnhancedTableToolbarProps) => {
  const { handleOpenCreateUserModal } = props

  return (
    <Toolbar
      className="flex flex-row items-center"
      sx={{
        pl: { sm: 2 },
        pr: { xs: 1, sm: 1 },
        borderBottom: 'solid 1px #f1f1f1',
      }}
    >
      <Typography
        sx={{ flex: '1 1 100%' }}
        variant="h6"
        id="tableTitle"
        component="div"
      >
        Users
      </Typography>

      <Box onClick={handleOpenCreateUserModal} className="bg-orange-primary h-12 w-[124px] rounded-lg flex flex-col items-center justify-center shadow-custom cursor-pointer text-center">
        <Text title="Create User" classes="text-white" />
      </Box>
    </Toolbar>
  )
}

export default UserListTableToolbar