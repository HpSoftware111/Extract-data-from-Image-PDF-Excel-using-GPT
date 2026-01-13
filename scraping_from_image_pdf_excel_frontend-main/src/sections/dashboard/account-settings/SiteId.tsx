import { yupResolver } from '@hookform/resolvers/yup';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';

import { CommonButton, Text } from '../../../components';
import { FormProvider } from '../../../components/form';
import UserAPI from '../../../api/user';
import { SITE_URL } from '../../../config';
import { toast } from 'react-toastify';
import { MainColors } from '../../../utils/colors';
import { STATUSCODEMESSAGES } from '../../../utils/helpers/statusCodeMessageHelper';
import { useAuth } from '../../../hooks/useAuth';

function SiteId() {
  const { currentUser } = useAuth()

  const LoginSchema = Yup.object().shape({
    newPass: Yup.string()
      .label('New Password')
      .required()
      .matches(/[A-Z]/, 'requires an uppercase')
      .matches(/[a-z]/, 'requires a lowercase')
      .matches(/[0-9]/, 'requires a number')
      .min(8),
    confrimPass: Yup.string()
      .oneOf([Yup.ref('newPass'), null], 'Passwords must match')
      .required(),
  });
  const defaultValues = {
    newPass: '',
    confirmPass: '',
  };
  const methods = useForm({
    resolver: yupResolver(LoginSchema),
    defaultValues,
  });

  const [link] = useState<string>(`${SITE_URL.BASE_URL}/home?siteID=${currentUser?.hotel.uuid}`);

  const {
    setError,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data: any) => {
    try {
      UserAPI.updateUser({ password: data.newPass }, currentUser.id)
        .then(res => {
          toast.success(res.message)
        })
        .catch(err => {

          const statusCode: any = err.response?.status;
          const errorMessage = err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later.";
          toast.error(errorMessage);
        })
    } catch (error: any) {
      let customErrorMessage: string;
      if (error.name === 'UserNotFoundException') {
        customErrorMessage = "You're not registered yet 👀";
        setError('email', { type: 'manual', message: customErrorMessage });
      } else if (error.name === 'NotAuthorizedException') {
        customErrorMessage = 'Oops, incorrect password 👀';
        setError('password', { type: 'manual', message: customErrorMessage });
      } else if (error.name === 'UserNotConfirmedException') {
        customErrorMessage = "Oops, you're not verified yet 😬";
        setError('email', { type: 'manual', message: customErrorMessage });
      } else {
        customErrorMessage = error.response.message ? error.response.message.data : error.response.statusText;
      }
      toast.error(customErrorMessage);
      setValue('password', '');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(link)
      .then(() => {
        toast.success(`Site ID copied to clipboard!`);
      })
      .catch((err) => {
        toast.error(`'Failed to copy the UUID: ', ${err}`);
      });
  };


  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Box className='flex flex-col gap-6'>
        <Box className='flex flex-col'>
          <Text
            title='Get Site ID'
            kind='caption'
            classes='!text-semibold !mb-2'
          />
          <Text
            title={link}
            kind='content'
            classes='!text-gray-500 !mt-6 !text-center'
          />
          {/* <Text
            title='Click "Update" to complete your password change. Your new password can be used immediately. If you write your new password down, be sure to keep it in a safe place.'
            kind='content'
            classes='!text-gray-500'
          /> */}
        </Box>
      </Box>
      <Box className='flex justify-center w-full !mt-14'>
        <Box className='flex h-14 w-full md:w-[315px]'>
          <CommonButton
            fullWidth
            size='large'
            onAction={handleCopy}
            type='submit'
            className='!h-[56px]'
            variant='contained'
            loading={isSubmitting}
            sx={{ background: MainColors.main }}
          >
            Copy SiteID
          </CommonButton>
        </Box>
      </Box>
    </FormProvider>
  );
}

export default SiteId;
