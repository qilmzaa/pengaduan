import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, FilePlus2, SlidersHorizontal, RotateCcw } from 'lucide-react';
import api from '../../api/axios';
import ComplaintTable from '../../components/ComplaintTable.jsx';
import { STATUS_LIST, statusInfo } from '../../utils/status';

const FILTER = [{ value: '', label: 'Semua Status' }].concat(
  STATUS_LIST.map((s) => ({ value: s, label: statusInfo(s).label }))
);

export default function SiswaRiwayat() {
  const [items, setItems] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [terpakai, setTerpakai] = useState({ q: '', status: '' });

  const ambil = useMemo(() => {
    const params = {};
    if (terpakai.q) params.q = terpakai.q;
    if (terpakai.status) params.status = terpakai.status;
    return params;
  }, [terpakai]);

  useEffect(() => {
    let hidup = true;
    setMemuat(true);
    api
      .get('/complaints/mine', { params: ambil })
      .then((res) => {
        if (hidup) setItems(res.data.data || []);
      })
      .catch(() => {
        if (hidup) setItems([]);
      })
      .finally(() => {
        if (hidup) setMemuat(false);
      });
    return () => {
      hidup = false;
    };
  }, [ambil]);

  const cari = (e) => {
    e.preventDefault();
    setTerpakai({ q: q.trim(), status });
  };

  const aturStatus = (nilai) => {
    setStatus(nilai);
    setTerpakai((p) => ({ ...p, status: nilai }));
  };

  const reset = () => {
    setQ('');
    setStatus('');
    setTerpakai({ q: '', status: '' });
  };

  const adaFilter = Boolean(terpakai.q || terpakai.status);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Riwayat Pengaduan
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/55">
            Seluruh laporan yang pernah kamu kirim, lengkap dengan status penanganannya.
          </p>
        </div>
        <Link to="/siswa/buat" className="btn btn-primary shrink-0">
          <FilePlus2 size={17} />
          Buat Pengaduan
        </Link>
      </motion.div>

      <div className="card overflow-hidden">
        <form
          onSubmit={cari}
          className="flex flex-col gap-3 border-b border-navy/[0.07] p-5 lg:flex-row lg:items-center"
        >
          <div className="relative flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/35"
            />
            <input
              type="search"
              className="input pl-11"
              placeholder="Cari nomor, judul, atau isi pengaduan..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Cari pengaduan"
            />
          </div>

          <div className="relative lg:w-52">
            <SlidersHorizontal
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/35"
            />
            <select
              className="input pl-11"
              value={status}
              onChange={(e) => aturStatus(e.target.value)}
              aria-label="Filter status"
            >
              {FILTER.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary flex-1 lg:flex-none">
              Terapkan
            </button>
            <button
              type="button"
              onClick={reset}
              className="btn btn-outline flex-1 lg:flex-none"
              disabled={!q && !status && !adaFilter}
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </form>

        <ComplaintTable
          items={items}
          memuat={memuat}
          prefix="/siswa/pengaduan"
          kosong={
            adaFilter
              ? {
                  judul: 'Tidak ada hasil',
                  pesan: `Tidak ditemukan pengaduan yang cocok dengan pencarian "${terpakai.q || status}". Coba ubah kata kunci atau filter status.`,
                }
              : {
                  judul: 'Belum ada pengaduan',
                  pesan: 'Kamu belum pernah mengirim pengaduan. Mulai dengan menulis laporan pertamamu.',
                }
          }
          aksiKosong={
            adaFilter ? (
              <button type="button" onClick={reset} className="btn btn-outline">
                <RotateCcw size={15} />
                Bersihkan Filter
              </button>
            ) : (
              <Link to="/siswa/buat" className="btn btn-primary">
                <FilePlus2 size={16} />
                Buat Pengaduan
              </Link>
            )
          }
        />
      </div>
    </div>
  );
}
