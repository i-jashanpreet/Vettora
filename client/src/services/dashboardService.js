import api from './api.js';

export async function fetchDashboardStats() {
  const { data } = await api.get('/dashboard/stats');
  return data.data;
}

export async function fetchDashboardActivity(limit = 8) {
  const { data } = await api.get('/dashboard/activity', { params: { limit } });
  return data.data.activities;
}
