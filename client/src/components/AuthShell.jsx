import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ShieldCheck, Lock, EyeOff } from 'lucide-react';
import Logo from './Logo.jsx';
import heroImg from '../assets/hero-school.jpg';

const POIN = [
  { icon: ShieldCheck, teks: 'Laporan tercatat dengan nomor pengaduan unik.' },
  { icon: Lock, teks: 'Data pribadi dan isi laporan dijaga kerahasiaannya.' },
  { icon: EyeOff, teks: 'Hanya pemilik dan pengelola sekolah yang dapat melihat isi.' },
];

/** Kerangka halaman autentikasi: panel kiri beridentitas + panel kanan berisi formulir. */
export default function AuthShell({ judul, subjudul, children, kembaliKe = '/' }) {
  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-navy lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src={heroImg}
          alt="Gedung sekolah di siang hari"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-navy/90 via-navy/85 to-navy/95" />
        <div
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle, #3B6EA8 0%, transparent 65%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #6A9BC3 0%, transparent 65%)' }}
        />

        <Link to={kembaliKe} className="relative z-10 w-fit">
          <Logo size={40} theme="light" />
        </Link>

        <div className="relative z-10">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-md text-3xl font-extrabold leading-tight text-white xl:text-4xl"
          >
            Setiap suara siswa layak didengar dan ditindaklanjuti.
          </motion.h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/60">
            SuaraSiswa menghubungkan siswa dengan pihak sekolah melalui kanal pengaduan yang
            resmi, terukur, dan transparan.
          </p>

          <ul className="mt-9 space-y-4">
            {POIN.map((p, i) => (
              <motion.li
                key={p.teks}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.15 + i * 0.12 }}
                className="flex items-start gap-3 text-sm text-white/75"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent-light">
                  <p.icon size={16} />
                </span>
                {p.teks}
              </motion.li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} SuaraSiswa — Sistem Pengaduan Sekolah
        </p>
      </aside>

      <main className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-5 pt-6 sm:px-10">
          <Link to={kembaliKe} className="inline-flex items-center gap-2 text-sm font-semibold text-navy/60 transition hover:text-navy">
            <ArrowLeft size={16} />
            Kembali
          </Link>
          <Link to="/" className="lg:hidden">
            <Logo size={34} theme="dark" />
          </Link>
        </div>

        <div className="relative mx-5 mt-5 h-36 overflow-hidden rounded-2xl sm:mx-10 lg:hidden">
          <img
            src={heroImg}
            alt="Gedung sekolah di siang hari"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md"
          >
            <div className="rounded-2xl bg-white p-7 shadow-lift sm:p-9">
              <h1 className="text-2xl font-extrabold tracking-tight text-navy">{judul}</h1>
              <p className="mt-2 text-sm leading-relaxed text-navy/55">{subjudul}</p>
              <div className="mt-7">{children}</div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
