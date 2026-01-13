import { Card } from '@mui/material';
import React from 'react';

type Props = {
  bg?: 'white' | 'gray' | 'dark';
  classes?: string;
  aos?: boolean;
  children?: any;
};

function CardWithContainer(props: Props) {
  const { bg = 'white', aos = false, classes = '', children } = props;

  const getBg = () => {
    switch (bg) {
      case 'dark':
        return '!bg-gray-900';
      case 'gray':
        return '!bg-gray-50';
      case 'white':
        return 'bg-white';
      default : 
        return ""
    }
  };

  return (
    <Card
      variant='outlined'
      data-aos={aos ? 'fade-up' : ''}
      className={`
        !rounded-[8px] py-8 flex flex-col gap-4 relative !border-none z custom-table-container !overflow-auto h-full
        ${getBg()} ${classes}
      `}
    >
      {children}
    </Card>
  );
}

export default CardWithContainer;
