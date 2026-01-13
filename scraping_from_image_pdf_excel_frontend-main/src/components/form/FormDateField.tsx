import { DatePicker } from '@mui/x-date-pickers';
import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';

import { type AnyObject } from '../../types';

const FormDateFieldPropTypes = {
  name: PropTypes.string.isRequired,
};

type FormDateFieldTypes = InferProps<typeof FormDateFieldPropTypes> | AnyObject;

function FormDateField({ ...other }: FormDateFieldTypes) {

  return (
    <DatePicker
      sx={{
        width: '100%',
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
  );
}

FormDateField.propTypes = FormDateFieldPropTypes;

export default FormDateField;
