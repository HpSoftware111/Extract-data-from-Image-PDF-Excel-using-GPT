import { yupResolver } from '@hookform/resolvers/yup'
import { LoadingButton } from '@mui/lab'
import {
  Box,
  IconButton,
  InputAdornment,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import * as Yup from 'yup'
import ReactGA from "react-ga4"
import { clarity } from 'react-microsoft-clarity'
import { Iconify, Image, Text } from '../../../components'
import { FormProvider, FormTextField } from '../../../components/form'
import { ICONS } from '../../../utils'
import { dispatchNotification, EVENT_TYPES, setRefreshToken, setToken, setUser } from '../../../utils/helper'
import { toast } from 'react-toastify'
import { PATH_DASHBOARD } from '../../../routes/paths'
import { MainColors } from '../../../utils/colors'
import { STATUSCODEMESSAGES } from '../../../utils/helpers/statusCodeMessageHelper'
import { useAuth } from '../../../hooks/useAuth'
import UserAPI from '../../../api/user'
export default function LoginForm() {
  const { setCurrentUser } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)

  const handleLogin = async (userinfo: any) => {
    setLoading(true)
    const values = {
      email: userinfo.email,
      password: userinfo.password,
    }

    try {
      const response = await UserAPI.login(values)
      dispatchNotification(EVENT_TYPES.LOGIN, response)

      const { status, token, refresh_token, user_data } = response
      console.log({ response })

      if (status === 'success') {
        setToken(token)
        setRefreshToken(refresh_token)
        setCurrentUser(user_data)
        setUser(user_data)

        if (clarity.hasStarted()) {
          clarity.identify('USER_ID', { user_dataProperty: user_data.id })
        }

        ReactGA.event({
          category: 'User',
          action: 'Login',
          label: "User Id",
        })

        toast.success(
          `Welcome to PropertyParse ${user_data?.user_metadata?.first_name + " " + user_data?.user_metadata?.last_name}!`
        )
        navigate(PATH_DASHBOARD.root, { replace: true })
      }
    } catch (err: any) {
      const statusCode = err.response?.status
      const errorMessage = err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later."
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const LoginSchema = Yup.object().shape({
    email: Yup.string()
      .email('Email must be a valid email address')
      .transform(value => value.toLowerCase())
      .required('Email is required'),
    password: Yup.string()
      .min(8, 'Password must be at least 8 characters long')
      .required('Password is required'),
  })

  const [changeValues, setChangeValues] = useState({
    email: '',
    password: '',
    remember: true,
  })

  const defaultValues = {
    email: '',
    password: '',
    remember: true,
  }

  const methods = useForm({
    resolver: yupResolver(LoginSchema),
    defaultValues,
  })

  const {
    handleSubmit,
    watch,
    formState: { errors },
  } = methods

  const onSubmit = async (data: any) => {
    handleLogin(data)
  }
  useEffect(() => {
    const subscription = watch((value: any) =>
      setChangeValues((v) => ({ ...v, ...value })),
    )
    return () => subscription.unsubscribe()
  }, [watch]);

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Box className='flex flex-col gap-6'>
        <Box className='flex flex-col gap-2'>
          <Text
            title='E-mail'
            kind='content'
            classes='!font-semibold !text-gray-80010'
          />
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
        <Box className='flex flex-col gap-2'>
          <Text
            title='Password'
            kind='content'
            classes='!font-semibold !text-gray-80010'
          />
          <Box className='flex w-full relative'>
            <FormTextField
              name='password'
              label='Password'
              type={showPassword ? 'text' : 'password'}
              placeholder='Please enter your password'
              autoComplete='on'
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
            {!errors.password && changeValues.password && (
              <Image
                source={ICONS.radioButtonCheckIcon}
                classes='w-[18px] h-[18px] absolute right-12 top-4'
              />
            )}
          </Box>
        </Box>
      </Box>
      <LoadingButton
        fullWidth
        size='large'
        type='submit'
        className='!h-[56px]'
        variant='contained'
        loading={loading}
        sx={{ mt: 4, background: MainColors.main }}
      >
        log in
      </LoadingButton>
    </FormProvider>
  )
}
