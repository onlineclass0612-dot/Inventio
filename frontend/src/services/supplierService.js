import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const supplierService = {
  async getSuppliers(params = {}) {
    const response = await api.get(ENDPOINTS.SUPPLIERS, { params });
    return response.data;
  },

  async getAllSuppliers() {
    const response = await api.get(ENDPOINTS.SUPPLIERS, { params: { all: true } });
    return response.data;
  },

  async getSupplier(id) {
    const response = await api.get(`${ENDPOINTS.SUPPLIERS}/${id}`);
    return response.data;
  },

  async createSupplier(data) {
    const response = await api.post(ENDPOINTS.SUPPLIERS, data);
    return response.data;
  },

  async updateSupplier(id, data) {
    const response = await api.put(`${ENDPOINTS.SUPPLIERS}/${id}`, data);
    return response.data;
  },

  async deleteSupplier(id) {
    const response = await api.delete(`${ENDPOINTS.SUPPLIERS}/${id}`);
    return response.data;
  },
};
