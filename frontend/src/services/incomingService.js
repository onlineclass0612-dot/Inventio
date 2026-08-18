import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const incomingService = {
  async getIncomingGoods(params = {}) {
    const response = await api.get(ENDPOINTS.INCOMING_GOODS, { params });
    return response.data;
  },

  async getIncomingGood(id) {
    const response = await api.get(`${ENDPOINTS.INCOMING_GOODS}/${id}`);
    return response.data;
  },

  async receiveStock(data) {
    const response = await api.post(ENDPOINTS.INCOMING_GOODS, data);
    return response.data;
  },

  async deleteIncomingGood(id) {
    const response = await api.delete(`${ENDPOINTS.INCOMING_GOODS}/${id}`);
    return response.data;
  },

  async voidIncomingGood(id, voidReason) {
    const response = await api.post(`${ENDPOINTS.INCOMING_GOODS}/${id}/void`, {
      void_reason: voidReason,
    });
    return response.data;
  },
};
