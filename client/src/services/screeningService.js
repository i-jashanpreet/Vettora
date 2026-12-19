import api from './api.js';

export async function startJobScreening(jobId, candidateIds = undefined) {
  const payload = candidateIds ? { candidateIds } : {};
  const { data } = await api.post(`/screening/${jobId}/start`, payload, {
    timeout: 180000,
  });
  return data.data;
}

export async function fetchScreeningResults(jobId, params = {}) {
  const { data } = await api.get(`/screening/${jobId}/results`, { params });
  return data.data;
}

export async function fetchCandidateScreeningDetails(candidateId) {
  const { data } = await api.get(`/screening/candidate/${candidateId}`);
  return data.data;
}

export async function recalculateJobScreening(jobId) {
  const { data } = await api.post(
    `/screening/${jobId}/recalculate`,
    {},
    { timeout: 180000 }
  );
  return data.data;
}
