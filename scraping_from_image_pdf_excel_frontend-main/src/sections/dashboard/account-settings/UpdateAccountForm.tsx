import React, { FC, useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Box } from '@mui/material';
import { useForm } from 'react-hook-form';
import * as Yup from 'yup';

import { Text } from '../../../components';
import {
  FormProvider,
  FormTextField,
} from '../../../components/form';
import { MainColors } from '../../../utils/colors';
import { useAuth } from '../../../hooks/useAuth';

interface Props {
  onAction: (data: any) => void,
  submitting: boolean;
  isDisabled: boolean;
  setIsDisabled: (val: any) => void;
}
const UpdateAccountForm: FC<Props> = (props) => {
  const { onAction, submitting, isDisabled, setIsDisabled } = props
  const { currentUser } = useAuth();

  const AccountSchema = Yup.object().shape({
    email: Yup.string()
      .email('Email must be a valid email address')
      .required('Email is required'),
    firstName: Yup.string()
      .required('First name is required')
      .min(2, 'First name must be at least 2 characters long')
      .max(50, 'First name must be less than 50 characters long')
      .matches(/^[A-Za-z]+$/, 'First name must contain only letters'),
    lastName: Yup.string()
      .required('Last name is required')
      .min(2, 'Last name must be at least 2 characters long')
      .max(50, 'Last name must be less than 50 characters long')
      .matches(/^[A-Za-z]+$/, 'Last name must contain only letters'),
  });

  const [defaultValues, setDefaultValues] = useState<any>({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    email: '',
  });


  useEffect(() => {
    let tempvalue: any = {
      firstName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
    };
    if (currentUser) {
      tempvalue = {
        firstName: currentUser?.user_metadata?.first_name,
        lastName: currentUser?.user_metadata?.last_name,
        phoneNumber: currentUser?.user_metadata?.phone,
        email: currentUser?.email,
      }
    }

    setDefaultValues(tempvalue)
  }, [currentUser])

  const methods = useForm({
    resolver: yupResolver(AccountSchema),
    defaultValues,
  });

  useEffect(() => {
    methods.reset(defaultValues);
  }, [defaultValues]);

  const {
    handleSubmit,
    watch,
  } = methods;

  const onSubmit = (data: any) => {
    const body = {
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber,
      email: data.email,
    }
    onAction(body)
  };


  useEffect(() => {
    if (defaultValues?.firstName) {
      const subscription = watch(() => {
        setIsDisabled(false);
      }
      )
      return () => subscription.unsubscribe()
    }
  }, [watch, defaultValues]);

  return (
    <FormProvider methods={methods} onSubmit={() => { }}>
      <Box className='flex flex-col gap-12'>
        <Box className='flex flex-col gap-6'>
          <Box className='flex flex-col gap-2'>
            <Text
              title='Personal Information'
              kind='caption'
              classes='!font-semibold'
            />
            <Text
              title='PropertyParse will use your e-mail address or phone number in the event we need to contact you regarding Credit or Identity activity alerts. Please provide the best contact information for this purpose.'
              kind='content'
              classes='!text-gray-500'
            />
          </Box>
          <Box className='flex flex-col gap-4'>
            <Box className='flex flex-col md:flex-row gap-4 justify-between'>
              <Box className='flex w-full relative flex-col gap-1'>
                <Text
                  title='First Name'
                  kind='content'
                  classes='!font-semibold !text-gray-80010'
                />
                <FormTextField
                  name='firstName'
                  label='First Name'
                  placeholder='Johnn'
                  color='secondary'
                />
              </Box>
              <Box className='flex w-full relative flex-col gap-1'>
                <Text
                  title='Last Name'
                  kind='content'
                  classes='!font-semibold !text-gray-80010'
                />
                <FormTextField
                  name='lastName'
                  label='Last Name'
                  placeholder='Oliver'
                  color='secondary'
                />
              </Box>
            </Box>
            <Box className='flex flex-col md:flex-row justify-between gap-4'>

              <Box className='w-full relative flex flex-col gap-1'>
                <Text
                  title='E-mail'
                  kind='content'
                  classes='!font-semibold !text-gray-80010'
                />
                <FormTextField
                  name='email'
                  label='Email'
                  placeholder='email@gmail.com'
                  color='secondary'
                  disabled
                />
              </Box>
              <Box className='flex w-full relative flex-col gap-1'>
                <Text
                  title='Phone Number'
                  kind='content'
                  classes='!font-semibold !text-gray-80010'
                />
                <FormTextField
                  name='phoneNumber'
                  label='Phone Number'
                  placeholder='1234567890'
                  color='secondary'
                />
              </Box>
            </Box>
          </Box>
        </Box>
        <Box className='flex justify-center'>
          <Box className='flex h-14 w-full md:w-[315px]'>
            <LoadingButton
              fullWidth
              size='large'
              className='!h-[56px] !text-base !font-light'
              disabled={isDisabled}
              type='submit'
              onClick={handleSubmit(onSubmit)}
              variant='contained'
              loading={submitting}
              sx={{ background: MainColors.main }}
            >
              Update Account
            </LoadingButton>
          </Box>
        </Box>
      </Box>
    </FormProvider>
  );
}

export default UpdateAccountForm;
