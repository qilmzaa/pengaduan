import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ClipboardCheck, RefreshCw } from 'lucide-react';
import api, { pesanError } from '../../api/axios';
import ComplaintTable from '../../components/ComplaintTable.jsx';

export default function PetugasDashboard() {
  const [items, setItems] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let hidup = true;
    setMemuat(true);
    setGalat('');
    api
      .get('/complaints')
      .then((res) => {
        if (hidup) setItems(res.data.data || []);
      })
      .catch((err) => {
        if (hidup) setGalat(pesanError(err, 'Antrean pengaduan gagal dimuat.'));
      })
      .finally(() => {
        if (hidup) setMemuat(false);
      });
    return () => {
      hidup = false;
    };
  }, [refresh]);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-sm font-medium text-accent">Pemeriksaan laporan masuk</p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Verifikasi Pengaduan
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/55">
          Periksa isi laporan, lalu tentukan apakah pengaduan diterima untuk ditindaklanjuti atau
          ditolak.
        </p>
      </motion.div>

      <section className="card overflow-hidden" aria-labelledby="antrean-title">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy/[0.07] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <ClipboardCheck size={19} />
            </span>
            <div>
              <h2 id="antrean-title" className="text-sm font-bold text-navy">
                Menunggu Verifikasi
              </h2>
              {!memuat && !galat && (
                <p className="mt-0.5 text-xs text-navy/50">{items.length} pengaduan dalam antrean</p>
              )}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-outline px-3 py-2 text-xs"
            onClick={() => setRefresh((nilai) => nilai + 1)}
            disabled={memuat}
          >
            <RefreshCw size={14} className={memuat ? 'animate-spin' : ''} />
            Muat Ulang
          </button>
        </div>

        {galat ? (
          <div className="p-6 text-center">
            <p role="alert" className="text-sm font-medium text-red-700">{galat}</p>
            <button
              type="button"
              onClick={() => setRefresh((nilai) => nilai + 1)}
              className="btn btn-outline mt-4"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <ComplaintTable
            items={items}
            memuat={memuat}
            tampilkanPengguna
            prefix="/petugas/pengaduan"
            kosong={{
              judul: 'Antrean sudah kosong',
              pesan: 'Semua pengaduan telah diverifikasi. Pengaduan baru akan muncul di sini.',
            }}
          />
        )}
      </section>
    </div>
  );
}
