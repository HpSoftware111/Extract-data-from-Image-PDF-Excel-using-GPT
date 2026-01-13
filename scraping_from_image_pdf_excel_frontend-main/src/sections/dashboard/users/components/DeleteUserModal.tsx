import CircularProgress from '@mui/material/CircularProgress';
import { Box } from '@mui/material'
import SpringModal from '../../../../components/SpringModal';
import { CloseIcon } from '../../../../theme/overrides/CustomIcons';
import { CommonButton, Text } from '../../../../components';
import OutlineBtn from '../../../../components/OutlineBtn';

interface Props {
  visible: boolean;
  loading: boolean;
  onClose: () => void;
  onUserDeleted: () => void;
}

const DeleteUserModal = (props: Props) => {
  const { visible, loading, onClose, onUserDeleted } = props;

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
          <Box className="absolute top-4 right-4 cursor-pointer" onClick={onClose} >
            <CloseIcon />
          </Box>
          <Box className="absolute top-12 lg:top-8 left-4 lg:left-8">
            <Text title={`Are you sure you want to delete this?`} kind={"subtitle"} />
          </Box>

          <Box className="flex flex-row gap-4 md:gap-20">
            <OutlineBtn title='Cancel' onAction={onClose} />

            <CommonButton
              onAction={onUserDeleted}
              kind={"main"}
              title={"OK"}
            >
              {loading ? <CircularProgress style={{ color: 'white' }} size={24} /> : 'OK'}
            </CommonButton>
          </Box>
        </Box>
      }
      open={visible}
      handleClose={onClose}
    />
  )
}

export default DeleteUserModal
