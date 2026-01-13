import { Box } from '@mui/material';
import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';

import { AnyObject } from '../types';

const CustomTabPanelPropTypes = {
  value: PropTypes.number.isRequired,
  index: PropTypes.number.isRequired,
  children: PropTypes.node.isRequired,
  classes: PropTypes.string,
};
type Props = InferProps<typeof CustomTabPanelPropTypes> | AnyObject;

function CustomTabPanel(props: Props) {
  const { value, index, classes, children } = props;

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
    >
      {value === index && (
        <Box className={`md:!pt-0 ${classes} !pt-[46px] `}>{children}</Box>
      )}
    </div>
  );
}

export default CustomTabPanel;
