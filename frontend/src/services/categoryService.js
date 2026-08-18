import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const categoryService = {
  async getCategories(params = {}) {
    const response = await api.get(ENDPOINTS.CATEGORIES, { params });
    return response.data;
  },

  async getAllCategories() {
    const response = await api.get(ENDPOINTS.CATEGORIES, { params: { all: true } });
    return response.data;
  },

  async getCategory(id) {
    const response = await api.get(`${ENDPOINTS.CATEGORIES}/${id}`);
    return response.data;
  },

  async createCategory(data) {
    const response = await api.post(ENDPOINTS.CATEGORIES, data);
    return response.data;
  },

  async updateCategory(id, data) {
    const response = await api.put(`${ENDPOINTS.CATEGORIES}/${id}`, data);
    return response.data;
  },

  async deleteCategory(id) {
    const response = await api.delete(`${ENDPOINTS.CATEGORIES}/${id}`);
    return response.data;
  },
};
