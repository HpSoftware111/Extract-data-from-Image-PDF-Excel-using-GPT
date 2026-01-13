import { Button } from '@mui/base';
import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';

import { AnyObject } from '../types';
import Image from './Image';
import Text from './Text';

const IconButtonPropTypes = {
  icon: PropTypes.any.isRequired,
  title: PropTypes.string,
  classes: PropTypes.string,
  iconClasses: PropTypes.string,
  titleClasses: PropTypes.string,
  reduce: PropTypes.oneOf([
    '50',
    '2xl',
    'xl',
    'lg',
    'base',
    'sm',
    'xs',
    '0',
    '',
  ]),
  onAction: PropTypes.func.isRequired,
};
type Props = InferProps<typeof IconButtonPropTypes> | AnyObject;

function IconButton(props: Props) {
  const {
    icon,
    title = '',
    classes = '',
    iconClasses = '',
    titleClasses = '',
    reduce = '',
    onAction,
  } = props;

  return (
    <Button
      className={`
        flex justify-center items-center
        ${title ? 'rounded-2xl' : 'rounded-full'} ${classes}
      `}
      onClick={() => onAction()}
    >
      <Image source={icon} classes={iconClasses} />
      {title && (
        <Text
          kind='content'
          classes={titleClasses}
          title={title}
          reduce={reduce}
        />
      )}
    </Button>
  );
}

export default IconButton;
