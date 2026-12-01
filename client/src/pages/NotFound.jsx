import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, ArrowLeft } from 'lucide-react';
import Logo from '../components/Logo.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-6 text-center">
      <Logo size={44} theme="dark" className="mb-8" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-lg rounded-2xl bg-white p-10 shadow-lift"
      >
        <p className="text-6xl font-extrabold tracking-tight text-accent">404</p>
        <h1 className="mt-4 text-2xl font-extrabold text-navy">Halaman tidak ditemukan</h1>
        <p className="mt-3 text-sm leading-relaxed text-navy/60">
          Halaman yang kamu tuju mungkin sudah dipindahkan, dihapus, atau tautannya salah ketik.
          Silakan kembali ke beranda.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link to="/" className="btn btn-primary">
            <Compass size={17} />
            Ke Beranda
          </Link>
          <button type="button" className="btn btn-outline" onClick={() => window.history.back()}>
            <ArrowLeft size={17} />
            Halaman Sebelumnya
          </button>
        </div>
      </motion.div>
    </div>
  );
}
