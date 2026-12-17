import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [status, setStatus] = useState(undefined); // { initialized, company } ; undefined = loading

  const loadStatus = useCallback(() =>
    api.get('/company/status').then((r) => setStatus(r.data)).catch(() => setStatus({ initialized: true, company: null })), []);
  useEffect(() => { loadStatus(); }, [loadStatus]);

  const setSession = ({ token, user: u }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
  };
  const login = async (email, password) => { const { data } = await api.post('/auth/login', { email, password }); setSession(data); };
  const updateUser = (patch) => setUser((u) => {
    const n = { ...u, ...patch };
    localStorage.setItem('user', JSON.stringify(n));
    return n;
  });
  const logout = () => { localStorage.clear(); setUser(null); };

  return <Ctx.Provider value={{ user, status, loadStatus, setSession, login, logout, updateUser }}>{children}</Ctx.Provider>;
}
