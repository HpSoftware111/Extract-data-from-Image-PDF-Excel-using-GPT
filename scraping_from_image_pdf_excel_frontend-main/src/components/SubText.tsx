import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';

import { AnyObject } from '../types';

const SubTextPropTypes = {
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  kind: PropTypes.oneOf([
    'subtitle',
    'caption',
    'comment',
    'content',
    'subtitle-bold',
  ]),
  classes: PropTypes.bool,
};
type Props = InferProps<typeof SubTextPropTypes> | AnyObject;

function SubText(props: Props) {
  const { title, kind = '', classes = '' } = props;

  const style = (sKind: string) => {
    switch (sKind) {
      case 'subtitle':
        return '!text-xl md:!text-2xl !font-semibold';
      case 'subtitle-bold':
        return '!text-xl md:!text-2xl !font-bold';
      case 'caption':
        return '!text-lg font-semibold';
      case 'comment':
        return '!text-base';
      case 'content':
        return '!text-sm';
      default:
        return '';
    }
  };

  const letterReduce = () => {
    const classStr = style(kind) + classes;
    if (!classStr.includes('font-semibold')) {
      if (classStr.includes('text-[50px]')) {
        return '-tracking-[0.5px]';
      }
      if (classStr.includes('text-2xl')) {
        return '-tracking-[0.24px]';
      }
      if (classStr.includes('text-xl')) {
        return '-tracking-[0.24px]';
      }
      if (classStr.includes('text-lg')) {
        return '-tracking-[0.18px]';
      }
      if (classStr.includes('text-base')) {
        return '-tracking-[0.16px]';
      }
      if (classStr.includes('text-sm')) {
        return '-tracking-[0.14px]';
      }
      if (classStr.includes('text-xs')) {
        return '-tracking-[0.12px]';
      }
    }
    return '';
  };

  return (
    <span className={`mx-1 ${style(kind)} ${classes} ${letterReduce()}`}>
      {title}
    </span>
  );
}

export default SubText;
