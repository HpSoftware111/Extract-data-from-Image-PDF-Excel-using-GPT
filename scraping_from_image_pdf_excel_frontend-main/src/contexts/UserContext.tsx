import React, { createContext, useState } from 'react';
import { toast } from 'react-toastify';
import UserAPI from '../api/user';
import { STATUSCODEMESSAGES } from '../utils/helpers/statusCodeMessageHelper';

interface UserContextType {
  users: any[];
  userContextLoading: boolean;
  setUsers: (val: any[]) => void;
  addUser: (newUser: any) => void;
  updateUser: (selectedUserId: any, updatedUser: any) => void;
  deleteUser: (selectedUserId: any) => void;
  resetUserContext: () => void;
  fetchUsers: () => void;
  userLoading: boolean;
  selectedUser: any;
  modalType: string;
  openModal: boolean;
  setSelectedUser: (val: any) => void;
  setModalType: (val: string) => void;
  setOpenModal: (val: boolean) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [userContextLoading, setUserContextLoading] = useState<boolean>(false);
  const [userLoading, setUserLoading] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [modalType, setModalType] = useState<string>('');
  const [openModal, setOpenModal] = useState<boolean>(false);

  const fetchUsers = async () => {
    try {
      setUserLoading(true);
      const res = await UserAPI.getAllUsers();
      setUsers(res.users);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setUserLoading(false);
    }
  }

  const addUser = async (newUser: any) => {
    await UserAPI.addUser(newUser)
      .then(res => {
        const createdNewUser = res;
        const temp = [...users];
        temp.push(createdNewUser);
        setUsers([...temp]);
        toast.success("User created successfully")
      })
      .catch(err => {
        const statusCode: any = err.response?.status;
        const errorMessage = err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later.";
        toast.error(errorMessage);
      })
  };

  const updateUser = async (selectedUserId: any, updatedUser: any) => {
    if (selectedUserId === null) {
      toast.error("User not found");
      return;
    }
    await UserAPI.updateUser(selectedUserId, updatedUser)
      .then(res => {
        console.log("Update User Response: ", res);
        const updatedUser = res;
        const temp = [...users];
        const updatedUsers = temp.map((oldUser: any) => {
          return oldUser.id === updatedUser.id ? oldUser = updatedUser : oldUser
        })
        setUsers([...updatedUsers]);
        setSelectedUser(null);
        toast.success("User updated successfully");
      })
      .catch(err => {
        const statusCode: any = err.response?.status;
        const errorMessage = err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later.";
        toast.error(errorMessage);
      })
  };

  const deleteUser = async (selectedUserId: any) => {
    if (selectedUserId === null) {
      toast.error("User not found");
      return;
    }
    await UserAPI.deleteUser(selectedUserId)
      .then(res => {
        console.log("Delete User Response: ", res);
        toast.success("User deleted successfully");
        setSelectedUser(null);
      })
      .catch(err => {
        const statusCode: any = err.response?.status;
        const errorMessage = err.response?.data?.message || STATUSCODEMESSAGES[statusCode] || "Something went wrong. Please try again later.";
        toast.error(errorMessage);
      })
  };

  const resetUserContext = () => {
    setUsers([]);
    setUserContextLoading(false);
  };

  return (
    <UserContext.Provider
      value={{
        userContextLoading,
        userLoading,
        users,
        setUsers,
        addUser,
        updateUser,
        deleteUser,
        resetUserContext,
        fetchUsers,
        selectedUser,
        modalType,
        openModal,
        setSelectedUser,
        setModalType,
        setOpenModal
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;
