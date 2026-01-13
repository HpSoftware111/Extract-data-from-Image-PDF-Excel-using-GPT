import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  Radio,
  RadioGroup,
} from '@mui/material';
import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import { type Any, type AnyObject } from '../../types';

const FormRadioGroupPropTypes = {
  name: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(PropTypes.string).isRequired,
  getOptionLabel: PropTypes.arrayOf(PropTypes.string),
};

type FormRadioGroupTypes =
  | InferProps<typeof FormRadioGroupPropTypes>
  | AnyObject;

function FormRadioGroup({
  name,
  options,
  getOptionLabel,
  ...other
}: FormRadioGroupTypes) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }: Any) => (
        <FormControl component='fieldset' {...field} error={!!error} {...other}>
          <RadioGroup {...field}>
            {options.map((option: Any, index: number) => (
              <FormControlLabel
                value={option}
                key={option}
                control={<Radio />}
                label={getOptionLabel?.length ? getOptionLabel[index] : option}
              />
            ))}
          </RadioGroup>
          {!!error && (
            <FormHelperText error sx={{ px: 2 }}>
              {error.response.message.data}
            </FormHelperText>
          )}
        </FormControl>
      )}
    />
  );
}

FormRadioGroup.propTypes = FormRadioGroupPropTypes;

export default FormRadioGroup;
