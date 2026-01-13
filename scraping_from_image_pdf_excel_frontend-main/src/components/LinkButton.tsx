import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';
import { Link } from 'react-router-dom';

import { AnyObject } from '../types';
import Text from './Text';

const LinkButtonPropTypes = {
  link: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  active: PropTypes.bool.isRequired,
};
type Props = InferProps<typeof LinkButtonPropTypes> | AnyObject;

function LinkButton(props: Props) {
  const { active, link, text } = props;
  return (
    <Link
      to={link}
      className={`
        !rounded-2xl h-12 flex justify-center items-center !no-underline !font-normal !text-sm px-6
        ${active ? '!text-gray-800 !bg-white' : '!text-[#FFFFFFD0] !bg-gray-850'}
      `}
    >
      <Text
        classes={`!font-normal !text-sm ${active ? '!text-gray-800 !bg-white' : '!text-white-70 !bg-gray-850'}`}
        title={text}
        reduce='xs'
      />
    </Link>
  );
}

export default LinkButton;
