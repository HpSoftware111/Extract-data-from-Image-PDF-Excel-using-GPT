import axios from "axios";
import { API } from "../utils/constant";
import { getToken } from "../utils/helper";

const baseURL = API;
const axiosInstance = axios.create({
  baseURL: `${baseURL}` || 'http://localhost:8000',
  timeout: 300000, // 5 minutes for long-running operations
  withCredentials: true,
  headers: {
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache'
  }
});

// Attach JWT token to all requests from localStorage
axiosInstance.interceptors.request.use(
  async (config: any) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    if (response.config.url?.includes('/progress/')) {
      response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      // Note: Token refresh logic removed - Supabase is no longer used
      // For production, implement proper token refresh mechanism
      console.warn('Unauthorized request - authentication required');
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
