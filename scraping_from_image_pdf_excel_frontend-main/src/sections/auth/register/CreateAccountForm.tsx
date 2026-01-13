import { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import {
  Box,
  Grid,
  IconButton,
  InputAdornment,
  Typography,
} from '@mui/material';
import PropTypes, { type InferProps } from 'prop-types';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as Yup from 'yup';

import { Image, Text } from '../../../components';
import {
  FormProvider,
  FormTextField,
} from '../../../components/form';
import SubText from '../../../components/SubText';
import { AnyObject } from '../../../types';
import { ICONS } from '../../../utils';
import UserAPI from '../../../api/user';
import { toast } from 'react-toastify';
import { STATUSCODEMESSAGES } from '../../../utils/helpers/statusCodeMessageHelper';
import { useAuth } from '../../../hooks/useAuth';

const CreateAccountFormTypes = {
  handleNext: PropTypes.func.isRequired,
};
type Props = InferProps<typeof CreateAccountFormTypes> | AnyObject;

function CreateAccountForm({ handleNext }: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { setAdmin } = useAuth();
  const [loading, setLoading] = useState<boolean>(false);

  const CreateAccountSchema = Yup.object().shape({
    firstName: Yup.string().label('First Name').min(2).max(10).required(),
    lastName: Yup.string().label('Last Name').min(2).max(10).required(),
    email: Yup.string().label('Email').email().required(),
    password: Yup.string()
      .label('Password')
      .required()
      .min(8),
  });

  const [changeValues, setChangeValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const defaultValues = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  };

  const methods = useForm({
    resolver: yupResolver(CreateAccountSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    watch,
    formState: { errors },
  } = methods;

  const onSubmit = async () => {
    const { firstName, lastName, email, password } = changeValues;
    const body = {
      firstName: firstName,
      lastName: lastName,
      email: email,
      password: password,
    }
    console.log({ body })
    setLoading(true);
    UserAPI.adminRegister(body)
      .then(res => {
        console.log({ res })
        toast.success("Account created successfully");
        setAdmin(res.user);
        handleNext(1);
      })
      .catch(err => {
         console.log({ err })
        const statusCode: any = err.response?.status;
        const errorMessage = err.message || err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later.";
        toast.error(errorMessage);
      })
      .finally(() => {
        setLoading(false);
      })
  };
  useEffect(() => {
    const subscription = watch((value: any) =>
      setChangeValues((v) => ({ ...v, ...value })),
    );
    return () => subscription.unsubscribe();
  }, [watch]);

  return (
    <Box className='w-full'>
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <Box className='flex flex-col xl:flex-row gap-[56px] xl:gap-20'>
          <Box className='flex xl:w-[727px] flex-col'>
            <Box className='flex flex-col gap-6 xl:gap-[56px]'>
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
                <Text title='Create Your Account' kind='title' />
              </Box>
              <Box className='flex flex-col gap-8'>
                <Box className='flex flex-col gap-4 xl:gap-6'>
                  <Box className='flex flex-col xl:flex-row gap-4'>
                    <Box className='flex flex-col gap-2 w-full'>
                      <Typography className='!font-semibold !text-gray-80010 !text-sm break-all'>
                        First Name
                        <SubText
                          title='*'
                          kind='content'
                          classes='!text-red-500'
                        />
                      </Typography>
                      <Box className='flex w-full relative'>
                        <FormTextField
                          name='firstName'
                          label='First Name'
                          placeholder='First Name'
                          color='secondary'
                        />
                        {!errors.firstName && changeValues.firstName && (
                          <Image
                            source={ICONS.radioButtonCheckIcon}
                            classes='w-[20px] h-[20px] absolute right-4 top-3.5'
                          />
                        )}
                      </Box>
                    </Box>
                    <Box className='flex flex-col gap-2 w-full'>
                      <Typography className='!font-semibold !text-gray-80010 !text-sm break-all'>
                        Last Name
                        <SubText
                          title='*'
                          kind='content'
                          classes='!text-red-500'
                        />
                      </Typography>
                      <Box className='flex w-full relative'>
                        <FormTextField
                          name='lastName'
                          placeholder='Last Name'
                          label='Last Name'
                          color='secondary'
                        />
                        {!errors.lastName && changeValues.lastName && (
                          <Image
                            source={ICONS.radioButtonCheckIcon}
                            classes='w-[20px] h-[20px] absolute right-4 top-3.5'
                          />
                        )}
                      </Box>
                    </Box>
                  </Box>
                  <Box className='flex flex-col xl:flex-row gap-4'>
                    <Box className='flex flex-col gap-2 w-full'>
                      <Typography className='!font-semibold !text-gray-80010 !text-sm break-all'>
                        Email
                        <SubText
                          title='*'
                          kind='content'
                          classes='!text-red-500'
                        />
                      </Typography>
                      <Box className='flex w-full relative'>
                        <FormTextField
                          name='email'
                          placeholder='Email'
                          label='Email'
                          color='secondary'
                        />
                        {!errors.email && changeValues.email && (
                          <Image
                            source={ICONS.radioButtonCheckIcon}
                            classes='w-[20px] h-[20px] absolute right-4 top-3.5'
                          />
                        )}
                      </Box>
                    </Box>
                    <Box className='flex flex-col gap-2 w-full'>
                      <Typography className='!font-semibold !text-gray-80010 !text-sm break-all'>
                        Password
                        <SubText
                          title='*'
                          kind='content'
                          classes='!text-red-500'
                        />
                      </Typography>
                      <Box className='flex w-full relative'>
                        <FormTextField
                          name='password'
                          placeholder='Create Password'
                          label='Password'
                          color='secondary'
                          type={showPassword ? 'text' : 'password'}
                          autoComplete='on'
                          InputProps={{
                            endAdornment: (
                              <InputAdornment
                                position='end'
                                className='!mr-[10px]'
                              >
                                <IconButton
                                  onClick={() => setShowPassword(!showPassword)}
                                  edge='end'
                                >
                                  <Image
                                    source={
                                      showPassword
                                        ? ICONS.inputEyeShowIcon
                                        : ICONS.inputEyeHideIcon
                                    }
                                    classes='w-6 h-6'
                                  />
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                        {!errors.password && changeValues.password && (
                          <Image
                            source={ICONS.radioButtonCheckIcon}
                            classes='w-[20px] h-[20px] absolute right-12 top-3.5'
                          />
                        )}
                      </Box>
                    </Box>
                  </Box>
                </Box>
                <Grid sx={{ flexGrow: 1 }} container spacing={2} className='!mt-20'>
                  <Grid item xs={12}>
                    <Grid container justifyContent='center'>
                      <LoadingButton
                        fullWidth
                        size='large'
                        type='submit'
                        className='!h-[56px]'
                        variant='contained'
                        loading={loading}
                      >
                        Next
                      </LoadingButton>
                    </Grid>
                  </Grid>
                </Grid>
              </Box>
            </Box>
          </Box>
        </Box>
      </FormProvider>
    </Box>
  );
}

export default CreateAccountForm;
