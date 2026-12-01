import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Tag,
  CalendarDays,
  Hash,
  FileText,
  Save,
  Trash2,
  XCircle,
  UserRound,
} from 'lucide-react';
import api, { pesanError } from '../../api/axios';
import { StatusBadge, Skeleton } from '../../components/ui/primitives.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatTanggalPanjang, STATUS_LIST, statusInfo } from '../../utils/status';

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

export default function AdminDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { sukses, gagal } = useToast();

  const [data, setData] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [pilihan, setPilihan] = useState('');
  const [proses, setProses] = useState(false);
  const [dialog, setDialog] = useState(false);

  const muat = () => {
    setMemuat(true);
    setGalat('');
    return api
      .get(`/complaints/${id}`)
      .then((res) => {
        setData(res.data.data);
        setPilihan(res.data.data.status);
      })
      .catch((err) => setGalat(pesanError(err, 'Pengaduan gagal dimuat.')))
      .finally(() => setMemuat(false));
  };

  useEffect(() => {
    muat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const simpanStatus = async () => {
    if (pilihan === data.status) {
      gagal('Status belum berubah. Pilih status lain terlebih dahulu.');
      return;
    }
    setProses(true);
    try {
      const res = await api.patch(`/complaints/${id}/status`, { status: pilihan });
      setData(res.data.data);
      sukses(res.data.message);
    } catch (err) {
      gagal(pesanError(err, 'Gagal memperbarui status.'));
    } finally {
      setProses(false);
    }
  };

  const hapus = async () => {
    setProses(true);
    try {
      const res = await api.delete(`/complaints/${id}`);
      sukses(res.data.message);
      navigate('/admin/pengaduan', { replace: true });
    } catch (err) {
      gagal(pesanError(err, 'Gagal menghapus pengaduan.'));
    } finally {
      setProses(false);
      setDialog(false);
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
            <Skeleton className="h-5 w-full" />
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
        <Link to="/admin/pengaduan" className="btn btn-primary mt-6">
          <ArrowLeft size={16} />
          Kembali ke Daftar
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
          to="/admin/pengaduan"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy/55 transition hover:text-navy"
        >
          <ArrowLeft size={15} />
          Kembali ke daftar pengaduan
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
          transition={{ duration: 0.45, delay: 0.05 }}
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

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-navy/[0.07] pt-6">
            <p className="text-xs text-navy/45">
              Dilaporkan oleh <span className="font-bold text-navy">{data.nama_pengguna}</span> pada{' '}
              {formatTanggalPanjang(data.tanggal)}
            </p>
            <button
              type="button"
              onClick={() => setDialog(true)}
              className="btn border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 focus-visible:ring-red-500"
            >
              <Trash2 size={16} />
              Hapus
            </button>
          </div>
        </motion.article>

        <motion.aside
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="space-y-5"
        >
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
              Panel Penanganan
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-white/55">
              Perbarui status agar siswa dapat melihat perkembangan penanganan laporannya.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {STATUS_LIST.map((s) => {
                const dipilih = pilihan === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPilihan(s)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                      dipilih
                        ? 'border-accent-light bg-accent text-white'
                        : 'border-white/15 bg-white/[0.06] text-white/70 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {statusInfo(s).label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={simpanStatus}
              disabled={proses}
              className="btn mt-5 w-full bg-white text-navy hover:bg-navy-50 focus-visible:ring-white disabled:opacity-60"
            >
              {proses ? 'Menyimpan...' : <><Save size={16} /> Simpan Status</>}
            </button>
          </div>
        </motion.aside>
      </div>

      <ConfirmDialog
        open={dialog}
        title="Hapus pengaduan ini?"
        message="Pengaduan yang dihapus tidak dapat dikembalikan. Riwayat laporan ini akan hilang dari sistem."
        detail={`Nomor ${data?.nomor_pengaduan} — ${data?.judul}`}
        confirmLabel="Ya, hapus"
        loading={proses}
        onCancel={() => setDialog(false)}
        onConfirm={hapus}
      />
    </div>
  );
}
