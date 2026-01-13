import { FC } from 'react';
import { Box, Typography } from '@mui/material';

interface lineProgressProps {
  marks: number;
}

const LineProgress: FC<lineProgressProps> = ({ marks = 0 }) => {
  const percent = (100 * marks) / 5;

  return (
    <Box sx={{ width: '100%', position: 'relative', backgroundColor: '#f5f5f5', borderRadius: '10px', height: 20 }}>
      <Box
        sx={{
          width: `${percent}%`,
          backgroundColor: '#FF5400',
          height: '100%',
          borderRadius: '0 10px 10px 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: percent < 20 ? 'flex-start' : 'flex-end', 
          paddingRight: percent > 20 ? '10px' : '0', 
        }}
      >
        <Typography
          sx={{
            color: percent > 10 ? 'white' : 'black', 
            fontSize: '12px',
            fontWeight: 'semibold',
            paddingLeft: percent < 20 ? '10px' : '0', 
          }}
        >
          {marks.toFixed(1)}
        </Typography>
      </Box>
    </Box>
  );
};

export default LineProgress;
