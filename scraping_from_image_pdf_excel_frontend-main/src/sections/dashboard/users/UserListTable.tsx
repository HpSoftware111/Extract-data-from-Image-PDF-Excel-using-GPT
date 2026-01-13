import { ChangeEvent, MouseEvent, useEffect, useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import TableBodyRow from './TableBodyRow'
import { Order } from '../../../types'
import { getComparator, stableSort } from '../../../utils/helpers/sortHelpers'
import { Data } from './utils/utils'
import LetterLoading from '../../../components/LetterLoading'
import UserListTableHead from './components/UserListTableHead'
import { useUser } from '../../../hooks/useUser'
import UserListTableToolbar from './components/UserListTableToolbar'

const UserListTable = () => {
  const [order, setOrder] = useState<Order>('asc')
  const [orderBy, setOrderBy] = useState<keyof Data>('created_at')
  const [page, setPage] = useState(0)
  const [dense] = useState(false)
  const [rowsPerPage, setRowsPerPage] = useState(25)

  const { fetchUsers, users, userLoading, setSelectedUser, setModalType, setOpenModal } = useUser();

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRequestSort = (
    event: MouseEvent<unknown>,
    property: keyof Data,
  ) => {
    const isAsc = orderBy === property && order === 'asc'
    setOrder(isAsc ? 'desc' : 'asc')
    setOrderBy(property)
  }

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - users.length) : 0

  const visibleRows = useMemo(
    () =>
      stableSort(users, getComparator(order, orderBy)).slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage,
      ),
    [order, orderBy, page, rowsPerPage, users],
  )

  // Modal handlers
  const handleOpenEditUserModal = (selectedUser: any) => {
    setSelectedUser(selectedUser);
    setModalType('edit');
    setOpenModal(true);
  };

  const handleOpenCreateUserModal = () => {
    setModalType('create');
    setOpenModal(true);
  };

  const handleOpenDeleteUserModal = (selectedUser: any) => {
    setSelectedUser(selectedUser);
    setModalType('delete');
    setOpenModal(true);
  };

  return (
    <Box className='w-full h-full'>
      <Paper className='w-full flex flex-col h-full'>
        <UserListTableToolbar handleOpenCreateUserModal={handleOpenCreateUserModal} />
        <Box className='w-full h-full flex flex-1'>
          <TableContainer className='md:px-3 custom-table-container scroll-horizontal'>
            <Table
              sx={{ minWidth: 750, borderCollapse: 'collapse' }}
              stickyHeader
              aria-labelledby="tableTitle"
              size={dense ? 'small' : 'medium'}
            >
              <UserListTableHead
                order={order}
                orderBy={orderBy}
                onRequestSort={handleRequestSort}
              />
              {userLoading ? (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={10}>
                      <LetterLoading />
                    </TableCell>
                  </TableRow>
                </TableBody>
              ) : (
                <TableBody>
                  {visibleRows.map((row: any, index) => (
                    <TableBodyRow
                      row={row}
                      index={index}
                      key={row.id}
                      handleOpenEditUserModal={handleOpenEditUserModal}
                      handleOpenDeleteUserModal={handleOpenDeleteUserModal}
                    />
                  ))}
                  {emptyRows > 0 && (
                    <TableRow style={{ height: (dense ? 33 : 53) * emptyRows }}>
                      <TableCell colSpan={10} />
                    </TableRow>
                  )}
                </TableBody>
              )}
            </Table>
          </TableContainer>
        </Box>
        <TablePagination
          rowsPerPageOptions={[25, 50, 100]}
          component="div"
          count={users.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>
    </Box>
  )
}

export default UserListTable