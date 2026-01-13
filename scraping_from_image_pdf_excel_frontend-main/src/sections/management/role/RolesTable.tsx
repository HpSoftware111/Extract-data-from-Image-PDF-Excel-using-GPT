
import React from "react";
import { Box, Table, TableBody, TableCell, TableContainer, TablePagination, TableRow } from "@mui/material";
import { ChangeEvent, MouseEvent, useEffect, useMemo, useState } from "react"
import RolesTableHead from "./RolesTableHead"
import { createData, getComparator, stableSort } from "./utils/functions"
import { Data, HeadCell } from "./utils/types"
import { headCells } from "./utils/constants"
import { Order } from "../../../types"
import RolesTableBodyRow from "./RolesTableBodyRow"
import RoleAPI from "../../../api/role"
import { toast } from "react-toastify"
import LetterLoading from "../../../components/LetterLoading"
import { STATUSCODEMESSAGES } from "../../../utils/helpers/statusCodeMessageHelper"

const RolesTable = () => {
  const [order, setOrder] = useState<Order>('asc')
  const [orderBy, setOrderBy] = useState<keyof Data>('id')
  const [page, setPage] = useState(0)
  const [dense] = useState(true)
  const [rowsPerPage, setRowsPerPage] = useState(5)
  const [rolesLoading, setRolesLoading] = useState<boolean>(false)
  const [roles, setRoles] = useState<any[]>([])

  useEffect(() => {
    handleGetRoleList()
  }, [])

  const handleGetRoleList = () => {
    setRolesLoading(true)
    RoleAPI.getAllRoles()
      .then(data => {
        const filteredRoles = data.reduce((result: any, current: any) => {
          const { id, name, permissions } = current
          const permissionFormat = permissions.join(", ")
          result = [...result, createData(id, name, permissionFormat)]
          return result
        }, [])
        setRoles(filteredRoles)
      })
      .catch(err => {

        const statusCode: any = err.response?.status;
        const errorMessage = err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later.";
        toast.error(errorMessage);
      })
      .finally(() => {
        setRolesLoading(false)
      })
  }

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

  const emptyRows =
    page > 0 ? Math.max(0, (1 + page) * rowsPerPage - roles.length) : 0

  const visibleRows = useMemo(
    () =>
      stableSort(roles, getComparator(order, orderBy)).slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage,
      ),
    [order, orderBy, page, rowsPerPage, roles],
  )

  return (
    <Box className='w-full flex flex-col flex-1 overflow-auto'>
      <Box className='w-full h-full flex flex-col  flex-1 overflow-auto'>
        <TableContainer className='md:px-3 scroll-horizontal custom-table-container scroll-horizontal' >
          <Table
            stickyHeader
            sx={{ minWidth: 750, borderCollapse: 'collapse' }}
            aria-labelledby="tableTitle"
            size={dense ? 'small' : 'medium'}
          >
            <RolesTableHead
              order={order}
              orderBy={orderBy}
              onRequestSort={handleRequestSort}
              headCells={headCells as HeadCell[]}
            />
            {
              rolesLoading ? (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={3}>
                      <LetterLoading />
                    </TableCell>
                  </TableRow>
                </TableBody>
              ) : (
                <TableBody>
                  {visibleRows.map((row, index) => {
                    return (
                      <RolesTableBodyRow
                        row={row}
                        key={index}
                      />
                    )
                  })}
                  {emptyRows > 0 && (
                    <TableRow
                      style={{
                        height: (dense ? 33 : 53) * emptyRows,
                      }}
                    >
                      <TableCell colSpan={6} />
                    </TableRow>
                  )}
                </TableBody>
              )
            }
          </Table>
        </TableContainer>
      </Box>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={roles.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Box>
  )
}

export default RolesTable