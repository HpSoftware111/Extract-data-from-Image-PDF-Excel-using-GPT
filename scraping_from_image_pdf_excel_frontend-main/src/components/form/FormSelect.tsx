import { TextField } from '@mui/material';
import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import { type Any } from '../../types';

const FormSelect = ({ name, data, placeholder, ...other }: any) => {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }: Any) => {
        
        return <TextField
          {...field}
          select
          fullWidth
          SelectProps={{ native: true }}
          error={!!error}
          placeholder={placeholder}
          helperText={error?.message}
          sx={{
            '& .MuiOutlinedInput-input': {
              padding: '12.5px',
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
          }}
          {...other}
        >
          {data.map((option: any, index: number) => (
            <option key={index} value={option.value}>
              {option.label}
            </option>
          ))}
        </TextField>
      }}
    />
  );
}

export default FormSelect;
