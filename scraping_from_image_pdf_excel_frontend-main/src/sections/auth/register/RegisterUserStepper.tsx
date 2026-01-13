import { Box } from '@mui/material';
import { useEffect, useState } from 'react';

import CreateAccountForm from './CreateAccountForm';
import { getAdminGroupCreated, getEmailVerified } from '../../../utils/helper';
import { PATH_AUTH } from '../../../routes/paths';
import { useNavigate } from 'react-router-dom';

export default function RegisterUserStepper() {
  const navigate = useNavigate();

  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    const emailVerified = getEmailVerified();
    const adminGroupCreated = getAdminGroupCreated();

    if (!emailVerified || emailVerified === 'true' && adminGroupCreated === 'true') {
      setActiveStep(0);
    } else if (emailVerified === 'true') {
      setActiveStep(2);
    }
  }, []);

  const handleNext = (step: number) => {
    console.log(step)
    navigate(PATH_AUTH.login);
  };

  return (
    <Box
      className={`w-full lg:justify-center flex flex-col !py-[40px]
        ${activeStep === 1 ? 'lg:min-h-[695px]' : 'lg:min-h-[722px]'}  `}
    >
      <Box className='flex mt-[56px] lg:mt-20 flex-1 !ml-[1px]'>
        <CreateAccountForm handleNext={handleNext} />
      </Box>
    </Box>
  );
}
