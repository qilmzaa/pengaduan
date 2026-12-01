import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { pesanError } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('suara_token'));
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let hidup = true;
    const simpanan = localStorage.getItem('suara_token');
    if (!simpanan) {
      setMemuat(false);
      return () => {};
    }

    api
      .get('/auth/me')
      .then((res) => {
        if (hidup) setUser(res.data.data.user);
      })
      .catch(() => {
        if (hidup) {
          localStorage.removeItem('suara_token');
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (hidup) setMemuat(false);
      });

    return () => {
      hidup = false;
    };
  }, []);

  const simpanSesi = useCallback((data) => {
    localStorage.setItem('suara_token', data.token);
    setToken(data.token);
    setUser(data.user);
  }, []);

  const login = useCallback(
    async (username, password) => {
      try {
        const res = await api.post('/auth/login', { username, password });
        simpanSesi(res.data.data);
        return { ok: true, user: res.data.data.user, message: res.data.message };
      } catch (err) {
        return { ok: false, message: pesanError(err, 'Gagal masuk. Periksa username dan password Anda.') };
      }
    },
    [simpanSesi]
  );

  const register = useCallback(
    async (payload) => {
      try {
        const res = await api.post('/auth/register', payload);
        simpanSesi(res.data.data);
        return { ok: true, user: res.data.data.user, message: res.data.message };
      } catch (err) {
        return { ok: false, message: pesanError(err, 'Registrasi gagal. Silakan coba lagi.') };
      }
    },
    [simpanSesi]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('suara_token');
    setToken(null);
    setUser(null);
  }, []);

  const nilai = useMemo(
    () => ({ user, token, memuat, login, register, logout, terautentikasi: Boolean(user) }),
    [user, token, memuat, login, register, logout]
  );

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
