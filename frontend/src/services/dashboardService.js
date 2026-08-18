import api from '../api/axios';
import { ENDPOINTS } from '../api/endpoints';

export const dashboardService = {
  async getStats() {
    const response = await api.get(ENDPOINTS.DASHBOARD_STATS);
    return response.data;
  },

  async getCharts() {
    const response = await api.get(ENDPOINTS.DASHBOARD_CHARTS);
    return response.data;
  },

  async getRecentActivity(limit = 10) {
    const response = await api.get(`${ENDPOINTS.DASHBOARD_ACTIVITY}?limit=${limit}`);
    return response.data;
  },
};
