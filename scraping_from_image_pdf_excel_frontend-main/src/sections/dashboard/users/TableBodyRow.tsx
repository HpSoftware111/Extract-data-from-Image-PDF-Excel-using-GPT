import { Box, TableCell, TableRow } from "@mui/material"
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline'
import { FC } from "react"

interface RowProps {
  row: any,
  index: number,
  handleOpenEditUserModal: (selectedUser: any) => void,
  handleOpenDeleteUserModal: (selectedUser: any) => void,
}

const TableBodyRow: FC<RowProps> = (props) => {
  const {
    row,
    index,
    handleOpenEditUserModal,
    handleOpenDeleteUserModal,
  } = props

  return (
    <TableRow
      hover
      tabIndex={-1}
      sx={{ cursor: 'pointer', borderBottomColor: '#F4F5F8', borderBottomWidth: 0.5 }}
      className="relative user-list-table"
    >
      <TableCell align="left">{index + 1}</TableCell>
      <TableCell align="left" className="!truncate !max-w-[200px]">
        {`${row.user_metadata?.first_name || ''} ${row.user_metadata?.last_name || ''}`}
      </TableCell>
      <TableCell align="left" className="!truncate !max-w-[200px]">{row.email}</TableCell>
      <TableCell align="left" className="!truncate !max-w-[200px]">{row.phone || '-'}</TableCell>
      <TableCell align="left">{row.role}</TableCell>
      <TableCell align="left">{row.email_confirmed_at ? 'Yes' : 'No'}</TableCell>
      <TableCell align="left">{new Date(row.created_at).toLocaleDateString()}</TableCell>
      <TableCell align="left">{new Date(row.last_sign_in_at).toLocaleDateString()}</TableCell>
      <TableCell align="left">
        <Box className="flex w-fit flex-row items-center justify-center gap-3">
          <DriveFileRenameOutlineIcon onClick={() => handleOpenEditUserModal(row)} color='disabled' className='hover:text-black duration-200' />
          <DeleteForeverIcon onClick={() => handleOpenDeleteUserModal(row)} color='disabled' className='hover:text-black duration-200' />
        </Box>
      </TableCell>
    </TableRow>
  )
}

export default TableBodyRow