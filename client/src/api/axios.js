import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('suara_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      localStorage.removeItem('suara_token');
      if (
        window.location.pathname.startsWith('/admin') ||
        window.location.pathname.startsWith('/petugas') ||
        window.location.pathname.startsWith('/siswa')
      ) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

/** Ambil pesan error yang jelas dari server, atau pesan umum. */
export function pesanError(err, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  return err?.response?.data?.message || err?.message || fallback;
}

export default api;
