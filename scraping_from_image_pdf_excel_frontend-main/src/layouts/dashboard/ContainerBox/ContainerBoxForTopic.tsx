import * as React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import EnhancedToolbarForTopic from './EnhancedToolbarForTopic';

interface boxProps {
  boxTitle: string,
  boxTitleComment: string,
  boxHeaderRightRegion: any,
  boxContent: any,
  selected: string,
  isSuperAdmin?: boolean,
  isAdmin?: boolean
}

const ContainerBoxForTopic: React.FC<boxProps> = (props) => {
  const {
    boxTitle,
    boxTitleComment,
    boxHeaderRightRegion,
    selected,
    boxContent,
    isAdmin = false,
    isSuperAdmin = false
  } = props;


  return (
    <Box sx={{ width: '100%', height: '100%' }} >
      <Paper sx={{ width: '100%', position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <EnhancedToolbarForTopic
          numSelected={selected.length}
          boxTitle={boxTitle}
          boxTitleComment={boxTitleComment}
          boxHeaderRightRegion={boxHeaderRightRegion}
          isSuperAdmin={isSuperAdmin}
          isAdmin={isAdmin}
        />
        {boxContent}
      </Paper>
    </Box>
  );
}

export default ContainerBoxForTopic;