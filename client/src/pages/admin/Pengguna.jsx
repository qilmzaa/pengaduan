import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  UserPlus,
  Pencil,
  Trash2,
  RefreshCw,
  ShieldCheck,
  GraduationCap,
  ClipboardCheck,
} from 'lucide-react';
import api, { pesanError } from '../../api/axios';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { Skeleton, EmptyState } from '../../components/ui/primitives.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const AWAL = { nama: '', username: '', password: '', role: 'siswa' };
const ROLE_LABEL = { admin: 'Admin', petugas: 'Petugas', siswa: 'Siswa' };
const ROLE_STYLE = {
  admin: 'bg-navy-50 text-navy ring-navy-100',
  petugas: 'bg-amber-50 text-amber-700 ring-amber-200',
  siswa: 'bg-accent-soft text-accent ring-accent/20',
};
const ROLE_ICON = { admin: ShieldCheck, petugas: ClipboardCheck, siswa: GraduationCap };

export default function AdminPengguna() {
  const [items, setItems] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState({ q: '', role: '' });
  const { sukses, gagal } = useToast();
  const { user: saya } = useAuth();

  const [form, setForm] = useState(AWAL);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState('');
  const [dialog, setDialog] = useState(null);

  const params = useMemo(() => {
    const p = {};
    if (filter.q) p.q = filter.q;
    if (filter.role) p.role = filter.role;
    return p;
  }, [filter]);

  const muat = () => {
    setMemuat(true);
    api
      .get('/users', { params })
      .then((res) => setItems(res.data.data || []))
      .catch((err) => gagal(pesanError(err, 'Daftar pengguna gagal dimuat.')))
      .finally(() => setMemuat(false));
  };

  useEffect(muat, [params]);

  const bukaTambah = () => {
    setEditId(null);
    setForm(AWAL);
    setGalat('');
    setModal(true);
  };

  const bukaEdit = (item) => {
    setEditId(item.id);
    setForm({ nama: item.nama, username: item.username, password: '', role: item.role });
    setGalat('');
    setModal(true);
  };

  const tutupModal = () => {
    setModal(false);
    setGalat('');
    setEditId(null);
  };

  const simpan = async (e) => {
    e.preventDefault();
    setGalat('');

    if (!form.nama.trim()) return setGalat('Nama wajib diisi.');
    if (!form.username.trim()) return setGalat('Username wajib diisi.');
    if (form.username.trim().length < 4) return setGalat('Username minimal 4 karakter.');
    if (!editId && form.password.length < 6) return setGalat('Password minimal 6 karakter.');
    if (editId && form.password && form.password.length < 6)
      return setGalat('Password baru minimal 6 karakter.');

    setProses(true);
    try {
      if (editId) {
        const res = await api.put(`/users/${editId}`, {
          nama: form.nama.trim(),
          username: form.username.trim(),
          role: form.role,
        });
        if (form.password) {
          await api.patch(`/users/${editId}/password`, { password: form.password });
        }
        sukses(res.data.message);
      } else {
        const res = await api.post('/users', {
          nama: form.nama.trim(),
          username: form.username.trim(),
          password: form.password,
          role: form.role,
        });
        sukses(res.data.message);
      }
      tutupModal();
      muat();
    } catch (err) {
      const pesan = pesanError(err, 'Gagal menyimpan pengguna.');
      setGalat(pesan);
      gagal(pesan);
    } finally {
      setProses(false);
    }
  };

  const hapus = async () => {
    setProses(true);
    try {
      const res = await api.delete(`/users/${dialog.id}`);
      sukses(res.data.message);
      muat();
    } catch (err) {
      gagal(pesanError(err, 'Gagal menghapus pengguna.'));
    } finally {
      setProses(false);
      setDialog(null);
    }
  };

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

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
            Kelola Pengguna
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/55">
            Tambah, ubah, atau hapus akun siswa, petugas, dan admin yang berhak mengakses sistem.
          </p>
        </div>
        <button type="button" onClick={bukaTambah} className="btn btn-primary shrink-0">
          <UserPlus size={17} />
          Tambah Pengguna
        </button>
      </motion.div>

      <div className="card overflow-hidden">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFilter((f) => ({ ...f, q: q.trim() }));
          }}
          className="flex flex-col gap-3 border-b border-navy/[0.07] p-5 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/35"
            />
            <input
              type="search"
              className="input pl-11"
              placeholder="Cari nama atau username..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Cari pengguna"
            />
          </div>

          <select
            className="input sm:w-48"
            value={filter.role}
            onChange={(e) => setFilter((f) => ({ ...f, role: e.target.value }))}
            aria-label="Filter peran"
          >
            <option value="">Semua Peran</option>
            <option value="admin">Admin</option>
            <option value="petugas">Petugas</option>
            <option value="siswa">Siswa</option>
          </select>

          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary flex-1 sm:flex-none">
              Terapkan
            </button>
            <button
              type="button"
              className="btn btn-outline flex-1 sm:flex-none"
              disabled={memuat}
              onClick={muat}
            >
              <RefreshCw size={15} className={memuat ? 'animate-spin' : ''} />
              Muat Ulang
            </button>
          </div>
        </form>

        {memuat ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-4 w-44" />
                <Skeleton className="ml-auto h-9 w-28" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={UserPlus}
            title="Tidak ada pengguna"
            description="Belum ada pengguna yang cocok dengan pencarian atau filter peran yang dipilih."
            action={
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setQ('');
                  setFilter({ q: '', role: '' });
                }}
              >
                Bersihkan Filter
              </button>
            }
          />
        ) : (
          <ul className="divide-y divide-navy/[0.07]">
            {items.map((item) => {
              const IkonPeran = ROLE_ICON[item.role] || GraduationCap;
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${
                      item.role === 'admin' ? 'bg-navy' : item.role === 'petugas' ? 'bg-amber-500' : 'bg-accent'
                    }`}
                  >
                    {String(item.nama || '?').charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-navy">
                      {item.nama}
                      {item.id === saya?.id && (
                        <span className="ml-2 text-xs font-semibold text-accent">(Anda)</span>
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-navy/50">
                      @{item.username} • {item.jumlah_pengaduan} pengaduan
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                      ROLE_STYLE[item.role] || ROLE_STYLE.siswa
                    }`}
                  >
                    <IkonPeran size={13} />
                    {ROLE_LABEL[item.role] || ROLE_LABEL.siswa}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => bukaEdit(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-navy/10 bg-white px-3 py-2 text-xs font-semibold text-navy transition hover:bg-navy-50"
                    >
                      <Pencil size={14} />
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDialog(item)}
                      disabled={item.id === saya?.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={14} />
                      Hapus
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-navy-950/55 backdrop-blur-sm" onClick={tutupModal} />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift sm:p-7"
          >
            <h3 className="text-lg font-extrabold text-navy">
              {editId ? 'Ubah Pengguna' : 'Tambah Pengguna'}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-navy/50">
              {editId
                ? 'Kosongkan kolom password bila tidak ingin mengubahnya.'
                : 'Pengguna baru dapat langsung masuk dengan username dan password yang dibuat.'}
            </p>

            <form onSubmit={simpan} className="mt-5 space-y-4" noValidate>
              {galat && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700">
                  {galat}
                </p>
              )}

              <div>
                <label htmlFor="u-nama" className="label">
                  Nama Lengkap
                </label>
                <input
                  id="u-nama"
                  name="nama"
                  className="input"
                  value={form.nama}
                  onChange={ubah}
                  placeholder="mis. Siti Rahma"
                />
              </div>

              <div>
                <label htmlFor="u-username" className="label">
                  Username
                </label>
                <input
                  id="u-username"
                  name="username"
                  className="input"
                  value={form.username}
                  onChange={ubah}
                  placeholder="minimal 4 karakter"
                />
              </div>

              <div>
                <label htmlFor="u-password" className="label">
                  {editId ? 'Password Baru (opsional)' : 'Password'}
                </label>
                <input
                  id="u-password"
                  name="password"
                  type="password"
                  className="input"
                  value={form.password}
                  onChange={ubah}
                  placeholder="minimal 6 karakter"
                  autoComplete="new-password"
                />
              </div>

              <div>
                <label htmlFor="u-role" className="label">
                  Peran
                </label>
                <select
                  id="u-role"
                  name="role"
                  className="input"
                  value={form.role}
                  onChange={ubah}
                >
                  <option value="siswa">Siswa</option>
                  <option value="petugas">Petugas</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-navy/[0.07] pt-5 sm:flex-row sm:justify-end">
                <button type="button" className="btn btn-outline" onClick={tutupModal}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={proses}>
                  {proses ? 'Menyimpan...' : editId ? 'Simpan Perubahan' : 'Tambah Pengguna'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(dialog)}
        title="Hapus pengguna ini?"
        message={
          Number(dialog?.jumlah_pengaduan) > 0
            ? `Pengguna "${dialog?.nama}" memiliki ${dialog?.jumlah_pengaduan} pengaduan sehingga tidak dapat dihapus dari sistem.`
            : 'Akun yang dihapus tidak dapat dikembalikan dan pengguna tidak akan bisa masuk lagi.'
        }
        detail={dialog ? `${dialog.nama} (@${dialog.username})` : ''}
        confirmLabel={Number(dialog?.jumlah_pengaduan) > 0 ? 'Mengerti' : 'Ya, hapus'}
        loading={proses}
        onCancel={() => setDialog(null)}
        onConfirm={() => (Number(dialog?.jumlah_pengaduan) > 0 ? setDialog(null) : hapus())}
      />
    </div>
  );
}
