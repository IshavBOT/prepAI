import api from './axios';

/** Register a new user — returns user + JWT token */
export async function registerUser({ name, email, password }) {
  const { data } = await api.post('/api/auth/register', { name, email, password });
  return data;
}

/** Login — returns user + JWT token */
export async function loginUser({ email, password }) {
  const { data } = await api.post('/api/auth/login', { email, password });
  return data;
}
