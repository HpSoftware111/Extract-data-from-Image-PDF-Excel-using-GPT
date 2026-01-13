import React from 'react';
import { Box, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

import { Text } from '../../components';
import { PATH_AUTH } from '../../routes/paths';
import LoginForm from '../../sections/auth/login';
import AuthWrapper from '../../layouts/AuthWrapper';

function Login() {

  return (
    <AuthWrapper title="Login">
      <Box className='flex flex-col gap-[56px] mt-[56px] lg:mt-[67px]'>
        <Box className='flex flex-col gap-1'>

          <Text title='Welcome to PropertyParse' kind='lgTitle' />
        </Box>
        <LoginForm />
      </Box>
      <Box className='flex flex-col mt-[28px] gap-4'>
        {/* <Link to={PATH_AUTH.forgetPassword}>
          <Text
            title='Forgot your password?'
            kind='content'
            classes='underline underline-offset-2 !text-gray-500 !font-semibold !text-center lg:!text-start'
          />
        </Link> */}
        <Typography className='text-gray-500 flex-wrap !text-sm gap-1 !text-center xl:!text-start'>
          Don&apos;t have an account?
          <Link to={PATH_AUTH.register}>
            <Text
              title='Register'
              kind='comment'
              classes='!inline !font-semibold underline underline-offset-2 !decoration-gray-500 !text-sm text-gray-500 !ml-2'
            />
          </Link>
        </Typography>
      </Box>
    </AuthWrapper>
  );
}

export default Login;
