import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import http from '../api/http';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('devflow_token');
    if (!token) { setLoading(false); return; }
    http.get('/auth/me').then(({ data }) => setUser(data.user)).catch(() => localStorage.removeItem('devflow_token')).finally(() => setLoading(false));
  }, []);
  const value = useMemo(() => ({
    user, loading,
    async login(payload) { const { data } = await http.post('/auth/login', payload); localStorage.setItem('devflow_token', data.token); setUser(data.user); return data.user; },
    async register(payload) { const { data } = await http.post('/auth/register', payload); localStorage.setItem('devflow_token', data.token); setUser(data.user); return data.user; },
    logout() { localStorage.removeItem('devflow_token'); setUser(null); }
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
