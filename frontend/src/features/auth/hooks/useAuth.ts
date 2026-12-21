import { useState } from 'react';
import { login, register } from '../api/authApi';

export function useAuth() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('ct_token'));

  const signIn = async (email: string, password: string) => {
    const { token: t } = await login(email, password);
    localStorage.setItem('ct_token', t);
    setToken(t);
  };

  const signUp = async (email: string, password: string) => {
    const { token: t } = await register(email, password);
    localStorage.setItem('ct_token', t);
    setToken(t);
  };

  const signOut = () => {
    localStorage.removeItem('ct_token');
    setToken(null);
  };

  return { token, signIn, signUp, signOut, isAuthenticated: !!token };
}
