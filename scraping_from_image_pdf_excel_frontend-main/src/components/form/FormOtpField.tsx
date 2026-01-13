import React from 'react';
import { Box, FormHelperText, Typography } from '@mui/material';
import { MuiOtpInput } from 'mui-one-time-password-input';
import PropTypes, { type InferProps } from 'prop-types';
import { Controller, useFormContext } from 'react-hook-form';

import { type Any, type AnyObject } from '../../types';

const FormOtpFieldPropTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string,
  length: PropTypes.number.isRequired,
};

type FormOtpFieldTypes = InferProps<typeof FormOtpFieldPropTypes> | AnyObject;

function FormOtpField({ name, label, length, ...other }: FormOtpFieldTypes) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }: Any) => {
        return (
          <Box>
            {label && (
              <Typography variant='body1' sx={{ my: 1 }}>
                {label}
              </Typography>
            )}
            <MuiOtpInput
              {...field}
              length={length}
              className='!gap-2 '
              error={(!!error).toString()}
              TextFieldsProps={{
                placeholder: '0',
                type: 'number',
                className: '!bg-white  !rounded-xl    lg:w-[64px]  ',
                inputProps: {
                  inputMode: 'numeric',
                  className:
                    '!text-[20px] lg:!text-[32px] placeholder-[#F1F1F1] !font-medium !text-gray-500 !py-[8px] lg:!py-[9px]',
                  pattern: '[0-9]*',
                },
              }}
              sx={{
                '& .MuiInputBase-root.MuiOutlinedInput-root ::placeholder': {
                  color: '#F1F1F1 !important',
                },
                '& .MuiFormHelperText-root ': {
                  marginLeft: 0,
                  paddingLeft: '0 !important',
                  fontSize: 18,
                  color: '#FF0909',
                },
              }}
              {...other}
            />
            {error && (
              <FormHelperText error sx={{ px: 2 }}>
                {error?.message ?? ''}
              </FormHelperText>
            )}
          </Box>
        )
      }}
    />
  );
}

FormOtpField.propTypes = FormOtpFieldPropTypes;

export default FormOtpField;
