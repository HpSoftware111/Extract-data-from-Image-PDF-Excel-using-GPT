import { Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import { Image, Text } from '../../components';
import { ICONS } from '../../utils';
import AuthWrapper from '../../layouts/AuthWrapper';
import ForgetPasswordForm from '../../sections/auth/forget-password';

function ForgotPassword() {
  const navigate = useNavigate();

  return (
    <AuthWrapper title="ForgotPassword">
      <Box className='flex flex-col gap-[56px] mt-[56px] lg:mt-[67px]'>
        <Box className='flex flex-col gap-1'>
          <Box
            className='flex flex-row gap-2 h-6 w-[130px] rounded-3xl cursor-pointer items-center'
            onClick={() => navigate(-1)}
          >
            <Image source={ICONS.leftArrowSmallIcon} classes='w-6 h-6' />
            <Text
              title='Go back'
              kind='content'
              classes='!text-gray-500 '
            />
          </Box>
          <Text title='ForgotPassword' kind='lgTitle' />
        </Box>
        <ForgetPasswordForm />
      </Box>

    </AuthWrapper>
  );
}

export default ForgotPassword;
