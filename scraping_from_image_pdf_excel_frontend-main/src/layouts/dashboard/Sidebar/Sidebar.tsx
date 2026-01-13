import React, { useEffect } from 'react'
import { styled, useTheme, Theme, CSSObject } from '@mui/material/styles'
import Box from '@mui/material/Box'
import MuiDrawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Logo from '../../../components/Logo'
import { PATH_DASHBOARD, PATH_MANAGE } from '../../../routes/paths'
import useResponsive from '../../../hooks/useResponsive'
import { Link, useLocation } from 'react-router-dom'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import { useAuth } from '../../../hooks/useAuth';
const drawerWidth = 240

const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
})

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
})

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
  justifyContent: 'flex-end',
}))


const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    ...(open && {
      ...openedMixin(theme),
      '& .MuiDrawer-paper': openedMixin(theme),
    }),
    ...(!open && {
      ...closedMixin(theme),
      '& .MuiDrawer-paper': closedMixin(theme),
    }),
  }),
)

interface SidebarProps {
  open: boolean,
  setOpen: (val: boolean) => void,
  handleDrawerOpen: () => void,
  handleDrawerClose: () => void,
}

const Sidebar: React.FC<SidebarProps> = (props) => {

  const { open, handleDrawerClose } = props
  const { currentUser } = useAuth();
  const theme = useTheme()
  const isDesktop = useResponsive('up', 'lg')
  const location = useLocation()
  const currentPath = location.pathname

  const sidebarZIndex = open ? 'z-[1202]' : 'z-50'
  const sidebarVisible = (isDesktop || open) ? 'block' : 'hidden'
  const drawer = !isDesktop ? 'fixed left-0 top-0' : ""

  useEffect(() => {
    if (!isDesktop) {
      handleDrawerClose()
    }
  }, [isDesktop]);

  const superAdminMenu = currentUser?.role === 'admin' ? [
    {
      title: 'Upload File',
      icon: <CloudUploadIcon color='disabled' className='hover:text-black duration-200' />,
      path: PATH_DASHBOARD.general.uploadFile
    },
    {
      title: 'Users',
      icon: <PeopleAltIcon color='disabled' className='hover:text-black duration-200' />,
      path: PATH_MANAGE.general.userManage
    },
    {
      title: 'Files',
      icon: <AdminPanelSettingsIcon color='disabled' className='hover:text-black duration-200' />,
      path: PATH_MANAGE.general.fileManage
    },
    {
      title: 'Settings',
      icon: <SettingsSuggestIcon color='disabled' className='hover:text-black duration-200' />,
      path: PATH_DASHBOARD.general.accountSettings
    },
  ] : [
    {
      title: 'Upload File',
      icon: <CloudUploadIcon color='disabled' className='hover:text-black duration-200' />,
      path: PATH_DASHBOARD.general.uploadFile
    },
    {
      title: 'Files',
      icon: <AdminPanelSettingsIcon color='disabled' className='hover:text-black duration-200' />,
      path: PATH_MANAGE.general.fileManage
    },
    {
      title: 'Settings',
      icon: <SettingsSuggestIcon color='disabled' className='hover:text-black duration-200' />,
      path: PATH_DASHBOARD.general.accountSettings
    },
  ]

  const clickAwayValidate = () => {
    if (open && !isDesktop) {
      handleDrawerClose()
    }
  };

  const menu = superAdminMenu;
  return (
    <>
      {
        (open || isDesktop) &&
        <ClickAwayListener onClickAway={clickAwayValidate} >
          <Drawer
            variant="permanent"
            open={open}
            anchor="left"
            sx={{
              flexShrink: 0,
              '& .MuiDrawer-paper': {
                width: drawerWidth,
                boxSizing: 'border-box',
              },
              '.MuiDrawer-paperAnchorLeft': {
                width: `${open ? 300 : 65}px !important`
              }
            }}
            className={`${sidebarZIndex} ${sidebarVisible} ${drawer} custom-table-container ${open ? '!w-[300px]' : '!w-[65px]'}`}
          >
            <DrawerHeader className='flex flex-row items-center justify-between gap-4 !h-20 !min-h-20 !w-full '>
              <Box className='flex justify-center '>
                <Logo link={PATH_DASHBOARD.root} />
              </Box>
              <IconButton onClick={handleDrawerClose}>
                {theme.direction === 'rtl' ? <ChevronRightIcon /> : <ChevronLeftIcon />}
              </IconButton>
            </DrawerHeader>
            <Box>
              <Divider />
              <List className=' !pt-0 !pb-0'>
                {menu.map(({ title, icon, path }) => {
                  const highLightColor = currentPath === path ? '#ebe7e7' : 'white'
                  return (
                    <Link to={path} key={path}>
                      <ListItem disablePadding sx={{ display: 'block', backgroundColor: highLightColor }}>
                        <ListItemButton
                          sx={{
                            minHeight: 48,
                            justifyContent: open ? 'initial' : 'center',
                            px: 2.5,
                          }}
                          className={`${open ? '!px-[20px]' : '!px-[16px]'}`}
                        >
                          <ListItemIcon
                            sx={{
                              minWidth: 0,
                              mr: open ? 3 : 0,
                              justifyContent: 'center',
                            }}
                          >
                            {icon}
                          </ListItemIcon>
                          <ListItemText primary={title} sx={{ display: open ? 'flex' : 'none' }} />
                        </ListItemButton>
                      </ListItem>
                    </Link>
                  )
                })}
              </List>
            </Box>
          </Drawer>
        </ClickAwayListener >
      }
    </>
  )
}

export default Sidebar
