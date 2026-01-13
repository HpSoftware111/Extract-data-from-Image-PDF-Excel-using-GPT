import { TextField } from '@mui/material';
import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import { type Any, type AnyObject } from '../../types';

const FormTextAreaPropTypes = {
  name: PropTypes.string.isRequired,
  placeholder: PropTypes.string,
};

type FormTextAreaTypes = InferProps<typeof FormTextAreaPropTypes> | AnyObject;

function FormTextArea({ name, placeholder, ...other }: FormTextAreaTypes) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }: Any) => (
        <TextField
          {...field}
          fullWidth
          hiddenLabel
          InputLabelProps={{ shrink: true }}
          error={!!error}
          placeholder={placeholder}
          helperText={error?.message}
          multiline
          minRows={4}
          maxRows={10}
          variant="standard"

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
        />
      )}
    />
  );
}

FormTextArea.propTypes = FormTextAreaPropTypes;

export default FormTextArea;
