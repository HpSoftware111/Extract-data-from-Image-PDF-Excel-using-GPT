import { Box } from '@mui/material';
import PropTypes, { type InferProps } from 'prop-types';
import { type ForwardedRef, forwardRef } from 'react';
import React from 'react';

import { type Any, type AnyObject } from '../types';
import ErrorBoundary from './ErrorBoundary';
import { Helmet } from 'react-helmet-async';

const PagePropTypes = {
  children: PropTypes.node.isRequired,
  title: PropTypes.string,
  meta: PropTypes.node,
};

type PageTypes = InferProps<typeof PagePropTypes> | AnyObject;

const Page = forwardRef(
  (
    { children, title, meta }: PageTypes,
    ref: ForwardedRef<Any>,
  ) => (
    <ErrorBoundary>
      <Helmet>
        <title>{`${title} | PropertyParse`}</title>
        {meta}
      </Helmet>
      <Box className='!h-full !w-full' ref={ref} >
        {children}
      </Box>
    </ErrorBoundary>
  ),
);

Page.propTypes = PagePropTypes;

export default Page;
