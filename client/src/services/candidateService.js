import api from './api.js';

export async function fetchCandidates(params = {}) {
  const { data } = await api.get('/candidates', { params });
  return data.data;
}

export async function fetchCandidatesByJob(jobId) {
  const { data } = await api.get(`/candidates/job/${jobId}`);
  return data.data;
}

export async function fetchCandidateProfile(id) {
  const { data } = await api.get(`/candidates/${id}`);
  return data.data;
}

export async function updateCandidateStatus(id, recruiterStatus) {
  const { data } = await api.patch(`/candidates/${id}/status`, {
    recruiterStatus,
  });
  return data.data.candidate;
}

export async function compareCandidates(jobId, candidateIds) {
  const { data } = await api.post('/candidates/compare', {
    jobId,
    candidateIds,
  });
  return data.data;
}

export async function openOrDownloadCandidateResume(
  id,
  fileName = 'resume.pdf',
  download = false
) {
  const response = await api.get(`/candidates/${id}/resume`, {
    params: { download: download ? 'true' : 'false' },
    responseType: 'blob',
  });

  const blobUrl = URL.createObjectURL(response.data);
  if (download) {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } else {
    window.open(blobUrl, '_blank', 'noopener,noreferrer');
  }
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
}
