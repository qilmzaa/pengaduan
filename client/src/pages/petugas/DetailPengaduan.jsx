import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  FileText,
  Hash,
  Tag,
  UserRound,
  XCircle,
} from 'lucide-react';
import api, { pesanError } from '../../api/axios';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { Skeleton, StatusBadge } from '../../components/ui/primitives.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatTanggalPanjang } from '../../utils/status';

function Baris({ label, nilai, ikon: Ikon }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-navy/[0.06] py-3.5 last:border-0">
      <span className="flex items-center gap-2.5 text-sm text-navy/55">
        {Ikon && <Ikon size={16} className="text-accent" />}
        {label}
      </span>
      <span className="text-right text-sm font-semibold text-navy">{nilai}</span>
    </div>
  );
}

export default function PetugasDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { sukses, gagal } = useToast();
  const [data, setData] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [keputusan, setKeputusan] = useState('');
  const [proses, setProses] = useState(false);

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

  const simpanKeputusan = async () => {
    if (!keputusan || proses) return;
    setProses(true);
    try {
      await api.patch(`/complaints/${id}/status`, { status: keputusan });
      sukses(
        keputusan === 'diproses'
          ? 'Pengaduan diterima dan diteruskan untuk ditindaklanjuti.'
          : 'Pengaduan ditolak.'
      );
      navigate('/petugas', { replace: true });
    } catch (err) {
      gagal(pesanError(err, 'Keputusan gagal disimpan.'));
    } finally {
      setProses(false);
      setKeputusan('');
    }
  };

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
          </div>
        </div>
      </div>
    );
  }

  if (galat || !data) {
    return (
      <div className="card mx-auto max-w-lg p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <XCircle size={26} />
        </div>
        <h1 className="mt-5 text-lg font-extrabold text-navy">Pengaduan tidak tersedia</h1>
        <p className="mt-2 text-sm leading-relaxed text-navy/60">
          {galat || 'Pengaduan tidak ditemukan dalam antrean verifikasi.'}
        </p>
        <Link to="/petugas" className="btn btn-primary mt-6">
          <ArrowLeft size={16} />
          Kembali ke Antrean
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
          to="/petugas"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy/55 transition hover:text-navy"
        >
          <ArrowLeft size={15} />
          Kembali ke antrean
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-xl bg-navy px-3.5 py-2 text-sm font-bold tracking-wide text-white">
            <Hash size={15} />
            {data.nomor_pengaduan}
          </span>
          <StatusBadge status={data.status} />
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="card p-6 sm:p-7 lg:col-span-2"
        >
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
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

        <aside className="space-y-5">
          <div className="card p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-navy">
              Informasi Laporan
            </h2>
            <div className="mt-3">
              <Baris label="Nomor" nilai={data.nomor_pengaduan} ikon={Hash} />
              <Baris label="Kategori" nilai={data.nama_kategori} ikon={Tag} />
              <Baris label="Pelapor" nilai={data.nama_pengguna} ikon={UserRound} />
              <Baris label="Tanggal" nilai={formatTanggalPanjang(data.tanggal)} ikon={CalendarDays} />
            </div>
          </div>

          <div className="rounded-2xl bg-navy p-6 text-white">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white/80">
              Keputusan Verifikasi
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-white/60">
              Terima untuk meneruskan laporan ke tahap penanganan, atau tolak jika laporan tidak
              dapat diproses.
            </p>
            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => setKeputusan('diproses')}
                className="btn w-full bg-emerald-500 text-white hover:bg-emerald-600 focus-visible:ring-emerald-400"
              >
                <CheckCircle2 size={17} />
                Terima Pengaduan
              </button>
              <button
                type="button"
                onClick={() => setKeputusan('ditolak')}
                className="btn w-full bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500"
              >
                <XCircle size={17} />
                Tolak Pengaduan
              </button>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(keputusan)}
        title={keputusan === 'diproses' ? 'Terima pengaduan ini?' : 'Tolak pengaduan ini?'}
        message={
          keputusan === 'diproses'
            ? 'Pengaduan akan diteruskan ke tahap penanganan dan statusnya menjadi Diproses.'
            : 'Pengaduan akan ditandai Ditolak dan tidak masuk ke antrean verifikasi lagi.'
        }
        detail={`${data.nomor_pengaduan} — ${data.judul}`}
        confirmLabel={keputusan === 'diproses' ? 'Ya, terima' : 'Ya, tolak'}
        loading={proses}
        onCancel={() => setKeputusan('')}
        onConfirm={simpanKeputusan}
      />
    </div>
  );
}
