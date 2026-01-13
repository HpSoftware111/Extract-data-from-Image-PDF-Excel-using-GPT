import React, { FC } from 'react';

import createAvatar from '../utils/createAvatar';
import Avatar from './Avatar';

interface Props {
  photoURL?: string | null,
  displayName?: string,
  sx?: any,
}

const MyAvatar: FC<Props> = (props) => {
  const {
    photoURL = '',
    displayName = '',
    ...other
  } = props;

  return (
    <Avatar
      src={photoURL}
      alt={displayName}
      color={photoURL ? 'default' : createAvatar(displayName).color}
      {...other}
    >
      {createAvatar(displayName).name}
    </Avatar>
  );
}

export default MyAvatar;
