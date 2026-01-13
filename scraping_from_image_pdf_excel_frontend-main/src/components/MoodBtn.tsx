import React, { FC } from 'react';
import Image from './Image';

type Props = {
  item?: any
  absoluteStatus?: boolean,
  staff?: boolean;
  selectedItem?: any;
  active?: boolean;
}

const MoodBtn: FC<Props> = (props) => {
  const { item, absoluteStatus = false, staff = false, selectedItem, active = false } = props;

  return (
    <div
      className={`${absoluteStatus && 'absolute'} flex justify-center items-center w-[60px] h-[60px]`}
    >
      <Image source={selectedItem && selectedItem.value === item.value ? item.icon : staff ? item.staffInActiveIcon : item.inActiveIcon} classes={`${active ? 'w-[62px] h-[62px]' : 'w-[56px] h-[56px]'} `} />
    </div>
  )
}

export default MoodBtn;
