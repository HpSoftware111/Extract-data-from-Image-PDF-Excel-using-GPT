function path(root: string, subLink: string): string {
  return `${root}${subLink}`;
}

const ROOTS_DASHBOARD = '/dashboard';
const ROOTS_AUTH = '/auth';
const ROOTS_MANAGE = '/manage';

export const PATH_MANAGE = {
  root: ROOTS_MANAGE,
  general: {
    fileManage: path(ROOTS_MANAGE, '/files'),
    userManage: path(ROOTS_MANAGE, '/users'),
  }
}

export const PATH_DASHBOARD = {
  root: ROOTS_DASHBOARD,
  general: {
    home: path(ROOTS_DASHBOARD, '/home'),
    accountSettings: path(ROOTS_DASHBOARD, '/account-settings'),
    uploadFile: path(ROOTS_DASHBOARD, '/upload-file'),
  },
};

export const PATH_AUTH = {
  root: ROOTS_AUTH,
  login: path(ROOTS_AUTH, '/login'),
  forgetPassword: path(ROOTS_AUTH, '/forget-password'),
  resetPassword: path(ROOTS_AUTH, '/reset-password'),
  register: path(ROOTS_AUTH, '/register'),
  verifyCode: path(ROOTS_AUTH, '/verify-code'),
};

export const PAGE_INFORMATIONS = [
  {
    permission: 'CAN_MANAGE_USER',
    title: 'Users List',
    path: PATH_MANAGE.general.userManage
  },
  {
    permission: 'CAN_MANAGE_ROLES',
    path: PATH_MANAGE.general.fileManage,
    title: 'Files List'
  },
  {
    permission: 'CAN_MANAGE_DASHBOARD',
    path: PATH_DASHBOARD.general.home,
    title: 'Guest Mood Dashboard'
  },
  {
    permission: 'CAN_MANAGE_DASHBOARD',
    path: PATH_DASHBOARD.general.accountSettings,
    title: 'Account Settings'
  },
]