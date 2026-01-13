import { styled } from '@mui/material/styles';
import PropTypes, { type InferProps } from 'prop-types';
import React from 'react';

import { type AnyObject } from '../types';
import { ProgressBarStyle } from './ProgressBar';
import { Box } from '@mui/material';
import Logo from './Logo';
import Text from './Text';

const RootStyle = styled('div')(({ theme }) => ({
  right: 0,
  bottom: 0,
  zIndex: 99999,
  width: '100%',
  height: '100%',
  position: 'fixed',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.palette.background.default,
}));

const LoadingScreenPropTypes = {
  isFullScreen: PropTypes.bool,
};

type LoadingScreenTypes = InferProps<typeof LoadingScreenPropTypes> | AnyObject;

const LoadingScreenDefaultProps: LoadingScreenTypes = {
  isFullScreen: true,
};

function LoadingScreen({ isFullScreen = true, ...other }: LoadingScreenTypes) {
  return (
    <>
      <ProgressBarStyle />
      {isFullScreen ? (
        <RootStyle {...other}>
          <Box className="flex flex-col gap-6 items-center">
            <Box className='!h-[60px]'>
              <Logo />
            </Box>
            <Text title={"Loading..."} kind={"subtitle"} />
          </Box>
        </RootStyle>
      ) : (
        <h2>Loading...</h2>
      )}
    </>
  );
}

LoadingScreen.propTypes = LoadingScreenPropTypes;

LoadingScreen.defaultProps = LoadingScreenDefaultProps;

export default LoadingScreen;
