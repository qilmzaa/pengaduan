import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, SearchCheck } from 'lucide-react';
import heroImg from '../../assets/hero-school.jpg';

const fadeNaik = {
  hidden: { opacity: 0, y: 28 },
  tampil: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function Hero() {
  return (
    <section id="beranda" className="relative overflow-hidden bg-navy">
      <div className="absolute inset-0">
        <img
          src={heroImg}
          alt="Gedung sekolah di siang hari"
          className="h-full w-full object-cover object-center"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/70 to-navy/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-navy/55" />
      </div>

      <div className="container-x relative z-10 flex min-h-[92vh] flex-col justify-center pb-44 pt-32 sm:pb-52">
        <motion.div
          initial="hidden"
          animate="tampil"
          variants={fadeNaik}
          custom={0.05}
          className="max-w-3xl"
        >
          <motion.span
            initial="hidden"
            animate="tampil"
            custom={0.1}
            variants={fadeNaik}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/90 backdrop-blur"
          >
            Kanal Aspirasi Resmi Sekolah
          </motion.span>

          <motion.h1
            initial="hidden"
            animate="tampil"
            custom={0.2}
            variants={fadeNaik}
            className="mt-7 text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl"
          >
            Suaramu <span className="text-accent-light">Membangun</span> Sekolah
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="tampil"
            custom={0.32}
            variants={fadeNaik}
            className="mt-6 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg"
          >
            Sampaikan keluhan, laporan, dan usulanmu secara resmi — tercatat, terlacak, dan
            ditindaklanjuti oleh pihak sekolah. Setiap suara siswa mendapat ruang yang layak di
            SuaraSiswa.
          </motion.p>

          <motion.div
            initial="hidden"
            animate="tampil"
            custom={0.44}
            variants={fadeNaik}
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link to="/register" className="btn btn-accent px-7 py-4 text-base">
              Buat Pengaduan
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              className="btn btn-ghost-light px-7 py-4 text-base"
            >
              <SearchCheck size={18} />
              Cek Status
            </Link>
          </motion.div>

          <motion.p
            initial="hidden"
            animate="tampil"
            custom={0.56}
            variants={fadeNaik}
            className="mt-6 text-sm text-white/55"
          >
            Gratis, terverifikasi, dan terpantau hingga tuntas.
          </motion.p>
        </motion.div>
      </div>

    </section>
  );
}
