import api from './api.js';

export async function fetchJobs(params = {}) {
  const { data } = await api.get('/jobs', { params });
  return data.data;
}

export async function fetchJobById(id) {
  const { data } = await api.get(`/jobs/${id}`);
  return data.data.job;
}

export async function createJob(payload) {
  const { data } = await api.post('/jobs', payload);
  return data.data.job;
}

export async function updateJob(id, payload) {
  const { data } = await api.put(`/jobs/${id}`, payload);
  return data.data.job;
}

export async function deleteJob(id) {
  const { data } = await api.delete(`/jobs/${id}`);
  return data;
}
