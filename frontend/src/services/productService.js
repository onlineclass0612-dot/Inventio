import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const productService = {
  async getProducts(params = {}) {
    const response = await api.get(ENDPOINTS.PRODUCTS, { params });
    return response.data;
  },

  async getLowStockProducts() {
    const response = await api.get(ENDPOINTS.PRODUCTS_LOW_STOCK);
    return response.data;
  },

  async getProduct(id) {
    const response = await api.get(`${ENDPOINTS.PRODUCTS}/${id}`);
    return response.data;
  },

  async createProduct(data) {
    const isFormData = data instanceof FormData;
    const response = await api.post(ENDPOINTS.PRODUCTS, data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return response.data;
  },

  async updateProduct(id, data) {
    const isFormData = data instanceof FormData;
    if (isFormData) {
      data.append('_method', 'PUT');
      const response = await api.post(`${ENDPOINTS.PRODUCTS}/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } else {
      const response = await api.put(`${ENDPOINTS.PRODUCTS}/${id}`, data);
      return response.data;
    }
  },

  async deleteProduct(id) {
    const response = await api.delete(`${ENDPOINTS.PRODUCTS}/${id}`);
    return response.data;
  },

  async bulkDeleteProducts(ids) {
    const response = await api.post(ENDPOINTS.PRODUCTS_BULK_DELETE, { ids });
    return response.data;
  },
};
