import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';
import { FormProvider as Form } from 'react-hook-form';

const FormProviderPropTypes = {
  children: PropTypes.node.isRequired,
  methods: PropTypes.any.isRequired,
  onSubmit: PropTypes.func.isRequired,
  classes: PropTypes.string,
};

type FormProviderTypes = InferProps<typeof FormProviderPropTypes>;

function FormProvider({ children, onSubmit, methods }: FormProviderTypes) {
  return (
    <Form {...methods} >
      <form onSubmit={onSubmit} >{children}</form>
    </Form>
  );
}

FormProvider.propTypes = FormProviderPropTypes;

export default FormProvider;
