import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const transactionService = {
  async getTransactions(params = {}) {
    const response = await api.get(ENDPOINTS.TRANSACTIONS, { params });
    return response.data;
  },

  async getTransaction(id) {
    const response = await api.get(`${ENDPOINTS.TRANSACTIONS}/${id}`);
    return response.data;
  },

  async exportCsv(params = {}) {
    const response = await api.get(ENDPOINTS.TRANSACTIONS_EXPORT_CSV, {
      params,
      responseType: 'blob',
    });
    
    // Trigger browser download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `inventio_transactions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};
