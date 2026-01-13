import { Box, Container } from '@mui/material';
import React, { FC } from 'react';

import { Image } from '../components';
import Page from '../components/Page';
import useResponsive from '../hooks/useResponsive';
import { IMAGES } from '../utils';

interface AuthWrapperProps {
  children: any,
  title: string,
}

const AuthWrapper: FC<AuthWrapperProps> = ({ children, title }) => {
  const isMobile = useResponsive('down', 'sm');

  return (
    <Page title={title}>
      <Container
        data-aos={!isMobile ? 'fade-left' : 'fade-up'}
        className='md:!max-w-[1440px] min-h-screen bg-white '
      >
        <Box className='relative flex flex-col lg:py-8 xl:w-[553px] lg:w-[453px] sm:px-10 '>
          <Image source={IMAGES.authLogo} classes='sm:h-[60px] object-contain sm:w-64 w-32 h-[30px] mt-5 ' />
          {
            children
          }
          {/* <Image
            source={IMAGES.rightAdv}
            classes=' w-full !h-full object-cover lg:hidden my-8 bg-white '
          /> */}
        </Box>

      </Container>
      <Box
        className=' absolute top-0 right-0 h-[446px]  md:h-screen
            !py-8  md:!px-[156px] hidden lg:block '
      >
        <Image
          source={IMAGES.rightAdv}
          classes='fixed top-0 right-0 bottom-0 lg:w-[600px] xl:w-[700px] 2xl:w-[800px]  !h-full object-cover object-left '
        />
      </Box>
    </Page>
  );
}

export default AuthWrapper;
