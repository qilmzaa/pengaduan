import { motion } from 'framer-motion';
import { PenLine, ClipboardCheck, Handshake, ShieldCheck, Layers3, Timer } from 'lucide-react';

const LANGKAH = [
  {
    no: '01',
    icon: PenLine,
    judul: 'Tulis Pengaduan',
    deskripsi:
      'Masuk ke akun siswa, pilih kategori, lalu tulis masalahmu. Sistem memberi nomor pengaduan unik sebagai bukti penerimaan.',
    warna: 'from-accent to-navy-700',
  },
  {
    no: '02',
    icon: ClipboardCheck,
    judul: 'Tinjau & Verifikasi',
    deskripsi:
      'Admin sekolah memeriksa kelengkapan laporan, memastikan kebenarannya, lalu menentukan langkah penanganan berikutnya.',
    warna: 'from-navy-400 to-accent',
  },
  {
    no: '03',
    icon: Handshake,
    judul: 'Tindak Lanjut',
    deskripsi:
      'Status diperbarui menjadi diproses hingga selesai. Kamu selalu bisa melihat perkembangan penanganan laporanmu.',
    warna: 'from-navy to-accent-light',
  },
];

const STATISTIK = [
  {
    nilai: (d) => d.totalPengaduan,
    label: 'Total Pengaduan Tercatat',
    keterangan: 'Akumulasi seluruh laporan yang masuk ke sistem.',
    icon: ShieldCheck,
  },
  {
    nilai: (d) => d.totalKategori,
    label: 'Kategori Pengaduan',
    keterangan: 'Kelompok masalah yang siap dipilih oleh siswa.',
    icon: Layers3,
  },
  {
    nilai: () => '24/7',
    label: 'Kanal Terbuka',
    keterangan: 'Kirim laporan kapan saja, ditinjau pada jam layanan sekolah.',
    icon: Timer,
  },
];

export default function AlurStatistik({ statistik }) {
  const data = {
    totalPengaduan: statistik?.totalPengaduan ?? 0,
    totalKategori: statistik?.totalKategori ?? 0,
  };

  return (
    <>
      <section id="alur" className="relative overflow-hidden bg-navy py-24 text-white sm:py-28">
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #3B6EA8 0%, transparent 65%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-52 -left-40 h-[26rem] w-[26rem] rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #6A9BC3 0%, transparent 65%)' }}
        />

        <div className="container-x relative">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-accent-light">
              Alur Penanganan
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Dari Laporan Menjadi Tindakan
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/65">
              Tiga langkah sederhana dengan jejak status yang jelas, sehingga tidak ada laporan
              yang hilang tanpa kejelasan.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {LANGKAH.map((l, i) => (
              <motion.div
                key={l.no}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, delay: i * 0.12 }}
                className="group rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur transition duration-300 hover:border-white/25 hover:bg-white/[0.1]"
              >
                <div
                  className={`relative flex h-40 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${l.warna}`}
                >
                  <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
                  <div className="absolute -bottom-8 -left-4 h-24 w-24 rounded-full bg-white/5" />
                  <span className="absolute left-5 top-4 text-5xl font-extrabold text-white/25">
                    {l.no}
                  </span>
                  <l.icon
                    size={54}
                    strokeWidth={1.2}
                    className="relative z-10 text-white transition duration-300 group-hover:scale-110"
                  />
                </div>
                <h3 className="mt-6 text-lg font-bold">{l.judul}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{l.deskripsi}</p>
              </motion.div>
            ))}
          </div>

          <div id="statistik" className="mt-24 scroll-mt-24">
            <div className="flex flex-col gap-3 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-accent-light">
                  Statistik Ringkas
                </span>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Angka yang Menjadi Ukuran
                </h2>
              </div>
              <p className="text-sm text-white/50 sm:max-w-xs">
                Hanya ringkasan jumlah yang ditampilkan di halaman publik. Isi pengaduan tetap
                    rahasia dan hanya dapat diakses oleh pemilik serta pengelola sekolah.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {STATISTIK.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="rounded-2xl border border-white/10 bg-white/[0.05] p-7 transition hover:border-accent-light/40 hover:bg-white/[0.08]"
                >
                  <s.icon size={22} className="text-accent-light" strokeWidth={1.8} />
                  <p className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                    {s.nilai(data)}
                  </p>
                  <p className="mt-3 text-sm font-bold text-white/85">{s.label}</p>
                  <p className="mt-2 text-xs leading-relaxed text-white/45">{s.keterangan}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
