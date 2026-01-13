import { Box } from '@mui/material';
import PropTypes, { type InferProps } from 'prop-types';
import { type ForwardedRef, forwardRef } from 'react';
import React from 'react';

import { type Any, type AnyObject } from '../types';
import ErrorBoundary from './ErrorBoundary';

const LayoutPropTypes = {
  children: PropTypes.node.isRequired,
};

type LayoutTypes = InferProps<typeof LayoutPropTypes> | AnyObject;

const Page = forwardRef(
  ({ children, ...other }: LayoutTypes, ref: ForwardedRef<Any>) => (
    <ErrorBoundary>
      <Box ref={ref} {...other}>
        {children}
      </Box>
    </ErrorBoundary>
  ),
);

Page.propTypes = LayoutPropTypes;

export default Page;
