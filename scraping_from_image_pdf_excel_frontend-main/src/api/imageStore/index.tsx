import axiosInstance from "../../axios/axiosInstance";
import { API } from "../../utils/constant";
import { getToken } from "../../utils/helper";

const ImageStoreAPI = {
  
  getAllImages: async () => {
    const headers = { "Content-Type": "application/json" }
    const { data } = await axiosInstance.get(`${API}/api/image-store/`, {
      headers: headers
    });
    return data;
  },

  
  getImage: async (id: any) => {
    const headers = { "Content-Type": "application/json" }
    const { data } = await axiosInstance.get(`${API}/api/image-store/${btoa(id)}`, {
      headers: headers
    });
    return data;
  },

  
  addImage: async (body: any) => {
    const headers = { "Content-Type": "application/json" }
    const { data } = await axiosInstance.post(`${API}/api/image-store/create`, body, {
      headers: headers
    });
    return data;
  },

  
  updateImage: async (body: any, id: any) => {
    const headers = { "Content-Type": "application/json" }
    const { data } = await axiosInstance.put(`${API}/api/image-store/${btoa(id)}`, body, {
      headers: headers
    });
    return data;
  },

  
  deleteImage: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.delete(`${API}/api/image-store/${btoa(id)}`, {
      headers: headers
    });
    return data;
  },
};

export default ImageStoreAPI;
