import React, { FC, useState } from 'react';
import { ToggleButtonGroup, ToggleButton } from '@mui/material';
import Text from './Text';
import { styled } from '@mui/material/styles';
import { TimeFrame } from '../types';

const StyledToggleButtonGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  '& .MuiToggleButtonGroup-grouped': {
    margin: theme.spacing(0.5),
    border: 0,
    '&.Mui-selected': {
      backgroundColor: '#FFEADC', 
      color: '#FF5400',
      '&:hover': {
        backgroundColor: '#FFEADC',
      },
    },
    '&:not(:first-of-type)': {
      borderRadius: theme.shape.borderRadius,
    },
    '&:first-of-type': {
      borderRadius: theme.shape.borderRadius,
    },
  },
}));

interface TimePeriodProps {
  setTimeFrame: (period: TimeFrame) => void,
}

const TimePeriodSelector: FC<TimePeriodProps> = (props) => {
  const { setTimeFrame } = props
  const [alignment, setAlignment] = useState<TimeFrame>('week');

  const handleAlignment = (event: any, newAlignment: TimeFrame) => {
    if (newAlignment !== null) {
      setAlignment(newAlignment);
      setTimeFrame(newAlignment)
    }
  };


  return (
    <StyledToggleButtonGroup
      value={alignment}
      exclusive
      onChange={handleAlignment}
      aria-label="text alignment"
      className='h-[41px]'
    >
      <ToggleButton value="week" aria-label="week">
        <Text title="Week" kind={"content"} />
      </ToggleButton>
      <ToggleButton value="month" aria-label="month">
        <Text title="Month" kind={"content"} />
      </ToggleButton>
      <ToggleButton value="year" aria-label="year">
        <Text title="Year" kind={"content"} />
      </ToggleButton>
    </StyledToggleButtonGroup>
  );
}

export default TimePeriodSelector;