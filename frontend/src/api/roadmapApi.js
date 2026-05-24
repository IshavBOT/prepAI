import api from './axios';

/** Generate a 4-week personalized roadmap */
export async function generateRoadmap() {
  const { data } = await api.post('/api/roadmap/generate');
  return data;
}

/** Fetch the latest generated roadmap */
export async function getLatestRoadmap() {
  const { data } = await api.get('/api/roadmap/latest');
  return data;
}
