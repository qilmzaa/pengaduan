import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from './context/AuthContext.jsx';
import { Spinner } from './components/ui/primitives.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';

import SiswaDashboard from './pages/siswa/Dashboard.jsx';
import SiswaBuat from './pages/siswa/BuatPengaduan.jsx';
import SiswaRiwayat from './pages/siswa/Riwayat.jsx';
import SiswaDetail from './pages/siswa/DetailPengaduan.jsx';

import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminPengaduan from './pages/admin/Pengaduan.jsx';
import AdminDetail from './pages/admin/DetailPengaduan.jsx';
import AdminKategori from './pages/admin/Kategori.jsx';
import AdminPengguna from './pages/admin/Pengguna.jsx';
import PetugasDashboard from './pages/petugas/Dashboard.jsx';
import PetugasDetail from './pages/petugas/DetailPengaduan.jsx';

import SiswaLayout from './components/layout/SiswaLayout.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import PetugasLayout from './components/layout/PetugasLayout.jsx';

function tujuanDashboard(role) {
  if (role === 'admin') return '/admin';
  if (role === 'petugas') return '/petugas';
  return '/siswa';
}

function HalamanMemuat() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface">
      <div className="flex flex-col items-center gap-4">
        <Spinner size={34} className="text-accent" />
        <p className="text-sm font-medium text-navy/60">Menyiapkan sesi Anda...</p>
      </div>
    </div>
  );
}

function Pelindung({ role, children }) {
  const { user, memuat } = useAuth();
  const lokasi = useLocation();

  if (memuat) return <HalamanMemuat />;
  if (!user) return <Navigate to="/login" replace state={{ dari: lokasi.pathname }} />;
  if (role && user.role !== role) {
    return <Navigate to={tujuanDashboard(user.role)} replace />;
  }
  return children;
}

function ArahkanBilaLogin({ children }) {
  const { user, memuat } = useAuth();
  if (memuat) return <HalamanMemuat />;
  if (user) return <Navigate to={tujuanDashboard(user.role)} replace />;
  return children;
}

export default function App() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/login"
        element={
          <ArahkanBilaLogin>
            <Login />
          </ArahkanBilaLogin>
        }
      />
      <Route
        path="/register"
        element={
          <ArahkanBilaLogin>
            <Register />
          </ArahkanBilaLogin>
        }
      />

      <Route
        path="/siswa"
        element={
          <Pelindung role="siswa">
            <SiswaLayout />
          </Pelindung>
        }
      >
        <Route index element={<SiswaDashboard />} />
        <Route path="buat" element={<SiswaBuat />} />
        <Route path="riwayat" element={<SiswaRiwayat />} />
        <Route path="pengaduan/:id" element={<SiswaDetail />} />
      </Route>

      <Route
        path="/admin"
        element={
          <Pelindung role="admin">
            <AdminLayout />
          </Pelindung>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="pengaduan" element={<AdminPengaduan />} />
        <Route path="pengaduan/:id" element={<AdminDetail />} />
        <Route path="kategori" element={<AdminKategori />} />
        <Route path="pengguna" element={<AdminPengguna />} />
      </Route>

      <Route
        path="/petugas"
        element={
          <Pelindung role="petugas">
            <PetugasLayout />
          </Pelindung>
        }
      >
        <Route index element={<PetugasDashboard />} />
        <Route path="pengaduan/:id" element={<PetugasDetail />} />
      </Route>

      <Route path="/dashboard" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
