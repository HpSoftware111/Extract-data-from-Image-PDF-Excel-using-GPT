import { Checkbox, FormControlLabel, FormGroup } from '@mui/material';
import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import { type Any, type AnyObject } from '../../types';
import { ICONS } from '../../utils';
import Image from '../Image';

const FormCheckboxPropTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.oneOfType([
    PropTypes.string.isRequired,
    PropTypes.node.isRequired,
  ]),
  className: PropTypes.string.isRequired,
};

const FormMultiCheckboxPropTypes = {
  name: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(PropTypes.string).isRequired,
};

type FormCheckboxTypes = InferProps<typeof FormCheckboxPropTypes> | AnyObject;

type FormMultiCheckboxTypes =
  | InferProps<typeof FormMultiCheckboxPropTypes>
  | AnyObject;

function FormCheckbox({ name, label, className, ...other }: FormCheckboxTypes) {
  const { control } = useFormContext();

  return (
    <FormControlLabel
      control={
        <Controller
          name={name}
          control={control}
          render={({ field }: Any) => (
            <Checkbox
              {...field}
              className={`!p-0 `}
              checked={field.value}
              icon={
                <Image source={ICONS.checkboxRectUnchecked} classes='w-6 h-6' />
              }
              checkedIcon={
                <Image source={ICONS.checkboxRectChecked} classes='w-6 h-6' />
              }
            />
          )}
        />
      }
      className={`flex ${className} !mx-0 gap-[12px]`}
      label={label}
      sx={{
        '& .MuiFormControlLabel-label': {
          flex: 1,
        },
      }}
      {...other}
    />
  );
}

function FormMultiCheckbox({
  name,
  options,
  ...other
}: FormMultiCheckboxTypes) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }: Any) => {
        const onSelected = (option: Any) =>
          field.value.includes(option)
            ? field.value.filter((value: Any) => value !== option)
            : [...field.value, option];

        return (
          <FormGroup>
            {options.map((option: Any) => (
              <FormControlLabel
                key={option}
                control={
                  <Checkbox
                    checked={field.value.includes(option)}
                    onChange={() => field.onChange(onSelected(option))}
                  />
                }
                label={option}
                {...other}
              />
            ))}
          </FormGroup>
        );
      }}
    />
  );
}

FormCheckbox.propTypes = FormCheckboxPropTypes;

FormMultiCheckbox.propTypes = FormMultiCheckboxPropTypes;

export { FormCheckbox, FormMultiCheckbox };
