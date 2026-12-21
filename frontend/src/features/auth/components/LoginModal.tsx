import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

interface Props { onClose: () => void; }

export const LoginModal: React.FC<Props> = ({ onClose }) => {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      mode === 'login' ? await signIn(email, password) : await signUp(email, password);
      onClose();
    } catch {
      setError('Authentication failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
        <h3 className="text-lg font-bold mb-4">{mode === 'login' ? 'Sign In' : 'Register'}</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="Email" required className="w-full border rounded-lg px-3 py-2 text-sm" />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)}
            placeholder="Password" required className="w-full border rounded-lg px-3 py-2 text-sm" />
          {error && <p className="text-red-600 text-xs">{error}</p>}
          <button type="submit" className="w-full bg-sky-600 text-white font-semibold py-2 rounded-lg">
            {mode === 'login' ? 'Sign In' : 'Register'}
          </button>
        </form>
        <p className="text-xs text-center mt-3 text-slate-500">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-sky-600 font-semibold">
            {mode === 'login' ? 'Register' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  );
};
