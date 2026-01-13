import Page from '../../components/Page';
import { Box, Container } from '@mui/material';
import useResponsive from '../../hooks/useResponsive';

const Home = () => {
  const isMobile = useResponsive('down', 'sm');

  return (
    <Page title='Home'>
      <Container
        className='!max-w-full !h-full !px-0 py-4 overflow-auto'
        data-aos={!isMobile ? 'fade-left' : 'fade-up'}
      >
        <Box className='h-full !px-2 md:!px-4 overflow-auto flex flex-col'>
          
        </Box>
      </Container>
    </Page>
  );
}

export default Home;
