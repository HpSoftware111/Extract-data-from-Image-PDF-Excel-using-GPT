import { LoadingButton } from '@mui/lab';
import {
  Box,
  IconButton,
  InputAdornment,
  Stack,
  Typography,
} from '@mui/material';
import { FormProvider, FormTextField } from '../../../components/form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Iconify } from '../../../components';
import { toast } from 'react-toastify';
import AuthorizationAPI from '../../../api/authorization';
import { PATH_AUTH } from '../../../routes/paths';
import { STATUSCODEMESSAGES } from '../../../utils/helpers/statusCodeMessageHelper';

export default function ResetPassword() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const ResetPasswordSchema = Yup.object().shape({
    password: Yup.string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Passwords must match')
      .min(8, 'Password must be at least 8 characters'),
  });

  const defaultValues = {
    password: '',
    confirmPassword: '',
  };

  const methods = useForm({
    resolver: yupResolver(ResetPasswordSchema),
    defaultValues,
  });

  const { handleSubmit } = methods;

  const onSubmit = async (data: any) => {
    const resetToken = searchParams.get('token'); 

    if (!resetToken) {
      toast.error("Invalid reset link.");
      return;
    }

    setLoading(true);
    try {
      await AuthorizationAPI.resetPassword({ password: data.password }, resetToken);
      navigate(PATH_AUTH.login, { replace: true })
      toast.success('Your password has been changed successfully');
    } catch (err: any) {
      const statusCode: any = err.response?.status;
      const errorMessage = err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={3}>
        <Typography variant='body1' sx={{ mt: 1, mb: 6 }}>
          {/* We sent a verification code to your email. Please enter it below to reset your password. */}
          Please enter it below to reset your password.
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px', mt: '10% !important' }}>
          <FormTextField
            name='password'
            type={showPassword ? 'text' : 'password'}
            label='Password'
            autoComplete='on'
            placeholder="Enter your new password"
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton onClick={() => setShowPassword(!showPassword)} edge='end'>
                    <Iconify icon={showPassword ? 'eva:eye-fill' : 'eva:eye-off-fill'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <FormTextField
            name='confirmPassword'
            type={showConfirmPassword ? 'text' : 'password'}
            label='Confirm Password'
            placeholder="Enter your confirm password"
            autoComplete='on'
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge='end'>
                    <Iconify icon={showConfirmPassword ? 'eva:eye-fill' : 'eva:eye-off-fill'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Box>
      </Stack>

      <LoadingButton fullWidth size='large' type='submit' variant='contained' sx={{ mt: 6 }} loading={loading}>
        Reset my password
      </LoadingButton>
    </FormProvider>
  );
}
