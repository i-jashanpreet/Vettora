import api from './api.js';

export async function uploadResumes(jobId, files, onUploadProgress) {
  const formData = new FormData();
  formData.append('jobId', jobId);
  files.forEach((file) => {
    formData.append('resumes', file);
  });

  const { data } = await api.post('/resumes/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 120000,
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress && progressEvent.total) {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onUploadProgress(percent);
      }
    },
  });

  return data.data;
}

export async function fetchResumesByJob(jobId) {
  const { data } = await api.get(`/resumes/job/${jobId}`);
  return data.data;
}

export async function fetchResumeById(id) {
  const { data } = await api.get(`/resumes/${id}`);
  return data.data.candidate;
}

export async function deleteResume(id) {
  const { data } = await api.delete(`/resumes/${id}`);
  return data.data;
}
