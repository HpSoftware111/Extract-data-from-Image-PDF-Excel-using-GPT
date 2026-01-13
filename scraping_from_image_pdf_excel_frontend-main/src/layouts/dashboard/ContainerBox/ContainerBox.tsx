import * as React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import EnhancedToolbar from './EnhancedToolbar';

interface boxProps {
  boxTitle: string,
  boxTitleComment: string,
  boxHeaderRightRegion: any,
  boxContent: any,
  selected: string,
  isReview?: boolean;
}

const ContainerBox: React.FC<boxProps> = (props) => {
  const {
    boxTitle,
    boxTitleComment,
    boxHeaderRightRegion,
    selected,
    boxContent,
    isReview = false
  } = props;


  return (
    <Box className='w-full h-full'>
      <Paper className='w-full relative h-full flex flex-col'>
        <EnhancedToolbar
          numSelected={selected.length}
          boxTitle={boxTitle}
          boxTitleComment={boxTitleComment}
          isReview={isReview}
          boxHeaderRightRegion={boxHeaderRightRegion}
        />
        {boxContent}
      </Paper>
    </Box>
  );
}

export default ContainerBox;