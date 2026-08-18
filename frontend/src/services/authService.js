import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const authService = {
  async login(credentials) {
    const response = await api.post(ENDPOINTS.LOGIN, credentials);
    return response.data;
  },

  async logout() {
    const response = await api.post(ENDPOINTS.LOGOUT);
    return response.data;
  },

  async getMe() {
    const response = await api.get(ENDPOINTS.ME);
    return response.data;
  },

  async updateProfile(data) {
    const response = await api.put(ENDPOINTS.UPDATE_PROFILE, data);
    return response.data;
  },
};
