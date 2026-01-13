import { useState } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { Box, Input, Select, MenuItem } from '@mui/material'
import SpringModal from '../../../../components/SpringModal';
import { CloseIcon } from '../../../../theme/overrides/CustomIcons';
import { CommonButton, Text } from '../../../../components';
import OutlineBtn from '../../../../components/OutlineBtn';
import { toast } from 'react-toastify';

interface Props {
  visible: boolean;
  onClose: () => void;
  user?: any;
  onUserUpdated: (updatedUser: any) => void;
}

const UpdateUserModal = (props: Props) => { 
  const { visible, onClose, user, onUserUpdated } = props;
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: user?.email || '',
    firstName: user?.user_metadata?.first_name || '',
    lastName: user?.user_metadata?.last_name || '',
    role: user?.role || '',
    phone: user?.user_metadata?.phone || '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async () => {
    if (!formData.email || !formData.firstName || !formData.lastName || !formData.role) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      if (user) {
        console.log("Updating user: ", user);
        console.log("Form data: ", formData);
        onUserUpdated(formData);
      } else {
        toast.warning('User not found');
      }
      onClose();
      setFormData({
        email: '',
        firstName: '',
        lastName: '',
        role: 'authenticated',
        phone: '',
      });
    } catch (error: any) {
      console.error('Error saving user:', error);
      toast.error(error.message || 'Failed to save user');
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
            <Text title={user ? "Update User" : "Create User"} kind="subtitle" />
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
            <Select
              name="role"
              value={formData.role}
              onChange={(e) => handleInputChange(e as any)}
              displayEmpty
              required
              sx={{ height: '40px' }}
            >
              <MenuItem value="" disabled>
                <em>Select Role</em>
              </MenuItem>
              <MenuItem value="authenticated">Authenticated</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </Select>
            <Input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="Phone Number"
            />
          </Box>

          <Box className="flex flex-row gap-4 md:gap-20 justify-end mt-4">
            <OutlineBtn title='Cancel' onAction={onClose} />
            <CommonButton
              onAction={handleSubmit}
              kind="main"
              title={user ? "Update" : "Create"}
              disabled={loading}
            >
              {loading ? <CircularProgress style={{ color: 'white' }} size={24} /> : (user ? "Update" : "Create")}
            </CommonButton>
          </Box>
        </Box>
      }
      open={visible}
      handleClose={onClose}
    />
  )
}

export default UpdateUserModal;
