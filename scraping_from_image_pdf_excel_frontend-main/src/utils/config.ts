import { S3Client } from '@aws-sdk/client-s3';
import { PATH_DASHBOARD } from '../routes/paths';

export const HEADER = {
  MOBILE_HEIGHT: 105,
  DESKTOP_HEIGHT: 80,
};

export const NAVBAR = {
  DASHBOARD_WIDTH: 340,
};

export const NAV_MENU = [
  { text: 'Dashboard', link: PATH_DASHBOARD.general.home },
];


export const KEYS = {
  DATE_PICKER_PRO: import.meta.env.VITE_LICENSE_KEY
}

export const s3 = new S3Client({
  region: import.meta.env.VITE_AWS_REGION,
  credentials: {
    accessKeyId: import.meta.env.VITE_AWS_ACCESS_KEY_ID,
    secretAccessKey: import.meta.env.VITE_AWS_SECRET_ACCESS_KEY,
  },
});