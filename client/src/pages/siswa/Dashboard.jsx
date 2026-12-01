import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FilePlus2,
  Inbox,
  Clock3,
  Loader,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext.jsx';
import { StatCard, BarChart } from '../../components/ui/Stats.jsx';
import ComplaintTable from '../../components/ComplaintTable.jsx';
import heroImg from '../../assets/hero-school.jpg';

const LABEL_STATUS = {
  menunggu: 'Menunggu',
  diproses: 'Diproses',
  selesai: 'Selesai',
  ditolak: 'Ditolak',
};

export default function SiswaDashboard() {
  const { user } = useAuth();
  const [stat, setStat] = useState(null);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let hidup = true;
    api
      .get('/stats/mine')
      .then((res) => {
        if (hidup) setStat(res.data.data);
      })
      .catch(() => {
        if (hidup) setStat({ total: 0, perStatus: [], terbaru: [] });
      })
      .finally(() => {
        if (hidup) setMemuat(false);
      });
    return () => {
      hidup = false;
    };
  }, []);

  const perStatus = stat?.perStatus || [];
  const cari = (s) => perStatus.find((x) => x.status === s)?.jumlah ?? 0;
  const grafik = perStatus.map((s) => ({ ...s, label: LABEL_STATUS[s.status] }));

  const kartu = [
    { label: 'Total Pengaduan', nilai: stat?.total ?? 0, ikon: Inbox, warna: 'navy' },
    { label: 'Menunggu', nilai: cari('menunggu'), ikon: Clock3, warna: 'amber' },
    { label: 'Diproses', nilai: cari('diproses'), ikon: Loader, warna: 'blue' },
    { label: 'Selesai', nilai: cari('selesai'), ikon: CheckCircle2, warna: 'green' },
    { label: 'Ditolak', nilai: cari('ditolak'), ikon: XCircle, warna: 'red' },
  ];

  return (
    <div className="space-y-7">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative isolate flex flex-col gap-4 overflow-hidden rounded-2xl bg-navy p-6 text-white sm:flex-row sm:items-end sm:justify-between sm:p-8"
      >
        <img
          src={heroImg}
          alt="Gedung sekolah di siang hari"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/50" />
        <div className="relative z-10">
          <p className="text-sm font-medium text-accent-light">Halo, {user?.nama} 👋</p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Ringkasan Pengaduanmu
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/75">
            Pantau setiap laporan yang pernah kamu kirim beserta status penanganannya.
          </p>
        </div>
        <Link
          to="/siswa/buat"
          className="btn relative z-10 shrink-0 bg-white text-navy shadow-soft hover:bg-navy-50 focus-visible:ring-white"
        >
          <FilePlus2 size={17} />
          Buat Pengaduan
        </Link>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-5">
        {memuat
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton h-32 rounded-2xl" />
            ))
          : kartu.map((k, i) => (
              <StatCard key={k.label} {...k} index={i} />
            ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-navy">Sebaran Status</h2>
              <p className="mt-1 text-xs text-navy/50">
                Perbandingan jumlah pengaduan berdasarkan status penanganan.
              </p>
            </div>
          </div>
          {memuat ? (
            <div className="space-y-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-8 w-full" />
              ))}
            </div>
          ) : (
            <BarChart data={grafik} total={stat?.total || 0} />
          )}
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-2xl bg-navy p-6 text-white">
          <div>
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-accent-light">
              <FilePlus2 size={20} />
            </span>
            <h2 className="mt-5 text-lg font-bold">Ada masalah di sekolah?</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/60">
              Tulis pengaduan sekarang. Laporanmu akan tercatat dengan nomor unik dan bisa kamu
              pantau hingga tuntas.
            </p>
          </div>
          <Link
            to="/siswa/buat"
            className="btn w-full bg-white text-navy hover:bg-navy-50 focus-visible:ring-white"
          >
            Tulis Pengaduan
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-navy/[0.07] px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-navy">Pengaduan Terbaru</h2>
            <p className="mt-0.5 text-xs text-navy/50">Laporan yang baru saja kamu kirim.</p>
          </div>
          <Link
            to="/siswa/riwayat"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-navy"
          >
            Lihat semua
            <ArrowRight size={15} />
          </Link>
        </div>

        <ComplaintTable
          items={stat?.terbaru || []}
          memuat={memuat}
          prefix="/siswa/pengaduan"
          kosong={{
            judul: 'Belum ada pengaduan',
            pesan: 'Mulai kirim pengaduan pertamamu agar masalah di sekolah segera tercatat.',
          }}
          aksiKosong={
            <Link to="/siswa/buat" className="btn btn-primary">
              Buat Pengaduan
            </Link>
          }
        />
      </div>
    </div>
  );
}
