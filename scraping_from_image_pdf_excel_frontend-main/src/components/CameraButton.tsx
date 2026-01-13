import React from 'react';
import { IMAGES } from '../utils';
import Image from './Image';

const CameraButton = () => {

  return (
    <div className="py-5 grid grid-cols-3 gap-2">
      <label className='max-w-[114px] min-h-[114px] flex relative items-center justify-center border border-light-gray rounded-[10%]'>
        <Image source={IMAGES.camera} classes='w-[34px] h-[34px] min-w-[34px] min-h-[34px]' />
      </label>
    </div>
  );
};

export default CameraButton;