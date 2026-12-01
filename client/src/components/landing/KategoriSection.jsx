import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wrench,
  GraduationCap,
  ShieldAlert,
  Sparkles,
  MessageSquareText,
  Building2,
} from 'lucide-react';

const PETA_ICON = {
  Fasilitas: Wrench,
  Akademik: GraduationCap,
  Bullying: ShieldAlert,
  Kebersihan: Sparkles,
  Lainnya: MessageSquareText,
};

export function ikonKategori(nama) {
  return PETA_ICON[nama] || Building2;
}

const DESKRIPSI = {
  Fasilitas: 'Kerusakan gedung, kelas, listrik, air, dan perlengkapan sekolah.',
  Akademik: 'Materi ajar, jadwal pelajaran, ujian, dan proses belajar mengajar.',
  Bullying: 'Kekerasan fisik, verbal, dan perundungan di lingkungan sekolah.',
  Kebersihan: 'Kebersihan kelas, kantin, toilet, dan area lingkungan sekolah.',
  Lainnya: 'Aspirasi dan usulan umum yang belum masuk kategori lainnya.',
};

/** Jumlah kolom grid agar garis pemisah selalu tepat berada di antar kolom. */
function useJumlahKolom() {
  const hitung = () => {
    const w = window.innerWidth;
    if (w >= 1024) return 3;
    if (w >= 640) return 2;
    return 1;
  };
  const [kolom, setKolom] = useState(() => (typeof window === 'undefined' ? 3 : hitung()));

  useEffect(() => {
    const onResize = () => setKolom(hitung());
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return kolom;
}

export default function KategoriSection({ kategori = [], memuat = false }) {
  const kolom = useJumlahKolom();

  return (
    <section id="kategori" className="bg-surface py-24 sm:py-28">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
            Ruang Lingkup
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Kategori Pengaduan
          </h2>
          <p className="mt-4 text-base leading-relaxed text-navy/60">
            Pilih kategori yang paling sesuai agar laporanmu sampai ke pihak yang tepat dan
            segera ditindaklanjuti.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {memuat
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="px-6 sm:px-8">
                  <div className="skeleton h-12 w-12 rounded-2xl" />
                  <div className="skeleton mt-5 h-4 w-32" />
                  <div className="skeleton mt-3 h-3 w-full" />
                  <div className="skeleton mt-2 h-3 w-4/5" />
                </div>
              ))
            : kategori.map((k, i) => {
                const Icon = ikonKategori(k.nama_kategori);
                const garisKanan = kolom > 1 && (i + 1) % kolom !== 0 && i !== kategori.length - 1;
                return (
                  <motion.div
                    key={k.id}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-50px' }}
                    transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                    className={`group relative px-6 sm:px-8 ${
                      garisKanan ? 'sm:after:absolute sm:after:right-0 sm:after:top-0 sm:after:h-full sm:after:w-px sm:after:bg-navy/10' : ''
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-accent shadow-card transition duration-300 group-hover:-translate-y-1 group-hover:bg-navy group-hover:text-white">
                      <Icon size={22} strokeWidth={1.8} />
                    </div>
                    <h3 className="mt-5 text-base font-bold text-navy">{k.nama_kategori}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-navy/55">
                      {DESKRIPSI[k.nama_kategori] || 'Kategori pengaduan resmi SuaraSiswa.'}
                    </p>
                  </motion.div>
                );
              })}

          {!memuat && kategori.length === 0 && (
            <p className="text-sm text-navy/55">Belum ada kategori yang tersedia.</p>
          )}
        </div>
      </div>
    </section>
  );
}
