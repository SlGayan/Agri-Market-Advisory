import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../services';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  const loadMe = useCallback(async () => {
    try {
      const res = await authApi.me();
      setUser(res.data);
    } catch {
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (localStorage.getItem('token')) loadMe();
    const onLogout = () => setUser(null);
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, [loadMe]);

  const finish = (res) => {
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const value = {
    user,
    loading,
    login: async (email, password) => finish(await authApi.login({ email, password })),
    register: async (form) => finish(await authApi.register(form)),
    logout: () => { localStorage.removeItem('token'); setUser(null); },
    refresh: loadMe,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
