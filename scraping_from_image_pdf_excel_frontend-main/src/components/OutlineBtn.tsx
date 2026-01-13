import Button from '@mui/material/Button';
import React from 'react';


interface props {
  title: string;
  onAction: () => void;
}

function OutlineBtn(props: props) {
  const {
    title = '',
    onAction
  } = props;



  return (
    <Button onClick={onAction} variant="outlined" color="primary" className='w-full !rounded-xl'>
      {title}
    </Button>
  );
}

export default OutlineBtn;
