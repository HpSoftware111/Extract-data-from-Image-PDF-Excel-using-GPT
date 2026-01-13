import axiosInstance from "../../axios/axiosInstance";
import { Id, TimeFrame } from "../../types";
import { API } from "../../utils/constant";
import { decodeJWT } from "../../utils/decodeJWT";
import { getToken } from "../../utils/helper";
import { getMyTimezone } from "../../utils/helpers/formatHelper";

const DashboardAPI = {
  getMoodAnalysis: async (hotelId: number | string) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/dashboard/${hotelId}/mood_analysis`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getMoodTrend: async (hotelId: number | string, startDate: string, endDate: string, hotels: number[], timeFrame: TimeFrame) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/dashboard/${hotelId}/mood-trend?timeFrame=${timeFrame}&startDate=${startDate}&endDate=${endDate}${hotels ? `&hotels=${hotels.join(',')}&timezone=${getMyTimezone()}` : ''}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getDetailedFeedbackForGuest: async (hotelId: Id, guestId: Id, date: string) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/dashboard/${hotelId}/${guestId}/feedback?date=${date}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getByTopicTrend: async (hotelId: number | string, timeFrame = 'week' as TimeFrame) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/dashboard/${hotelId}/by-topics?timeFrame=${timeFrame}`, {
      headers: headers
    });
    return data;
  },
  getReviewSummaries: async (hotelId: number | string, timeFrame: TimeFrame) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/dashboard/${hotelId}/ai-summary?timeFrame=${timeFrame}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
  getGuestReviewSummaries: async (hotelId: Id, guestId: Id, date: string) => {
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` }
    const { data } = await axiosInstance.get(`${API}/api/dashboard/${hotelId}/${guestId}/guest-ai-summary?date=${date}`, {
      headers: headers
    });
    return decodeJWT(data.token);
  },
};

export default DashboardAPI;
