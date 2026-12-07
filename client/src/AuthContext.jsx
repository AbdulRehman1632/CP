import { createContext, useContext, useEffect, useState } from 'react';
import { api, closeSocket } from './api';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!sessionStorage.getItem('tm_token'));

  useEffect(() => {
    if (!sessionStorage.getItem('tm_token')) return;
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => sessionStorage.removeItem('tm_token')).finally(() => setLoading(false));
  }, []);

  const accept = ({ token, user }) => { closeSocket(); sessionStorage.setItem('tm_token', token); setUser(user); return user; };
  const login = async (email, password) => accept((await api.post('/auth/login', { email, password })).data);
  const changePassword = async (currentPassword, newPassword) => accept((await api.post('/auth/change-password', { currentPassword, newPassword })).data);
  const logout = () => { sessionStorage.removeItem('tm_token'); closeSocket(); setUser(null); };

  return <Ctx.Provider value={{ user, loading, login, logout, changePassword }}>{children}</Ctx.Provider>;
}
