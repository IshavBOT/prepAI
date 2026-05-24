import api from './axios';

/** Start a new mock interview session */
export async function startInterview(type = 'MIXED') {
  const { data } = await api.post('/api/interview/start', { type });
  return data;
}

/** Submit an answer for evaluation */
export async function submitAnswer(interviewId, { questionId, answer }) {
  const { data } = await api.post(`/api/interview/${interviewId}/answer`, {
    questionId,
    answer,
  });
  return data;
}
