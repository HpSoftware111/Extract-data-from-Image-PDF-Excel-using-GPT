import Page from '../../components/Page';
import useResponsive from '../../hooks/useResponsive';
import { Container } from '@mui/material';
import UserListTable from '../../sections/dashboard/users/UserListTable';
import { useUser } from '../../hooks/useUser';
import DeleteUserModal from '../../sections/dashboard/users/components/DeleteUserModal';
import CreateUserModal from '../../sections/dashboard/users/components/CreateUserModal';
import UpdateUserModal from '../../sections/dashboard/users/components/UpdateUserModal';

const Users = () => {
  const isMobile = useResponsive('down', 'sm');
  const { openModal, setOpenModal, selectedUser, modalType, userLoading, deleteUser, setUsers, users, updateUser } = useUser();

  const onUserDeleted = () => {
    try {
      deleteUser(selectedUser.id);
    } catch (error) {
      console.error(error);
    } finally {
      setUsers(users.filter((user: any) => user.id !== selectedUser.id));
      setOpenModal(false);
    }
  }

  const onUserUpdated = async (updatedUser: any) => {
    try {
      await updateUser(selectedUser.id, updatedUser);
    } catch (error) {
      console.error(error);
    } finally {
      setOpenModal(false);
    }
  }

  return (
    <Page title='Users'>
      <Container
        data-aos={!isMobile ? 'fade-left' : 'fade-up'}
        className='!max-w-full !px-4 !h-full py-4 overflow-auto'
      >
        <UserListTable />
        {openModal && modalType === 'delete' && (
          <DeleteUserModal
            visible={openModal}
            loading={userLoading}
            onClose={() => setOpenModal(false)}
            onUserDeleted={onUserDeleted}
          />
        )}
        {openModal && modalType === 'create' && (
          <CreateUserModal
            visible={openModal}
            onClose={() => setOpenModal(false)}
          />
        )}
        {openModal && modalType === 'edit' && (
          <UpdateUserModal
            visible={openModal}
            onClose={() => setOpenModal(false)}
            user={selectedUser}
            onUserUpdated={onUserUpdated}
          />
        )}
      </Container>
    </Page>
  );
}

export default Users;