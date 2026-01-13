import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Alert, Box, Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';

import { IconButton, Image, Text } from '../../../components';
import { FormProvider, FormTextField } from '../../../components/form';
import { ICONS } from '../../../utils';
import { Link } from 'react-router-dom';
import { PATH_AUTH } from '../../../routes/paths';
import AuthorizationAPI from '../../../api/authorization';
import { toast } from 'react-toastify';
import { STATUSCODEMESSAGES } from '../../../utils/helpers/statusCodeMessageHelper';

const ForgetPasswordForm = () => {
  const [visible, setVisible] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const ForgetPasswordSchema = Yup.object().shape({
    email: Yup.string()
      .email('Email must be a valid email address')
      .transform(value => value.toLowerCase())
      .required('Email is required'),
  });

  const [changeValues, setChangeValues] = useState({
    email: '',
  });

  const defaultValues = {
    email: '',
  };

  const methods = useForm({
    resolver: yupResolver(ForgetPasswordSchema),
    defaultValues,
  });

  const {
    watch,
    handleSubmit,
    formState: { errors },
  } = methods;

  const handleSendEmail = async (userinfo: any) => {
    setLoading(true);
    const values = {
      email: userinfo.email,
    };

    await AuthorizationAPI.forgotPassword(values)
      .then(() => {
        toast.success(`Please check your email to reset your password.!`);
      })
      .catch(err => {
        const statusCode: any = err.response?.status;
        const errorMessage = err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later.";
        toast.error(errorMessage);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const onSubmit = async (data: any) => {
    handleSendEmail(data)
  };

  useEffect(() => {
    const subscription = watch((value: any) =>
      setChangeValues((v) => ({ ...v, ...value })),
    );
    return () => subscription.unsubscribe();
  }, [watch]);

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={3}>
        {!!errors.afterSubmit && (
          <Alert severity='error'>{errors.afterSubmit.message}</Alert>
        )}
        <Box className='flex flex-col gap-2'>
          <Text title='E-mail' kind='content' classes='!font-semibold' />
          <Box className='flex w-full relative'>
            <FormTextField
              name='email'
              label='Email'
              placeholder='Please enter your email'
            />
            {!errors.email && changeValues.email && (
              <Image
                source={ICONS.radioButtonCheckIcon}
                classes='w-[18px] h-[18px] absolute right-4 top-4'
              />
            )}
          </Box>
        </Box>
      </Stack>

      {!visible ? (
        <LoadingButton
          fullWidth
          size='large'
          type='submit'
          className='!h-[56px] lg:!mt-12 !mt-[38px]'
          variant='contained'
          loading={loading}
        
        
        >
          Email me a reset link
        </LoadingButton>
      ) : (
        <Box className='flex flex-row p-8 !bg-white rounded-3xl !mt-[38px]'>
          <Text
            title='We have sent password reset instructions to the email if an associated account exists.'
            classes='!text-[18px] !text-green-500 flex flex-1'
          />
          <Link to={PATH_AUTH.resetPassword}>
            <IconButton
              icon={ICONS.closeButton}
              iconClasses='w-8 h-8'
              classes='!items-start'
              onAction={() => setVisible(false)}
            />
          </Link>
        </Box>
      )}
    </FormProvider>
  );
}

export default ForgetPasswordForm