import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Inbox,
  Clock3,
  Loader,
  CheckCircle2,
  XCircle,
  Tags,
  Users,
  ArrowRight,
} from 'lucide-react';
import api from '../../api/axios';
import { StatCard, BarChart } from '../../components/ui/Stats.jsx';
import ComplaintTable from '../../components/ComplaintTable.jsx';
import heroImg from '../../assets/hero-school.jpg';

const LABEL_STATUS = {
  menunggu: 'Menunggu',
  diproses: 'Diproses',
  selesai: 'Selesai',
  ditolak: 'Ditolak',
};

export default function AdminDashboard() {
  const [stat, setStat] = useState(null);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let hidup = true;
    api
      .get('/stats/admin')
      .then((res) => {
        if (hidup) setStat(res.data.data);
      })
      .catch(() => {
        if (hidup) setStat({ total: 0, perStatus: [], perKategori: [], terbaru: [] });
      })
      .finally(() => {
        if (hidup) setMemuat(false);
      });
    return () => {
      hidup = false;
    };
  }, []);

  const cari = (s) => stat?.perStatus?.find((x) => x.status === s)?.jumlah ?? 0;

  const kartu = [
    { label: 'Total Pengaduan', nilai: stat?.total ?? 0, ikon: Inbox, warna: 'navy' },
    { label: 'Menunggu', nilai: cari('menunggu'), ikon: Clock3, warna: 'amber' },
    { label: 'Diproses', nilai: cari('diproses'), ikon: Loader, warna: 'blue' },
    { label: 'Selesai', nilai: cari('selesai'), ikon: CheckCircle2, warna: 'green' },
    { label: 'Ditolak', nilai: cari('ditolak'), ikon: XCircle, warna: 'red' },
  ];

  const grafikStatus = (stat?.perStatus || []).map((s) => ({
    ...s,
    label: LABEL_STATUS[s.status],
  }));
  const grafikKategori = (stat?.perKategori || []).map((k) => ({
    status: k.nama_kategori,
    label: k.nama_kategori,
    jumlah: k.jumlah,
    bar: 'bg-accent',
  }));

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
          <p className="text-sm font-medium text-accent-light">Ringkasan sistem</p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Pantau Seluruh Pengaduan
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/75">
            Data terbaru pengaduan siswa, distribusi status, dan sebaran kategori dalam satu
            tampilan.
          </p>
        </div>
        <Link
          to="/admin/pengaduan"
          className="btn relative z-10 shrink-0 bg-white text-navy shadow-soft hover:bg-navy-50 focus-visible:ring-white"
        >
          <Inbox size={17} />
          Kelola Pengaduan
        </Link>
      </motion.div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="grid flex-1 grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
          {memuat
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skeleton h-32 rounded-2xl" />
              ))
            : kartu.map((k, i) => (
                <StatCard key={k.label} {...k} index={i} />
              ))}
        </div>

        <div className="flex w-full flex-col gap-3 rounded-2xl bg-white p-5 ring-1 ring-navy/10 xl:w-56 xl:shrink-0">
          <p className="text-xs font-bold uppercase tracking-wider text-navy/50">Kelembagaan</p>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-50 text-accent">
              <Users size={17} />
            </span>
            <div>
              <p className="text-lg font-extrabold leading-none text-navy">
                {stat?.totalSiswa ?? 0}
              </p>
              <p className="text-xs text-navy/55">Akun siswa</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-50 text-accent">
              <Tags size={17} />
            </span>
            <div>
              <p className="text-lg font-extrabold leading-none text-navy">
                {stat?.perKategori?.length ?? 0}
              </p>
              <p className="text-xs text-navy/55">Kategori aktif</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-6">
            <h2 className="text-base font-bold text-navy">Pengaduan per Status</h2>
            <p className="mt-1 text-xs text-navy/50">
              Persentase penanganan seluruh laporan yang masuk.
            </p>
          </div>
          {memuat ? (
            <div className="space-y-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-8 w-full" />
              ))}
            </div>
          ) : (
            <BarChart data={grafikStatus} total={stat?.total || 0} />
          )}
        </div>

        <div className="card p-6">
          <div className="mb-6">
            <h2 className="text-base font-bold text-navy">Pengaduan per Kategori</h2>
            <p className="mt-1 text-xs text-navy/50">
              Kategori yang paling banyak dilaporkan siswa.
            </p>
          </div>
          {memuat ? (
            <div className="space-y-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skeleton h-8 w-full" />
              ))}
            </div>
          ) : (
            <BarChart data={grafikKategori} total={stat?.total || 0} />
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-navy/[0.07] px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-navy">Pengaduan Terbaru</h2>
            <p className="mt-0.5 text-xs text-navy/50">Delapan laporan yang paling baru masuk.</p>
          </div>
          <Link
            to="/admin/pengaduan"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-accent hover:text-navy"
          >
            Lihat semua
            <ArrowRight size={15} />
          </Link>
        </div>

        <ComplaintTable
          items={stat?.terbaru || []}
          memuat={memuat}
          tampilkanPengguna
          prefix="/admin/pengaduan"
          kosong={{
            judul: 'Belum ada pengaduan masuk',
            pesan: 'Sistem masih kosong. Pengaduan dari siswa akan muncul di sini.',
          }}
        />
      </div>
    </div>
  );
}
