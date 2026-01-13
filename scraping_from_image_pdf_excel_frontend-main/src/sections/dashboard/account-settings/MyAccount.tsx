import { Box } from '@mui/material';
import { useState } from 'react';
import { toast } from 'react-toastify';
import UpdateAccountForm from './UpdateAccountForm';
import { useAuth } from '../../../hooks/useAuth';
import supabase from '../../../utils/supabase';

const MyAccount = () => {
  const { currentUser, setCurrentUser } = useAuth();
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [isDisabled, setIsDisabled] = useState<boolean>(false);

  const updateAccount = async (data: any) => {
    setSubmitting(true);
    try {
      // Update auth user metadata and email if changed
      const { data: updatedUser, error: updateError } = await supabase.auth.updateUser({
        email: data.email,
        data: {
          first_name: data.firstName,
          last_name: data.lastName,
          phone: data.phone
        }
      });

      if (updateError) throw updateError;

      setCurrentUser({
        ...currentUser,
        email: updatedUser.user.email,
        firstName: updatedUser.user.user_metadata.first_name,
        lastName: updatedUser.user.user_metadata.last_name,
        phone: updatedUser.user.user_metadata.phone
      });
      
      setIsDisabled(true);
      toast.success("Your Account Information was updated successfully!");

    } catch (error: any) {
      console.error('Error updating account:', error);
      let errorMessage = 'Something went wrong. Please try again later.';
      
      if (error.message.includes('email')) {
        errorMessage = 'Email already exists or is invalid';
      } else if (error.message.includes('metadata')) {
        errorMessage = 'Error updating user information';
      }
      
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box className='flex flex-col'>
      <Box className='flex flex-1 w-full'>
        <UpdateAccountForm 
          isDisabled={isDisabled} 
          setIsDisabled={setIsDisabled} 
          onAction={updateAccount} 
          submitting={submitting} 
        />
      </Box>
    </Box>
  );
};

export default MyAccount;
