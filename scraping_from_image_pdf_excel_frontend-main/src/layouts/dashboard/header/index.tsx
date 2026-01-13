import { Box, Stack, Toolbar } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Image, Text } from '../../../components';
import useResponsive from '../../../hooks/useResponsive';
import { HEADER } from '../../../utils/config';
import AccountPopover from './AccountPopover';
import { FC, useState } from 'react';
import MenuPopover from '../../../components/MenuPopover';
import MuiAppBar from '@mui/material/AppBar';
import { ICONS } from '../../../utils';
import ChevronRightIcon from '@mui/icons-material/ChevronRight'

interface dashboardHeaderProps {
  onOpenSidebar: () => void,
  open: boolean,
  handleDrawerOpen: () => void,
  handleDrawerClose: () => void,
}

const DashboardHeader: FC<dashboardHeaderProps> = (props) => {
  const { open, handleDrawerOpen } = props;
  const isDesktop = useResponsive('up', 'lg');
  const theme: any = useTheme();

  const [openNotificationPopover, setOpenNotificationPopover] = useState(null);

  const handleClose = () => {
    setOpenNotificationPopover(null);
  };

  return (
    <MuiAppBar
      sx={{
        backgroundColor: 'white',
        height: HEADER.DESKTOP_HEIGHT,
        zIndex: theme.zIndex.drawer + 1,
        transition: theme.transitions.create(['width', 'margin'], {
          easing: theme.transitions.easing.sharp,
          duration: isDesktop 
            ? theme.transitions.duration.leavingScreen 
            : theme.transitions.duration.shorter,
        }),
        marginLeft: open && isDesktop ? 300 : 0,
        width: `calc(100% - ${open && isDesktop ? 300 : 0}px)`,
      }}
    >
      <Toolbar
        sx={{
          minHeight: '100% !important',
          px: { lg: 0, xs: 0 },
        }}
        className='w-full flex flex-row justify-between !px-2 md:!px-0'
      >
        <Box className={`flex flex-row  items-center gap-1 flex-1 md:flex-initial`}>
          {(!isDesktop && !open) && (
            <Box
              className='flex  bg-orange-primary w-12 min-w-12 h-12 rounded-full shadow-custom shadow-orange-primary items-center justify-center cursor-pointer mr-2'
              onClick={handleDrawerOpen}
            >
              <Image source={ICONS.menu} classes='w-[24px] h-[24px] object-contain' />
            </Box>
          )}

          {(!open && isDesktop) && (
            <Box
              className='flex rounded-full hover:bg-gray-50 duration-300 w-10 h-10    items-center justify-center cursor-pointer mx-2'
              onClick={handleDrawerOpen}
            >
              <ChevronRightIcon color='action' />
            </Box>
          )}
        </Box>
        <Box className='flex flex-row gap-1 items-center '>
          <MenuPopover
            open={Boolean(openNotificationPopover)}
            anchorEl={openNotificationPopover}
            onClose={handleClose}
            sx={{ width: 431, p: 0, mt: 1.5 }}
            className='notifi-popover'
          >
            <Box className='flex items-center !pt-[30px] !pb-6 !px-6 justify-between'>
              <Text title='Notifications' kind='caption' classes='!font-semibold' />
            </Box>
          </MenuPopover>

          <Box className='flex flex-row items-center gap-4'>
            <Stack direction='row' alignItems='center' className='gap-4'>
              <AccountPopover />
            </Stack>
          </Box>
        </Box>
      </Toolbar>
    </MuiAppBar>
  );
}

export default DashboardHeader;
