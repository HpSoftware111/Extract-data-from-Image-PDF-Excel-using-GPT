import { useState } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { Box, Input } from '@mui/material'
import SpringModal from '../../../../components/SpringModal';
import { CloseIcon } from '../../../../theme/overrides/CustomIcons';
import { CommonButton, Text } from '../../../../components';
import OutlineBtn from '../../../../components/OutlineBtn';
import { toast } from 'react-toastify';
import { useUser } from '../../../../hooks/useUser';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const CreateUserModal = (props: Props) => {
  const { visible, onClose } = props;
  const { addUser } = useUser();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    password: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    if (!formData.email || !formData.password || !formData.firstName || !formData.lastName) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      addUser(formData);
      onClose();
      setFormData({
        email: '',
        firstName: '',
        lastName: '',
        password: ''
      });
    } catch (error: any) {
      console.error('Error creating user:', error);
      toast.error(error.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    bgcolor: 'background.paper',
    boxShadow: 24,
    p: 4,
  }

  return (
    <SpringModal
      modalContent={
        <Box sx={modalStyle} className="flex flex-col gap-6 !px-4 lg:!px-8 !pb-10 !pt-28 lg:!pt-24 rounded-md relative w-[95%] md:w-[600px]">
          <Box className="absolute top-4 right-4 cursor-pointer" onClick={onClose}>
            <CloseIcon />
          </Box>
          <Box className="absolute top-12 lg:top-8 left-4 lg:left-8">
            <Text title="Create User" kind="subtitle" />
          </Box>

          <Box className="flex flex-col gap-4 mt-4">
            <Input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Email"
              required
            />
            <Input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              placeholder="First Name"
              required
            />
            <Input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              placeholder="Last Name"
              required
            />
            <Input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Password"
              required
            />
          </Box>

          <Box className="flex flex-row gap-4 md:gap-20 justify-end mt-4">
            <OutlineBtn title='Cancel' onAction={onClose} />
            <CommonButton
              onAction={handleSubmit}
              kind="main"
              title="Create"
              disabled={loading}
            >
              {loading ? <CircularProgress style={{ color: 'white' }} size={24} /> : 'Create'}
            </CommonButton>
          </Box>
        </Box>
      }
      open={visible}
      handleClose={onClose}
    />
  )
}

export default CreateUserModal;
