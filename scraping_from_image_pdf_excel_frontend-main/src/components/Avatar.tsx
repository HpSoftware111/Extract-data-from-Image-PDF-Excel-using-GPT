import { Avatar as MUIAvatar } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import PropTypes, { InferProps } from 'prop-types';
import React, { ForwardedRef, forwardRef } from 'react';

import { Any, AnyObject } from '../types';

const AvatarPropTypes = {
  children: PropTypes.node,
  sx: PropTypes.oneOfType([PropTypes.object]),
  color: PropTypes.oneOf([
    'default',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error',
  ]),
};

type AvatarTypes = InferProps<typeof AvatarPropTypes> | AnyObject;

const Avatar = forwardRef(
  (
    { color = 'default', children, sx, ...other }: AvatarTypes,
    ref: ForwardedRef<Any>,
  ) => {
    const theme: AnyObject = useTheme();

    if (color === 'default') {
      return (
        <MUIAvatar ref={ref} sx={sx} {...other}>
          {children}
        </MUIAvatar>
      );
    }

    return (
      <MUIAvatar
        ref={ref}
        sx={{
          fontWeight: theme.typography.fontWeightMedium,
          color: theme.palette[color].contrastText,
          backgroundColor: theme.palette[color].main,
          ...sx,
        }}
        {...other}
      >
        {children}
      </MUIAvatar>
    );
  },
);

Avatar.propTypes = AvatarPropTypes;

export default Avatar;
