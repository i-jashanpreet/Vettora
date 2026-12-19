import api from './api.js';

export async function createJobPosting(payload) {
  const { data } = await api.post('/job-postings', payload);
  return data.data.posting;
}

export async function fetchJobPostings() {
  const { data } = await api.get('/job-postings');
  return data.data.postings;
}

export async function fetchJobPostingById(id) {
  const { data } = await api.get(`/job-postings/${id}`);
  return data.data.posting;
}

export async function updateJobPosting(id, payload) {
  const { data } = await api.put(`/job-postings/${id}`, payload);
  return data.data.posting;
}

export async function deleteJobPosting(id) {
  const { data } = await api.delete(`/job-postings/${id}`);
  return data;
}
