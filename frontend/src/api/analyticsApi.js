import api from './axios';

/** Fetch performance analytics overview */
export async function getAnalyticsOverview() {
  const { data } = await api.get('/api/analytics/overview');
  return data;
}
