import React, { FC } from 'react';
import Image from './Image';

type Props = {
  title: string;
  icon?: any;
  active?: boolean;
  transparent?: boolean;
  classes?: string;
  textClasses?: string;
  shadow?: boolean;
  onAction: () => void;
}

const ButtonCustom: FC<Props> = (props) => {
  const {
    title,
    icon = null,
    active = true,
    transparent = false,
    classes = '',
    textClasses = '',
    shadow = false,
    onAction,
  } = props;

  return (
    <div
      className={`
        flex flex-row cursor-pointer justify-center items-center w-full rounded-2xl h-12 min-h-12 md:h-14 md:min-h-[56px]
        ${transparent ? 'bg-transparent' : `${active ? 'bg-orange' : 'bg-light-gray'}`} ${classes}
      `}
      style={{ boxShadow: `${shadow ? '0px 4px 16px 0px #FFBD93' : 'none'}` }}
      onClick={() => onAction()}
    >
      <>
        <span className={`text-base font-bold ${active && !transparent ? 'text-white' : 'text-gray'} ${textClasses}`}>
          {title}
        </span>
        {icon &&
          <Image source={icon} />
        }
      </>
    </div>
  )
}

export default ButtonCustom;
