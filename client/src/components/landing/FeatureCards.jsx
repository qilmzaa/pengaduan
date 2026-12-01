import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { PenLine, Radar, Handshake, ArrowRight } from 'lucide-react';

const KARTU = [
  {
    icon: PenLine,
    judul: 'Tulis Pengaduan',
    deskripsi:
      'Pilih kategori, tuliskan masalahmu dengan jelas, lalu kirim. Setiap laporan langsung tercatat dengan nomor pengaduan unik.',
    aksi: 'Tulis Laporan',
    ke: '/register',
  },
  {
    icon: Radar,
    judul: 'Pantau Status',
    deskripsi:
      'Lihat riwayat lengkap pengaduanmu: menunggu, diproses, selesai, atau ditolak — selalu diperbarui oleh pihak sekolah.',
    aksi: 'Lihat Cara Kerja',
    ke: '#alur',
  },
  {
    icon: Handshake,
    judul: 'Tindak Lanjut',
    deskripsi:
      'Pihak sekolah menindaklanjuti setiap laporan yang masuk dan memberi kejelasan sampai persoalan benar-benar beres.',
    aksi: 'Mulai Sekarang',
    ke: '/register',
  },
];

export default function FeatureCards() {
  return (
    <section className="relative z-20 -mt-32 sm:-mt-36 md:-mt-44">
      <div className="container-x">
        <div className="grid gap-5 md:grid-cols-3 md:gap-6">
          {KARTU.map((k, i) => (
            <motion.article
              key={k.judul}
              initial={{ opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="group flex flex-col rounded-2xl bg-white p-7 shadow-lift transition duration-300 hover:-translate-y-2 hover:shadow-lift"
            >
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-white transition group-hover:bg-accent">
                <k.icon size={24} strokeWidth={1.8} />
              </div>
              <h3 className="text-lg font-bold text-navy">{k.judul}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-navy/60">{k.deskripsi}</p>
              <Link
                to={k.ke}
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-accent transition group-hover:gap-3 hover:text-navy"
              >
                {k.aksi}
                <ArrowRight size={16} />
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
