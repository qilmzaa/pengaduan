import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  FilePlus2,
  History,
  Inbox,
  Tags,
  Users,
  ClipboardCheck,
  Menu,
  X,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import Logo from '../Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const MENU_SISWA = [
  { to: '/siswa', label: 'Dashboard', icon: LayoutDashboard, akhir: true },
  { to: '/siswa/buat', label: 'Buat Pengaduan', icon: FilePlus2 },
  { to: '/siswa/riwayat', label: 'Riwayat Pengaduan', icon: History },
];

const MENU_ADMIN = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, akhir: true },
  { to: '/admin/pengaduan', label: 'Semua Pengaduan', icon: Inbox },
  { to: '/admin/kategori', label: 'Kategori', icon: Tags },
  { to: '/admin/pengguna', label: 'Pengguna', icon: Users },
];

const MENU_PETUGAS = [
  { to: '/petugas', label: 'Verifikasi Pengaduan', icon: ClipboardCheck, akhir: true },
];

const JUDUL = {
  '/siswa': 'Dashboard Siswa',
  '/siswa/buat': 'Buat Pengaduan',
  '/siswa/riwayat': 'Riwayat Pengaduan',
  '/admin': 'Dashboard Admin',
  '/admin/pengaduan': 'Kelola Pengaduan',
  '/admin/kategori': 'Kelola Kategori',
  '/admin/pengguna': 'Kelola Pengguna',
  '/petugas': 'Dashboard Petugas',
  '/petugas/pengaduan': 'Verifikasi Pengaduan',
};

function Sidebar({ role, onTutup }) {
  const { user, logout } = useAuth();
  const menu = role === 'admin' ? MENU_ADMIN : role === 'petugas' ? MENU_PETUGAS : MENU_SISWA;
  const tujuanBeranda = role === 'admin' ? '/admin' : role === 'petugas' ? '/petugas' : '/siswa';
  const labelPeran = role === 'admin' ? 'Administrator' : role === 'petugas' ? 'Petugas' : 'Siswa';

  return (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex h-20 items-center justify-between px-6">
        <NavLink to={tujuanBeranda}>
          <Logo size={36} theme="light" />
        </NavLink>
        {onTutup && (
          <button
            type="button"
            onClick={onTutup}
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="px-6">
        <div className="rounded-xl border border-white/10 bg-white/[0.06] p-4">
          <p className="truncate text-sm font-bold text-white">{user?.nama}</p>
          <p className="mt-1 text-xs uppercase tracking-wider text-accent-light">
            {labelPeran}
          </p>
        </div>
      </div>

      <nav className="mt-7 flex-1 space-y-1 overflow-y-auto px-4 pb-6">
        {menu.map((m) => (
          <NavLink
            key={m.to}
            to={m.to}
            end={Boolean(m.akhir)}
            onClick={onTutup}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? 'bg-accent text-white shadow-soft'
                  : 'text-white/65 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <m.icon size={18} strokeWidth={1.9} />
            {m.label}
            <ChevronRight
              size={15}
              className="ml-auto opacity-0 transition group-hover:opacity-60"
            />
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white/65 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut size={18} />
          Keluar dari Akun
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout({ role }) {
  const [buka, setBuka] = useState(false);
  const lokasi = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    setBuka(false);
  }, [lokasi.pathname]);

  useEffect(() => {
    document.body.style.overflow = buka ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [buka]);

  const judul =
    JUDUL[lokasi.pathname] ||
    (lokasi.pathname.includes('/pengaduan/')
      ? 'Detail Pengaduan'
      : role === 'admin'
        ? 'Admin'
        : 'Siswa');

  return (
    <div className="min-h-screen bg-surface">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">
        <Sidebar role={role} />
      </aside>

      {/* Sidebar mobile */}
      <AnimatePresence>
        {buka && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setBuka(false)} />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="absolute inset-y-0 left-0 w-72 max-w-[85%]"
            >
              <Sidebar role={role} onTutup={() => setBuka(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-navy/10 bg-white/85 backdrop-blur-md">
          <div className="flex h-20 items-center justify-between gap-4 px-5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setBuka(true)}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-navy/10 bg-white text-navy transition hover:bg-navy-50 lg:hidden"
                aria-label="Buka menu navigasi"
              >
                <Menu size={20} />
              </button>
              <div className="min-w-0">
                <p className="truncate text-lg font-extrabold tracking-tight text-navy sm:text-xl">
                  {judul}
                </p>
                <p className="hidden truncate text-xs text-navy/50 sm:block">
                  SuaraSiswa — Sistem Pengaduan Sekolah
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-3 rounded-xl border border-navy/10 bg-white px-3 py-2 sm:flex">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-xs font-bold text-white">
                  {String(user?.nama || 'S').charAt(0).toUpperCase()}
                </span>
                <span className="text-sm font-semibold text-navy">{user?.nama}</span>
              </div>
              <NavLink to="/" className="btn btn-outline px-4 py-2.5">
                Situs Publik
              </NavLink>
            </div>
          </div>
        </header>

        <main className="px-5 py-7 sm:px-8 sm:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
