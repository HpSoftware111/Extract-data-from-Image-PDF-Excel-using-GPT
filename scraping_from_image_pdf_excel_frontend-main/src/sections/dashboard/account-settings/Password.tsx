import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Box, IconButton, InputAdornment } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';
import { toast } from 'react-toastify';

import { Iconify, Image, Text } from '../../../components';
import { FormProvider, FormTextField } from '../../../components/form';
import { ICONS } from '../../../utils';
import { MainColors } from '../../../utils/colors';
import supabase from '../../../utils/supabase';

function Password() {
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isDisabled, setIsDisabled] = useState<boolean>(true);

  const [changeValues, setChangeValues] = useState({
    newPass: '',
    confirmPass: '',
  });

  const LoginSchema = Yup.object().shape({
    newPass: Yup.string()
      .min(8, 'Password must be at least 8 characters long')
      .required('Password is required'),
    confirmPass: Yup.string()
      .oneOf([Yup.ref('newPass'), null], 'Passwords must match')
      .required('Confirm password is required'),
  });

  const defaultValues = {
    newPass: '',
    confirmPass: '',
  };

  const methods = useForm({
    resolver: yupResolver(LoginSchema),
    defaultValues,
  });

  const {
    setValue,
    handleSubmit,
    watch,
    formState: { errors },
  } = methods;

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ 
        password: data.newPass 
      });

      if (error) throw error;

      toast.success('Password updated successfully');
      setValue('newPass', '');
      setValue('confirmPass', '');
      setIsDisabled(true);
      
    } catch (error: any) {
      console.error('Error updating password:', error);
      
      let errorMessage = 'Failed to update password';
      
      // Handle specific Supabase error cases
      if (error.message.includes('auth')) {
        if (error.message.includes('weak password')) {
          errorMessage = 'Password is too weak. Please choose a stronger password.';
        } else if (error.message.includes('invalid credentials')) {
          errorMessage = 'Invalid credentials. Please try again.';
        }
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const subscription = watch((value: any) => {
      setIsDisabled(false);
      setChangeValues((v) => ({ ...v, ...value }));
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Box className='flex flex-col gap-6'>
        <Box className='flex flex-col'>
          <Text
            title='Change Password'
            kind='caption'
            classes='!text-semibold !mb-2'
          />
          <Text
            title={`To change your password, please complete the password and secret fields below. You'll need to choose a password that contains at least eight characters (numbers or letters) with no spaces in between. Your password is case-sensitive.`}
            kind='content'
            classes='!text-gray-500'
          />
          <Text
            title='Click "Update" to complete your password change. Your new password can be used immediately. If you write your new password down, be sure to keep it in a safe place.'
            kind='content'
            classes='!text-gray-500'
          />
        </Box>
        <Box className='flex flex-col md:flex-row gap-4 justify-between'>
          <Box className='flex w-full relative'>
            <FormTextField
              name='newPass'
              label='New Password'
              placeholder='New Password'
              type={showPassword ? 'text' : 'password'}
              color='secondary'
              autoComplete='new-password'
              InputProps={{
                endAdornment: (
                  <InputAdornment position='end'>
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge='end'
                    >
                      <Iconify
                        icon={
                          showPassword
                            ? 'eva:eye-outline'
                            : 'eva:eye-off-outline'
                        }
                      />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            {!errors.newPass && changeValues.newPass && (
              <Image
                source={ICONS.radioButtonCheckIcon}
                classes='w-[20px] h-[20px] absolute right-10 top-3.5'
              />
            )}
          </Box>
          <Box className='flex w-full relative'>
            <FormTextField
              name='confirmPass'
              label='Confirm Password'
              placeholder='Confirm Password'
              color='secondary'
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete='new-password'
              InputProps={{
                endAdornment: (
                  <InputAdornment position='end'>
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge='end'
                    >
                      <Iconify
                        icon={
                          showConfirmPassword
                            ? 'eva:eye-outline'
                            : 'eva:eye-off-outline'
                        }
                      />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            {!errors.confirmPass && changeValues.confirmPass && (
              <Image
                source={ICONS.radioButtonCheckIcon}
                classes='w-[20px] h-[20px] absolute right-10 top-3.5'
              />
            )}
          </Box>
        </Box>
      </Box>
      <Box className='flex justify-center w-full !mt-14'>
        <Box className='flex h-14 w-full md:w-[315px]'>
          <LoadingButton
            fullWidth
            size='large'
            type='submit'
            className='!h-[56px]'
            variant='contained'
            loading={loading}
            disabled={isDisabled}
            sx={{ background: MainColors.main }}
          >
            Update Password
          </LoadingButton>
        </Box>
      </Box>
    </FormProvider>
  );
}

export default Password;
