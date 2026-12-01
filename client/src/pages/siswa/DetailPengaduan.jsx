import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Tag,
  CalendarDays,
  Hash,
  FileText,
  CheckCircle2,
  Clock3,
  Loader,
  XCircle,
} from 'lucide-react';
import api, { pesanError } from '../../api/axios';
import { StatusBadge, Skeleton } from '../../components/ui/primitives.jsx';
import { formatTanggalPanjang } from '../../utils/status';

const TAHAPAN = [
  { key: 'menunggu', label: 'Menunggu', ikon: Clock3 },
  { key: 'diproses', label: 'Diproses', ikon: Loader },
  { key: 'selesai', label: 'Selesai', ikon: CheckCircle2 },
];

function Timeline({ status }) {
  if (status === 'ditolak') {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5">
        <XCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
        <div>
          <p className="text-sm font-bold text-red-700">Pengaduan ditolak</p>
          <p className="mt-0.5 text-xs leading-relaxed text-red-600/90">
            Laporan ini tidak dapat diproses lebih lanjut. Kamu dapat menulis pengaduan baru
            dengan informasi yang lebih lengkap.
          </p>
        </div>
      </div>
    );
  }

  const aktif = TAHAPAN.findIndex((t) => t.key === status);

  return (
    <div className="flex items-center">
      {TAHAPAN.map((t, i) => {
        const selesai = i <= aktif;
        return (
          <div key={t.key} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                  selesai ? 'bg-navy text-white' : 'bg-navy/10 text-navy/40'
                }`}
              >
                <t.ikon size={17} strokeWidth={2} />
              </span>
              <span
                className={`text-[11px] font-bold uppercase tracking-wide ${
                  selesai ? 'text-navy' : 'text-navy/40'
                }`}
              >
                {t.label}
              </span>
            </div>
            {i < TAHAPAN.length - 1 && (
              <span
                className={`mx-2 mb-6 h-0.5 flex-1 rounded-full sm:mx-4 ${
                  i < aktif ? 'bg-navy' : 'bg-navy/10'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function Baris({ label, nilai, ikon: Icon }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-navy/[0.06] py-3.5 last:border-0">
      <span className="flex items-center gap-2.5 text-sm text-navy/55">
        {Icon && <Icon size={16} className="text-accent" />}
        {label}
      </span>
      <span className="text-right text-sm font-semibold text-navy">{nilai}</span>
    </div>
  );
}

export default function DetailPengaduan() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');

  useEffect(() => {
    let hidup = true;
    setMemuat(true);
    setGalat('');
    api
      .get(`/complaints/${id}`)
      .then((res) => {
        if (hidup) setData(res.data.data);
      })
      .catch((err) => {
        if (hidup) setGalat(pesanError(err, 'Pengaduan gagal dimuat.'));
      })
      .finally(() => {
        if (hidup) setMemuat(false);
      });
    return () => {
      hidup = false;
    };
  }, [id]);

  if (memuat) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 p-6 lg:col-span-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-40 w-full" />
          </div>
          <div className="space-y-4 p-6">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (galat) {
    return (
      <div className="card mx-auto max-w-lg p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <XCircle size={26} />
        </div>
        <h1 className="mt-5 text-lg font-extrabold text-navy">Gagal memuat pengaduan</h1>
        <p className="mt-2 text-sm leading-relaxed text-navy/60">{galat}</p>
        <Link to="/siswa/riwayat" className="btn btn-primary mt-6">
          <ArrowLeft size={16} />
          Kembali ke Riwayat
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Link
          to="/siswa/riwayat"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy/55 transition hover:text-navy"
        >
          <ArrowLeft size={15} />
          Kembali ke riwayat
        </Link>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-xl bg-navy px-3.5 py-2 text-sm font-bold tracking-wide text-white">
              <Hash size={15} />
              {data.nomor_pengaduan}
            </span>
            <StatusBadge status={data.status} />
          </div>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="card p-6 sm:p-7 lg:col-span-2"
        >
          <div className="rounded-xl bg-navy-50/70 p-5">
            <Timeline status={data.status} />
          </div>

          <p className="mt-7 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <FileText size={14} />
            Isi Pengaduan
          </p>
          <h1 className="mt-3 text-2xl font-extrabold leading-snug tracking-tight text-navy">
            {data.judul}
          </h1>

          <div className="mt-5 whitespace-pre-line text-[15px] leading-loose text-navy/70">
            {data.isi}
          </div>
        </motion.article>

        <motion.aside
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="card h-fit p-6"
        >
          <h2 className="text-sm font-bold uppercase tracking-wider text-navy">Informasi Laporan</h2>
          <div className="mt-3">
            <Baris label="Nomor" nilai={data.nomor_pengaduan} ikon={Hash} />
            <Baris label="Kategori" nilai={data.nama_kategori} ikon={Tag} />
            <Baris label="Pelapor" nilai={data.nama_pengguna} />
            <Baris label="Tanggal Kirim" nilai={formatTanggalPanjang(data.tanggal)} ikon={CalendarDays} />
            <Baris label="Status" nilai={<StatusBadge status={data.status} size="sm" />} />
          </div>

          <Link to="/siswa/buat" className="btn btn-outline mt-6 w-full">
            Tulis Pengaduan Lain
          </Link>
        </motion.aside>
      </div>
    </div>
  );
}
