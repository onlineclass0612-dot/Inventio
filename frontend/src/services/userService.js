import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const userService = {
  async getUsers(params = {}) {
    const response = await api.get(ENDPOINTS.USERS, { params });
    return response.data;
  },

  async getUser(id) {
    const response = await api.get(`${ENDPOINTS.USERS}/${id}`);
    return response.data;
  },

  async createUser(data) {
    const response = await api.post(ENDPOINTS.USERS, data);
    return response.data;
  },

  async updateUser(id, data) {
    const response = await api.put(`${ENDPOINTS.USERS}/${id}`, data);
    return response.data;
  },

  async deleteUser(id) {
    const response = await api.delete(`${ENDPOINTS.USERS}/${id}`);
    return response.data;
  },
};
