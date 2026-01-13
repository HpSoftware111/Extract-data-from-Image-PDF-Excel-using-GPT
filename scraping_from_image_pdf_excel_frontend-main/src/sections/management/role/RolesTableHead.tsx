import React from 'react'
import { Order } from '../../../types';
import { Box, TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Data, HeadCell } from './utils/types';

interface EnhancedTableProps {
  onRequestSort: (event: React.MouseEvent<unknown>, property: keyof Data) => void,
  order: Order,
  orderBy: string,
  headCells: HeadCell[],
}

const RolesTableHead = (props: EnhancedTableProps) => {
  const { order, orderBy, onRequestSort, headCells } =
    props;
  const createSortHandler =
    (property: keyof Data) => (event: React.MouseEvent<unknown>) => {
      onRequestSort(event, property);
    };

  return (
    <TableHead className='user-list-table-head'>
      <TableRow>
        {headCells.map((headCell, index) => (
          <TableCell
            key={index}
            align='left'
            padding={headCell.disablePadding ? 'none' : 'normal'}
            sortDirection={orderBy === headCell.id ? order : false}
          >
            <TableSortLabel
              active={orderBy === headCell.id}
              direction={orderBy === headCell.id ? order : 'asc'}
              onClick={createSortHandler(headCell.id)}
            >
              {headCell.label}
              {orderBy === headCell.id ? (
                <Box component="span" sx={visuallyHidden}>
                  {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                </Box>
              ) : null}
            </TableSortLabel>
          </TableCell>
        ))}
        <TableCell
          align='left'
          padding={'normal'}
        >
          <TableSortLabel>
            Operator
          </TableSortLabel>
        </TableCell>
      </TableRow>
    </TableHead>
  );
}

export default RolesTableHead

