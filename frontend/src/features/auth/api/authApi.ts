import { apiClient } from '../../../shared/api/client';

export async function login(email: string, password: string) {
  const { data } = await apiClient.post('/auth/login', { email, password });
  return data as { token: string };
}

export async function register(email: string, password: string) {
  const { data } = await apiClient.post('/auth/register', { email, password });
  return data as { token: string };
}
