import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Image from './Image';
import { IMAGES } from '../utils';

function Logo({ disabledLink = false, link = '/' }) {
  const logo = (
    <Image source={IMAGES.authLogo} classes=' object-contain w-fit h-full' />
  );

  if (disabledLink) {
    return logo;
  }

  return <RouterLink to={link}>{logo}</RouterLink>;
}

export default Logo;
