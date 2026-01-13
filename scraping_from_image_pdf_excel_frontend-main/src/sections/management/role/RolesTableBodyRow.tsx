import React from "react";
import { Box, TableCell, TableRow } from "@mui/material"
import { FC } from "react";
import { Text } from "../../../components";

interface RowProps {
  row: any,
}

const RolesTableBodyRow: FC<RowProps> = (props) => {
  const { row } = props;
  const { id, name, permissions } = row;

  const permissionsArray = permissions.split(', ')

  return (
    <TableRow
      hover
      tabIndex={-1}
      sx={{ cursor: 'pointer', borderBottomColor: '#F4F5F8', borderBottomWidth: 0.5 }}
    >
      <TableCell align="left">{id}</TableCell>

      <TableCell align="left">{name}</TableCell>
      <TableCell align="left">
        {
          permissionsArray.map((item: string, index: number) => (
            <Box className='bg-orange-opacity rounded-full w-fit px-3 py-1 my-1' key={index}>
              <Text title={item} />
            </Box>
          ))
        }
      </TableCell>
    </TableRow>
  )
};


export default RolesTableBodyRow