import { IconButton } from '@mui/material';
import PropTypes, { InferProps } from 'prop-types';
import React, { ForwardedRef, forwardRef } from 'react';

import { Any, AnyObject } from '../types';

const IconButtonPropTypes = {
  children: PropTypes.node.isRequired,
  size: PropTypes.string,
  color: PropTypes.string,
  sx: PropTypes.oneOfType([PropTypes.object]),
};

type IconButtonTypes = InferProps<typeof IconButtonPropTypes> | AnyObject;

const IconButtonAnimate = forwardRef(
  (
    { children, size = 'medium', color = 'inherit', ...other }: IconButtonTypes,
    ref: ForwardedRef<Any>,
  ) => (
    <IconButton size={size} ref={ref} color={color} {...other}>
      {children}
    </IconButton>
  ),
);

IconButtonAnimate.propTypes = {
  children: PropTypes.node.isRequired,
  color: PropTypes.oneOf([
    'inherit',
    'default',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error',
  ]),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
};

export default IconButtonAnimate;
