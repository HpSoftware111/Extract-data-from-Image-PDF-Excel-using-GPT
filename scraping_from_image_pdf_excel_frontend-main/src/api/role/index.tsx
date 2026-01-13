import axiosInstance from "../../axios/axiosInstance";
import { API } from "../../utils/constant";
import { decodeJWT } from "../../utils/decodeJWT";
import { getToken } from "../../utils/helper";

const RoleAPI = {
  getAllRoles: async () => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/role`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  getRole: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/roles/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getEstimateValue: async (email: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/roles/${email}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  addRole: async (body: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.post(`${API}/api/role/create`, body, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  sendMail: async (body: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.post(`${API}/api/send_mail`, body, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  sendPersonEmail: async (body: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.post(`${API}/api/person-emails`, body, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  addFreeRole: async (body: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.post(`${API}/api/role/free_role`, body, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getFilterRevenueData: async (body: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.post(`${API}/api/market-role/filter_revenue`, body, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getFilterTopTenOwnerData: async (body: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.post(`${API}/api/market-role/filter_topten_owner`, body, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  updateRole: async (body: any, id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.put(`${API}/api/roles/${id}`, body, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  deleteRole: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.delete(`${API}/api/roles/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  getRDAOrole: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/car-role/car-rdao/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  getCompetitors: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/car-role/competitors/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  getExtraInfos: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/car-role/get_extra/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getRDAMarketrole: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/market-role/market-rda/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  getTopOwners: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/market-role/top-hosts/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  getHostDetails: async (role_id: any, host_id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/market-role/top-hosts-owner/${role_id}/${host_id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },

  getTopBottomTen: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/market-role/top-bottom-ten/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getCarData: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/market-role/car-data/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getAllSelectionData: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/market-role/makeModelYear-data/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getMakeModelYearList: async (body: any) => {
    const { data } = await axiosInstance.post(`${API}/api/role/get_make_model_list`, body)
    return decodeJWT(data.token);
  },
  getTomBottomTrend: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/market-role/topBottom-trendData/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getExpectedRevenueLastTwelve: async (id: any) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/market-role/trend/${id}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
};

export default RoleAPI;
