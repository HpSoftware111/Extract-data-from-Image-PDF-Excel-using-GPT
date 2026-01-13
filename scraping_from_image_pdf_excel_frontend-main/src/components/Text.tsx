import { Typography } from '@mui/material';
import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';

import { AnyObject } from '../types';

const TextPropTypes = {
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  kind: PropTypes.oneOf([
    'lgTitle',
    'title',
    'title1',
    'subtitle',
    'subtitle1',
    'subtitle2',
    'caption',
    'comment',
    'content',
    'subtitle-bold',
    'tableComment',
    'tableContent',
  ]),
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
  increase: PropTypes.oneOf([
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
  classes: PropTypes.string,
};
type Props = InferProps<typeof TextPropTypes> | AnyObject;

function Text(props: Props) {
  const { title, kind = '', reduce = '', increase = '', classes = '' } = props;

  const style = (sKind: string) => {
    switch (sKind) {
      case 'lgTitle':
        return '!text-[32px] md:!text-[50px] !font-bold !leading-[42px] md:!leading-[65px] !-tracking-[0.3px] md:!-tracking-[0.65px]';
      case 'title':
        return ' !text-[32px] !font-semibold !leading-[44px]';
      case 'title1':
        return '!text-2xl md:!text-[32px] !font-semibold !leading-[34px] md:!leading-[44.8px] !tracking-[0.03px]';
      case 'subtitle':
        return '!text-xl md:!text-[24px] md:!leading-[23.6px]';
      case 'subtitle1':
        return ' !text-2xl !font-semibold';
      case 'subtitle2':
        return '!text-[14px] !font-semibold !leading-[27.6px] md:!leading-[33.6px] !tracking-[0.02px]';
      case 'subtitle-bold':
        return '!text-2xl !font-bold';
      case 'caption':
        return '!text-lg !font-semibold';
      case 'comment':
        return '!text-[12px]';
      case 'bold-comment':
        return '!text-[12px] !font-semibold';
      case 'content':
        return '!text-[14px]';
      case 'tableComment':
        return '!text-[12px]';
      case 'tableContent':
        return 'md:!text-sm !text-xs';
      default:
        return 'text-sm';
    }
  };

  const letterReduce = () => {
    switch (reduce) {
      case '50':
        return '!-tracking-[0.5px]';
      case '2xl':
        return '!-tracking-[0.24px]';
      case 'xl':
        return '!-tracking-[0.24px]';
      case 'lg':
        return '!-tracking-[0.18px]';
      case 'base':
        return '!-tracking-[0.16px]';
      case 'sm':
        return '!-tracking-[0.14px]';
      case 'xs':
        return '!-tracking-[0.12px]';
      case '0':
        return '!tracking-[0px]';
      default:
        return '';
    }
  };
  const letterIncrease = () => {
    switch (increase) {
      case '50':
        return '!tracking-[0.5px]';
      case '2xl':
        return '!tracking-[0.24px]';
      case 'xl':
        return '!tracking-[0.24px]';
      case 'lg':
        return '!tracking-[0.18px]';
      case 'base':
        return '!tracking-[0.16px]';
      case 'sm':
        return '!tracking-[0.14px]';
      case 'xs':
        return '!tracking-[0.12px]';
      case '0':
        return '!tracking-[0px]';
      default:
        return '';
    }
  };

  if (kind === 'tableComment' || kind === 'tableContent') {
    return (
      <Typography
        className={`${style(kind)} ${classes} ${letterReduce()} ${letterIncrease()}`}
        sx={{ wordBreak: 'break-word' }}
      >
        {title}
      </Typography>
    );
  }

  return (
    <Typography
      className={`${style(kind)} ${classes} ${letterReduce()} ${letterIncrease()}`}
    >
      {title}
    </Typography>
  );
}

export default Text;
