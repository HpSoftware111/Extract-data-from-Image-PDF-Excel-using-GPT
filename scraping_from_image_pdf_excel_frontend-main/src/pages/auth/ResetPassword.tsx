import { Box, Typography } from '@mui/material';

import ResetPasswordForm from '../../sections/auth/reset-password';
import AuthWrapper from '../../layouts/AuthWrapper';

function ResetPassword() {
  return (
    <AuthWrapper title='Reset Password'>
      <Box className="pt-8">
        <Typography variant='h2' sx={{ mt: 1, mb: 2 }}>
          Reset your password
        </Typography>
        <ResetPasswordForm />
      </Box>
    </AuthWrapper>
  );
}

export default ResetPassword;
