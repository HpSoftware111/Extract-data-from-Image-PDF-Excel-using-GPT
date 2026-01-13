import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Box, Typography } from '@mui/material';
import PropTypes, { type InferProps } from 'prop-types';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as Yup from 'yup';

import { Image, Text } from '../../../components';
import { FormOtpField, FormProvider } from '../../../components/form';
import SubText from '../../../components/SubText';
import { AnyObject } from '../../../types';
import { ICONS } from '../../../utils';
import UserAPI from '../../../api/user';
import { toast } from 'react-toastify';
import { setEmailVerified } from '../../../utils/helper';
import { STATUSCODEMESSAGES } from '../../../utils/helpers/statusCodeMessageHelper';
import { useAuth } from '../../../hooks/useAuth';

const EmailVerificationFormTypes = {
  handleNext: PropTypes.func.isRequired,
};
type Props = InferProps<typeof EmailVerificationFormTypes> | AnyObject;

function EmailVerificationForm({ handleNext }: Props) {
  const { admin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);

  const IdentityInformationSchema = Yup.object().shape({
    verificationCode: Yup.string().label('Verification Code').required(),
  });

  const [changeValues, setChangeValues] = useState({
    verificationCode: '',
  });

  const defaultValues = {
    verificationCode: '',
  };

  const methods = useForm({
    resolver: yupResolver(IdentityInformationSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    watch,
  } = methods;

  const onSubmit = async () => {
    setLoading(true);
    const body = {
      email: admin?.email,
      verificationCode: changeValues.verificationCode,
    }
    UserAPI.emailVerify(body)
      .then(res => {
        console.log(res)
        toast.success("Email verified successfully");
        setEmailVerified();
        handleNext(2);
      })
      .catch(err => {

        const statusCode: any = err.response?.status;
        const errorMessage = err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later.";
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


  const handleResendEmail = async () => {
    const body = {
      email: admin?.email,
    }
    await UserAPI.resendEmail(body)
      .then(res => {
        console.log(res)
        toast.success("Verification code sent successfully");
        setEmailVerified();
      })
      .catch(err => {
        const statusCode: any = err.response?.status;
        const errorMessage = err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later.";
        toast.error(errorMessage);
      })
      .finally(() => {
        setLoading(false);
      })
  }

  return (
    <Box className=' '>
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <Box className='flex flex-col'>
          <Box className='flex flex-col gap-[56px]'>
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
              <Text title='Verify your email' kind='title' />
              <Box className='flex flex-col'>
                <Typography className=' !text-gray-500 !text-lg break-all flex items-center'>
                  We sent a verification code to
                  <SubText
                    title={admin?.email}
                    kind='comment'
                    classes='!text-green-500  !font-semibold !mr-0 !ml-1 !hidden lg:!flex '
                  />
                  .
                </Typography>
                <SubText
                  title={admin?.email}
                  kind='comment'
                  classes='!text-green-500  !font-semibold !mr-0 !mx-0 !flex lg:!hidden '
                />
                <Text
                  title='Check your inbox for next steps.'
                  classes='!text-gray-500 !text-lg !font-normal'
                />
              </Box>
            </Box>
            <Box className='flex flex-col gap-6'>
              <FormOtpField
                name='verificationCode'
                color='secondary'
                length={6}
              />
              <Box className='w-full flex justify-center cursor-pointer' onClick={handleResendEmail}>
                <Text
                  title='Resend Email'
                  kind='content'
                  classes='underline text-center underline-offset-2 !text-gray-500 !font-semibold !text-center lg:!text-start'
                />
              </Box>
              <LoadingButton
                fullWidth
                size='large'
                type='submit'
                variant='contained'
                disabled={changeValues.verificationCode.length !== 6}
                className={`!h-[56px] ${changeValues.verificationCode.length !== 6 && '!bg-gray-200'}`}
                loading={loading}
              >
                Next
              </LoadingButton>
            </Box>
          </Box>
          {/* {!(isAuthenticated && !userData?.isEmailVerified) ? (
            <Box className='flex justify-center'>
              <LoadingButton
                size='large'
                className='!w-fit hover:!bg-transparent !py-0 !h-fit !mt-4'
                loading={isSendingVerification}
                onClick={sendVerificationCode}
              >
                <Text
                  title='Send code again'
                  kind='comment'
                  classes='underline underline-offset-2 !text-black !normal-case'
                />
              </LoadingButton>
            </Box>
          ) : (
            <Box />
          )} */}
        </Box>
      </FormProvider>
    </Box>
  );
}

export default EmailVerificationForm;
