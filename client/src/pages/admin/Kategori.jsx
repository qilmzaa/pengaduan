import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Tag, RefreshCw } from 'lucide-react';
import api, { pesanError } from '../../api/axios';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { Skeleton, EmptyState } from '../../components/ui/primitives.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ikonKategori } from '../../components/landing/KategoriSection.jsx';

export default function AdminKategori() {
  const [items, setItems] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [nama, setNama] = useState('');
  const [editId, setEditId] = useState(null);
  const [editNama, setEditNama] = useState('');
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState('');
  const [dialog, setDialog] = useState(null);
  const { sukses, gagal } = useToast();

  const muat = () => {
    setMemuat(true);
    api
      .get('/categories')
      .then((res) => setItems(res.data.data || []))
      .catch((err) => gagal(pesanError(err, 'Daftar kategori gagal dimuat.')))
      .finally(() => setMemuat(false));
  };

  useEffect(muat, []);

  const tambah = async (e) => {
    e.preventDefault();
    setGalat('');
    if (!nama.trim()) {
      setGalat('Nama kategori wajib diisi.');
      return;
    }
    setProses(true);
    try {
      const res = await api.post('/categories', { nama_kategori: nama.trim() });
      sukses(res.data.message);
      setNama('');
      muat();
    } catch (err) {
      const pesan = pesanError(err, 'Gagal menambahkan kategori.');
      setGalat(pesan);
      gagal(pesan);
    } finally {
      setProses(false);
    }
  };

  const mulaiEdit = (item) => {
    setEditId(item.id);
    setEditNama(item.nama_kategori);
    setGalat('');
  };

  const simpanEdit = async (e) => {
    e.preventDefault();
    if (!editNama.trim()) {
      setGalat('Nama kategori wajib diisi.');
      return;
    }
    setProses(true);
    try {
      const res = await api.put(`/categories/${editId}`, { nama_kategori: editNama.trim() });
      sukses(res.data.message);
      setEditId(null);
      setEditNama('');
      muat();
    } catch (err) {
      const pesan = pesanError(err, 'Gagal memperbarui kategori.');
      setGalat(pesan);
      gagal(pesan);
    } finally {
      setProses(false);
    }
  };

  const hapus = async () => {
    setProses(true);
    try {
      const res = await api.delete(`/categories/${dialog.id}`);
      sukses(res.data.message);
      muat();
    } catch (err) {
      gagal(pesanError(err, 'Gagal menghapus kategori.'));
    } finally {
      setProses(false);
      setDialog(null);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Kelola Kategori
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/55">
          Kategori memudahkan pengelompokan laporan siswa. Kategori yang sudah dipakai pengaduan
          tidak dapat dihapus.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.form
          onSubmit={tambah}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06 }}
          className="card h-fit p-6 lg:col-span-1"
          noValidate
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-accent">
            <Plus size={20} />
          </span>
          <h2 className="mt-4 text-base font-bold text-navy">Tambah Kategori</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-navy/50">
            Masukkan nama kategori baru, misalnya “Kesiswaan”.
          </p>

          {galat && !editId && (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700">
              {galat}
            </p>
          )}

          <label htmlFor="nama_kategori" className="label mt-5">
            Nama Kategori
          </label>
          <input
            id="nama_kategori"
            className="input"
            placeholder="mis. Kesiswaan"
            maxLength={100}
            value={nama}
            onChange={(e) => setNama(e.target.value)}
          />
          <button type="submit" className="btn btn-primary mt-4 w-full" disabled={proses}>
            {proses ? 'Menyimpan...' : <><Plus size={16} /> Tambah Kategori</>}
          </button>
        </motion.form>

        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between gap-4 border-b border-navy/[0.07] px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-navy">Daftar Kategori</h2>
              <p className="mt-0.5 text-xs text-navy/50">
                {items.length} kategori terdaftar di sistem.
              </p>
            </div>
            <button
              type="button"
              onClick={muat}
              className="btn btn-outline px-3 py-2 text-xs"
              disabled={memuat}
            >
              <RefreshCw size={14} className={memuat ? 'animate-spin' : ''} />
              Muat Ulang
            </button>
          </div>

          {memuat ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-xl" />
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="ml-auto h-9 w-24" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={Tag}
              title="Belum ada kategori"
              description="Tambahkan kategori pertama agar siswa dapat mengirim pengaduan."
            />
          ) : (
            <ul className="divide-y divide-navy/[0.07]">
              {items.map((item) => {
                const Icon = ikonKategori(item.nama_kategori);
                const sedangEdit = editId === item.id;
                return (
                  <li key={item.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-accent">
                      <Icon size={18} />
                    </span>

                    {sedangEdit ? (
                      <form onSubmit={simpanEdit} className="flex flex-1 flex-wrap gap-3">
                        <input
                          className="input flex-1 min-w-[180px] py-2.5"
                          value={editNama}
                          onChange={(e) => setEditNama(e.target.value)}
                          maxLength={100}
                          autoFocus
                          aria-label="Nama kategori baru"
                        />
                        <div className="flex gap-2">
                          <button type="submit" className="btn btn-primary px-4 py-2.5 text-xs" disabled={proses}>
                            Simpan
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline px-4 py-2.5 text-xs"
                            onClick={() => {
                              setEditId(null);
                              setGalat('');
                            }}
                          >
                            Batal
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-navy">{item.nama_kategori}</p>
                          <p className="mt-0.5 text-xs text-navy/50">
                            {Number(item.jumlah_pengaduan)} pengaduan terkait
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => mulaiEdit(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-navy/10 bg-white px-3 py-2 text-xs font-semibold text-navy transition hover:bg-navy-50"
                          >
                            <Pencil size={14} />
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => setDialog(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                            Hapus
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(dialog)}
        title={Number(dialog?.jumlah_pengaduan) > 0 ? 'Kategori masih dipakai' : 'Hapus kategori ini?'}
        message={
          Number(dialog?.jumlah_pengaduan) > 0
            ? `Kategori "${dialog?.nama_kategori}" sedang dipakai oleh ${dialog?.jumlah_pengaduan} pengaduan sehingga tidak dapat dihapus. Pindahkan atau selesaikan laporan tersebut terlebih dahulu.`
            : 'Kategori yang dihapus tidak dapat dikembalikan. Pastikan kategori ini memang tidak diperlukan lagi.'
        }
        detail={dialog ? `Kategori: ${dialog.nama_kategori}` : ''}
        confirmLabel={Number(dialog?.jumlah_pengaduan) > 0 ? 'Mengerti' : 'Ya, hapus'}
        loading={proses}
        onCancel={() => setDialog(null)}
        onConfirm={() => (Number(dialog?.jumlah_pengaduan) > 0 ? setDialog(null) : hapus())}
      />
    </div>
  );
}
