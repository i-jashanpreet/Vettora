import api from './api.js';

export async function generateInterviewQuestions(candidateId) {
  const { data } = await api.post(
    '/ai/generate-interview-questions',
    { candidateId },
    { timeout: 60000 }
  );
  return data.data;
}

export async function generateJobDescription(payload) {
  const { data } = await api.post('/ai/generate-job-description', payload, {
    timeout: 60000,
  });
  return data.data.posting;
}

export async function regenerateJobSection(payload) {
  const { data } = await api.post('/ai/regenerate-job-section', payload, {
    timeout: 60000,
  });
  return data.data;
}

export async function recommendPlatforms(payload) {
  const { data } = await api.post('/ai/recommend-platforms', payload, {
    timeout: 60000,
  });
  return data.data;
}
