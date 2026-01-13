import axios from 'axios';

import { toast } from '../components/NotiStackProvider';
import { HOST_API } from '../config';

const httpConfig = {
  baseURL: HOST_API.BASE_URL,
};

const httpInstance = axios.create(httpConfig);

httpInstance.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.code === 'ERR_NETWORK') {
      toast.error('Network unavailable');
    }
    return Promise.reject(error.response.data);
  },
);

const setAuthorization = (idToken: string | null) => {
  if (idToken)
    httpInstance.defaults.headers.common.Authorization = `Bearer ${idToken}`;
  else delete httpInstance.defaults.headers.common.Authorization;
};

const http = {
  request: httpInstance.request,
  get: httpInstance.get,
  post: httpInstance.post,
  put: httpInstance.put,
  delete: httpInstance.delete,
  setAuthorization,
};

export default http;
