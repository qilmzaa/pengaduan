import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Logo from '../Logo.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const TAUTAN = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Kategori', href: '#kategori' },
  { label: 'Alur', href: '#alur' },
  { label: 'Statistik', href: '#statistik' },
];

export default function Navbar() {
  const [turun, setTurun] = useState(false);
  const [buka, setBuka] = useState(false);
  const { user } = useAuth();
  const lokasi = useLocation();

  useEffect(() => {
    const onScroll = () => setTurun(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setBuka(false), [lokasi.pathname, lokasi.hash]);

  const solid = turun || buka;

  const tujuan = user
    ? user.role === 'admin'
      ? '/admin'
      : user.role === 'petugas'
        ? '/petugas'
        : '/siswa'
    : '/login';
  const labelTujuan = user ? 'Dashboard' : 'Masuk';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solid
          ? 'border-b border-white/10 bg-navy/95 shadow-lift backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="container-x flex h-20 items-center justify-between">
        <a href="#beranda" className="shrink-0" aria-label="SuaraSiswa — beranda">
          <Logo size={38} theme="light" />
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {TAUTAN.map((t) => (
            <a
              key={t.label}
              href={t.href}
              className="rounded-lg px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              {t.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            to={tujuan}
            className="hidden rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-navy shadow-soft transition hover:bg-navy-50 sm:inline-flex"
          >
            {labelTujuan}
          </Link>

          <button
            type="button"
            onClick={() => setBuka((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
            aria-label={buka ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={buka}
          >
            {buka ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {buka && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/10 bg-navy/95 lg:hidden"
          >
            <div className="container-x flex flex-col gap-1 py-4">
              {TAUTAN.map((t) => (
                <a
                  key={t.label}
                  href={t.href}
                  onClick={() => setBuka(false)}
                  className="rounded-xl px-3 py-3 text-sm font-semibold text-white/85 transition hover:bg-white/10"
                >
                  {t.label}
                </a>
              ))}
              <Link
                to={tujuan}
                className="mt-2 rounded-xl bg-white px-5 py-3 text-center text-sm font-bold text-navy"
              >
                {labelTujuan}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
