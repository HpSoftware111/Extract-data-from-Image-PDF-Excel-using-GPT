import { Box, Container } from '@mui/material';

import Page from '../../components/Page';
import useResponsive from '../../hooks/useResponsive';
import RegisterUser from '../../sections/auth/register';
import { Image } from '../../components';
import { IMAGES } from '../../utils';

function Register() {
  const isMobile = useResponsive('down', 'sm');

  return (
    <Page title='register'>
      <Container
        data-aos={!isMobile ? 'fade-left' : 'fade-up'}
        className='md:!max-w-[1440px] min-h-screen bg-white '
      >
        <Box className='relative flex flex-col lg:py-8 md:w-full lg:w-[453px] xl:w-[653px] 2xl:w-[753px] sm:px-10 '>
          <Image source={IMAGES.authLogo} classes='sm:h-[60px] object-contain sm:w-64 w-32 h-[30px] mt-5 ' />
          <RegisterUser />
          <Image
            source={IMAGES.rightAdv}
            classes=' w-full !h-full object-cover lg:hidden my-8 bg-white '
          />
        </Box>

      </Container>
      <Box
        className=' absolute top-0 right-0 h-[446px]  md:h-screen
            !py-8  md:!px-[156px] hidden lg:block '
      >
        <Image
          source={IMAGES.rightAdv}
          classes='fixed top-0 right-0 bottom-0 lg:w-[600px]  2xl:w-[800px]  !h-full object-cover object-left '
        />
      </Box>
    </Page>
  );
}

export default Register;
