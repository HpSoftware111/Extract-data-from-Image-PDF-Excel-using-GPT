import { FormControlLabel, Switch } from '@mui/material';
import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import { type Any, type AnyObject } from '../../types';

const FormSwitchPropTypes = {
  name: PropTypes.string.isRequired,
};

type FormSwitchTypes = InferProps<typeof FormSwitchPropTypes> | AnyObject;

function FormSwitch({ name, ...other }: FormSwitchTypes) {
  const { control } = useFormContext();

  return (
    <FormControlLabel
      control={
        <Controller
          name={name}
          control={control}
          render={({ field }: Any) => (
            <Switch {...field} checked={field.value} />
          )}
        />
      }
      label=''
      {...other}
    />
  );
}

FormSwitch.propTypes = FormSwitchPropTypes;

export default FormSwitch;
