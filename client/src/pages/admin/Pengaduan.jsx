import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, RotateCcw, Tag } from 'lucide-react';
import api from '../../api/axios';
import ComplaintTable from '../../components/ComplaintTable.jsx';
import { STATUS_LIST, statusInfo } from '../../utils/status';

const FILTER_STATUS = [{ value: '', label: 'Semua Status' }].concat(
  STATUS_LIST.map((s) => ({ value: s, label: statusInfo(s).label }))
);

export default function AdminPengaduan() {
  const [items, setItems] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [memuat, setMemuat] = useState(true);

  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [kategoriId, setKategoriId] = useState('');
  const [terpakai, setTerpakai] = useState({ q: '', status: '', category_id: '' });

  useEffect(() => {
    api
      .get('/public/categories')
      .then((res) => setKategori(res.data.data || []))
      .catch(() => setKategori([]));
  }, []);

  const params = useMemo(() => {
    const p = {};
    if (terpakai.q) p.q = terpakai.q;
    if (terpakai.status) p.status = terpakai.status;
    if (terpakai.category_id) p.category_id = terpakai.category_id;
    return p;
  }, [terpakai]);

  useEffect(() => {
    let hidup = true;
    setMemuat(true);
    api
      .get('/complaints', { params })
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
  }, [params]);

  const cari = (e) => {
    e.preventDefault();
    setTerpakai({ q: q.trim(), status, category_id: kategoriId });
  };

  const ubahStatus = (nilai) => {
    setStatus(nilai);
    setTerpakai((p) => ({ ...p, status: nilai }));
  };

  const ubahKategori = (nilai) => {
    setKategoriId(nilai);
    setTerpakai((p) => ({ ...p, category_id: nilai }));
  };

  const reset = () => {
    setQ('');
    setStatus('');
    setKategoriId('');
    setTerpakai({ q: '', status: '', category_id: '' });
  };

  const adaFilter = Boolean(terpakai.q || terpakai.status || terpakai.category_id);
  const namaKategori =
    kategori.find((k) => String(k.id) === String(terpakai.category_id))?.nama_kategori || '';

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Semua Pengaduan
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/55">
          Cari, saring, dan telusuri seluruh laporan yang masuk dari siswa. Klik satu baris untuk
          melihat detail dan mengubah status.
        </p>
      </motion.div>

      <div className="card overflow-hidden">
        <form
          onSubmit={cari}
          className="flex flex-col gap-3 border-b border-navy/[0.07] p-5 xl:flex-row xl:items-center"
        >
          <div className="relative flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/35"
            />
            <input
              type="search"
              className="input pl-11"
              placeholder="Cari nomor, judul, isi, atau nama pelapor..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Cari pengaduan"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="relative sm:w-48">
              <SlidersHorizontal
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/35"
              />
              <select
                className="input pl-11"
                value={status}
                onChange={(e) => ubahStatus(e.target.value)}
                aria-label="Filter status"
              >
                {FILTER_STATUS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative sm:w-48">
              <Tag
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/35"
              />
              <select
                className="input pl-11"
                value={kategoriId}
                onChange={(e) => ubahKategori(e.target.value)}
                aria-label="Filter kategori"
              >
                <option value="">Semua Kategori</option>
                {kategori.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama_kategori}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary flex-1 xl:flex-none">
              Terapkan
            </button>
            <button
              type="button"
              onClick={reset}
              className="btn btn-outline flex-1 xl:flex-none"
              disabled={!adaFilter}
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy/[0.07] bg-navy-50/40 px-5 py-3">
          <p className="text-xs font-semibold text-navy/55">
            Menampilkan <span className="text-navy">{items.length}</span> pengaduan
            {adaFilter ? ' sesuai filter yang dipilih' : ''}.
          </p>
          {adaFilter && (
            <div className="flex flex-wrap gap-2 text-xs">
              {terpakai.q && (
                <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-accent ring-1 ring-navy/10">
                  Kata kunci: {terpakai.q}
                </span>
              )}
              {terpakai.status && (
                <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-accent ring-1 ring-navy/10">
                  Status: {statusInfo(terpakai.status).label}
                </span>
              )}
              {namaKategori && (
                <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-accent ring-1 ring-navy/10">
                  Kategori: {namaKategori}
                </span>
              )}
            </div>
          )}
        </div>

        <ComplaintTable
          items={items}
          memuat={memuat}
          tampilkanPengguna
          prefix="/admin/pengaduan"
          kosong={
            adaFilter
              ? {
                  judul: 'Tidak ada hasil',
                  pesan: 'Tidak ada pengaduan yang cocok dengan kata kunci atau filter yang dipilih.',
                }
              : {
                  judul: 'Belum ada pengaduan',
                  pesan: 'Belum ada laporan yang masuk dari siswa.',
                }
          }
          aksiKosong={
            adaFilter && (
              <button type="button" onClick={reset} className="btn btn-outline">
                <RotateCcw size={15} />
                Bersihkan Filter
              </button>
            )
          }
        />
      </div>
    </div>
  );
}
