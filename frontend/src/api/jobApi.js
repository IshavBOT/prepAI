import api from './axios';

/** Analyze a job description against the user's latest resume */
export async function analyzeJob(jdText) {
  const { data } = await api.post('/api/job/analyze', { jdText });
  return data;
}
