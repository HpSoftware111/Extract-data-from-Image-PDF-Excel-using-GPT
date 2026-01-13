import axiosInstance from "../../axios/axiosInstance";
import { API } from "../../utils/constant";
import { getToken } from "../../utils/helper";

const IconStoreAPI = {
  
  getAllIcons: async () => {
    const headers = { "Content-Type": "application/json" }
    const { data } = await axiosInstance.get(`${API}/api/icon-store/`, {
      headers: headers
    });
    return data;
  },

  
  getIcon: async (id: any) => {
    const headers = { "Content-Type": "application/json" }
    const { data } = await axiosInstance.get(`${API}/api/icon-store/${btoa(id)}`, {
      headers: headers
    });
    return data;
  },

  
  addIcon: async (body: any) => {
    const headers = { "Content-Type": "application/json" }
    const { data } = await axiosInstance.post(`${API}/api/icon-store/create`, body, {
      headers: headers
    });
    return data;
  },

  
  updateIcon: async (body: any, id: any) => {
    const headers = { "Content-Type": "application/json" }
    const { data } = await axiosInstance.put(`${API}/api/icon-store/${btoa(id)}`, body, {
      headers: headers
    });
    return data;
  },

  
  deleteIcon: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.delete(`${API}/api/icon-store/${btoa(id)}`, {
      headers: headers
    });
    return data;
  },
};

export default IconStoreAPI;
