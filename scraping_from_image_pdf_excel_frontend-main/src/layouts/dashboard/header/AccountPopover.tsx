import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  SvgIcon,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import LogoutIcon from '../../../assets/icons/LogoutIcon';
import NutIcon from '../../../assets/icons/NutIcon';
import IconButton from '../../../components/IconButtonAnim';
import MenuPopover from '../../../components/MenuPopover';
import MyAvatar from '../../../components/MyAvatar';
import { PATH_DASHBOARD } from '../../../routes/paths';
import { Any, AnyObject } from '../../../types';
import { Image, Text } from '../../../components';
import { ICONS } from '../../../utils';
import useResponsive from '../../../hooks/useResponsive';
import { useAuth } from '../../../hooks/useAuth';
import { useUser } from '../../../hooks/useUser';

function AccountPopover() {
  const navigate = useNavigate();
  const { logout, currentUser, } = useAuth();
  const { resetUserContext } = useUser();

  const [open, setOpen] = useState<null | HTMLElement>(null);
  const isDesktop = useResponsive('up', 'lg');

  const handleOpen = (event: Any) => {
    setOpen(event.currentTarget);
  };

  const handleClose = () => {
    setOpen(null);
  };

  const handleLogout = async () => {
    resetUserContext();
    logout()
  };

  const MENU_OPTIONS = [
    {
      label: 'Account Settings',
      linkTo: PATH_DASHBOARD.general.accountSettings,
      icon: NutIcon,
      color: 'black',
    },
    {
      label: 'Logout',
      onClick: handleLogout,
      icon: LogoutIcon,
      color: 'primary',
    },
  ];

  const handleLink = (url: string) => {
    navigate(url);
  };

  return (
    <Box className="flex flex-row " >
      <Box onClick={handleOpen} className="flex flex-row items-center gap-2">
        <IconButton
          sx={{
            p: 0,
            ...(open
              ? {
                '&:before': {
                  zIndex: 1,
                  content: "''",
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  position: 'absolute',
                  bgcolor: (theme: AnyObject) =>
                    alpha(theme.palette.grey[900], 0.2),
                },
              }
              : {}),
          }}
        >
          <MyAvatar photoURL={currentUser?.profileImg} sx={{ height: 48, width: 48 }} displayName={currentUser?.user_metadata?.first_name} />
        </IconButton>

        {
          isDesktop && (
            <>
              <Box className="select-none">
                <Text kind={"comment"} classes={"text-gray-200"} title={"Welcome!"} />
                <Text kind={"content"} classes={"text-black"} title={`${currentUser?.user_metadata?.first_name} ${currentUser?.user_metadata?.last_name}`} />
              </Box>

              <Image source={ICONS.leftArrow} classes='!w-10 h-10 rounded-full object-contain rotate-[270deg] ' />
            </>
          )
        }
      </Box>


      <MenuPopover
        open={Boolean(open)}
        anchorEl={open}
        onClose={handleClose}
        sx={{
          p: 0,
          mt: 1.5,
          ml: 0.75,
          '& .MuiMenuItem-root': {
            typography: 'body2',
            borderRadius: 0.75,
          },
        }}
      >
        <List disablePadding>
          {MENU_OPTIONS.map((option, index) => (
            <Box key={`${`key${index}`}`}>
              <ListItemButton
                sx={{
                  py: 1,
                  px: 2,
                  mt: '1px',
                }}
                onClick={() => {
                  if (option.onClick) {
                    option.onClick();
                  }
                  handleLink(option.linkTo as string);
                }}
              >
                <SvgIcon component={option.icon} sx={{ p: 0.3, mr: 1 }} />
                <ListItemText
                  primary={
                    <Typography
                      variant='body1'
                      color={option.color}
                      sx={{ py: 1 }}
                    >
                      {option.label}
                    </Typography>
                  }
                />
              </ListItemButton>
              <Divider component='li' />
            </Box>
          ))}
        </List>
      </MenuPopover>
    </Box>
  );
}

export default AccountPopover;
