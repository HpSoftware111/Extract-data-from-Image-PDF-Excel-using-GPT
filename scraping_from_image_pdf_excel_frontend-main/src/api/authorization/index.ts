import axiosInstance from '../../axios/axiosInstance';
import { decodeJWT } from '../../utils/decodeJWT';
import { getToken, getUser } from '../../utils/helper';
import {
  TLoginParams,
  TLoginResponse,
  TConfirmResetPassword,
  TResendEmailConfirmation,
  TRegisterParams,
  TResetPassword,
} from './types';

const AuthorizationAPI = {
  login: async (body: TLoginParams) => {
    const { data } = await axiosInstance.post(`api/login`, body);
    return data as TLoginResponse;
  },

  register: async (body: TRegisterParams) => {
    const { data } = await axiosInstance.post(`api/auth/local/register`, body);
    return data;
  },

  logout: async () => {
    await axiosInstance.post(`api/auth/logout`);
  },

  emailConfirmation: async (confirmation: string) => {
    await axiosInstance.get(`/api/auth/email-confirmation`, {
      params: {
        confirmation,
      },
    });
  },

  resendEmailConfirmation: async (
    body: TResendEmailConfirmation,
  ) => {
    await axiosInstance.post(`api/auth/send-email-confirmation`, body);
  },

  forgotPassword: async (body: TResetPassword) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.post(`api/forgot-password`, body, {
      headers: headers
    });
    return data;
  },

  confirmResetPassword: async (body: TConfirmResetPassword) => {
    await axiosInstance.post(`api/auth/reset-password`, body);
  },

  me: async () => {
    try {
      // Get user from localStorage instead of Supabase
      const user = getUser();
      
      if (!user) {
        throw new Error('User not found in localStorage');
      }

      // Format the response to match your existing structure
      return {
        user_data: user,
        status: 'success',
      }
    } catch (error) {
      console.error('Error fetching user data:', error)
      throw error
    }
  },

  editMe: async (body: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.post(`api/user/me/edit`, body, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  upateUser: async (id: any, body: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.put(`api/users/${id}`, body, {
      headers: headers
    });
    return data;
  },

  resetPassword: async (body: any, token: string) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.post(`api/reset-password/${token}`, body, {
      headers: headers
    });
    return data;
  },
  saveInfos: async (id: any, body: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.put(`api/users/${id}`, body, {
      headers: headers
    });
    return data;
  },

};

export default AuthorizationAPI;
