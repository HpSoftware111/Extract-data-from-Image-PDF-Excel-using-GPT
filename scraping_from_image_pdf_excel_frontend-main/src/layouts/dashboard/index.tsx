import { Box, useTheme } from '@mui/material';
import  { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Footer from './Footer';
import DashboardHeader from './header';
import Sidebar from './Sidebar';
import useResponsive from '../../hooks/useResponsive';
import { useLayout } from '../../hooks/useLayout';



function DashboardLayout() {
  const location = useLocation();
  const { openLeftSidebar, setOpenLeftSidebar } = useLayout();
  const isDesktop = useResponsive('up', 'lg');
  const theme: any = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  const handleDrawerOpen = () => {
    setOpenLeftSidebar(true);
  };

  const handleDrawerClose = () => {
    setOpenLeftSidebar(false);
  };

  return (
    <Box className="bg-dashboard-bg flex flex-col h-screen">
      <DashboardHeader
        onOpenSidebar={() => setOpenLeftSidebar(true)}
        open={openLeftSidebar}
        handleDrawerClose={handleDrawerClose}
        handleDrawerOpen={handleDrawerOpen}
      />

      <Box className='text-base flex flex-row justify-center flex-1 w-full'>
        <Sidebar
          open={openLeftSidebar}
          setOpen={setOpenLeftSidebar}
          handleDrawerOpen={handleDrawerOpen}
          handleDrawerClose={handleDrawerClose}
        />
        <Box
          sx={{
            transition: theme.transitions.create(['width', 'margin'], {
              easing: theme.transitions.easing.sharp,
              duration: isDesktop 
                ? theme.transitions.duration.leavingScreen 
                : theme.transitions.duration.shorter,
            }),
            marginLeft: openLeftSidebar && isDesktop ? `300 !important` : `0 !important`,
            width: `calc(100% - ${openLeftSidebar && isDesktop ? 300 : 0}px)`,
          }}
          className='z-10 flex flex-col h-screen'
        >
          <Box className='h-[80px]' />
          <Box className='z-10 w-full flex flex-1 overflow-auto'>
            <Outlet />
          </Box>
          <Footer />
        </Box>
      </Box>
    </Box>
  );
}

export default DashboardLayout;
