import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const outgoingService = {
  async getOutgoingGoods(params = {}) {
    const response = await api.get(ENDPOINTS.OUTGOING_GOODS, { params });
    return response.data;
  },

  async getOutgoingGood(id) {
    const response = await api.get(`${ENDPOINTS.OUTGOING_GOODS}/${id}`);
    return response.data;
  },

  async dispatchStock(data) {
    const response = await api.post(ENDPOINTS.OUTGOING_GOODS, data);
    return response.data;
  },

  async deleteOutgoingGood(id) {
    const response = await api.delete(`${ENDPOINTS.OUTGOING_GOODS}/${id}`);
    return response.data;
  },

  async voidOutgoingGood(id, voidReason) {
    const response = await api.post(`${ENDPOINTS.OUTGOING_GOODS}/${id}/void`, {
      void_reason: voidReason,
    });
    return response.data;
  },
};
