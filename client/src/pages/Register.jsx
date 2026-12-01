import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ButtonLoading } from '../components/ui/primitives.jsx';

const AWAL = { nama: '', username: '', password: '', ulangi: '' };

export default function Register() {
  const [form, setForm] = useState(AWAL);
  const [lihat, setLihat] = useState(false);
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState('');

  const { register } = useAuth();
  const { sukses } = useToast();
  const navigate = useNavigate();

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const kirim = async (e) => {
    e.preventDefault();
    setGalat('');

    if (!form.nama.trim() || !form.username.trim() || !form.password) {
      setGalat('Semua kolom wajib diisi.');
      return;
    }
    if (form.username.trim().length < 4) {
      setGalat('Username minimal 4 karakter.');
      return;
    }
    if (form.password.length < 6) {
      setGalat('Password minimal 6 karakter.');
      return;
    }
    if (form.password !== form.ulangi) {
      setGalat('Konfirmasi password tidak sama dengan password.');
      return;
    }

    setProses(true);
    const hasil = await register({
      nama: form.nama.trim(),
      username: form.username.trim(),
      password: form.password,
    });
    setProses(false);

    if (!hasil.ok) {
      setGalat(hasil.message);
      return;
    }

    sukses(hasil.message);
    navigate('/siswa', { replace: true });
  };

  return (
    <AuthShell
      judul="Daftar Akun Siswa"
      subjudul="Akun baru otomatis berperan siswa dan dapat langsung mengirim pengaduan."
    >
      <form onSubmit={kirim} className="space-y-5" noValidate>
        {galat && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {galat}
          </div>
        )}

        <div>
          <label htmlFor="nama" className="label">
            Nama Lengkap
          </label>
          <input
            id="nama"
            name="nama"
            className="input"
            placeholder="mis. Budi Santoso"
            autoComplete="name"
            value={form.nama}
            onChange={ubah}
          />
        </div>

        <div>
          <label htmlFor="username" className="label">
            Username
          </label>
          <input
            id="username"
            name="username"
            className="input"
            placeholder="minimal 4 karakter, huruf kecil"
            autoComplete="username"
            value={form.username}
            onChange={ubah}
          />
          <p className="mt-1.5 text-xs text-navy/45">
            Username bersifat unik dan digunakan untuk masuk ke akun.
          </p>
        </div>

        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={lihat ? 'text' : 'password'}
              className="input pr-12"
              placeholder="minimal 6 karakter"
              autoComplete="new-password"
              value={form.password}
              onChange={ubah}
            />
            <button
              type="button"
              onClick={() => setLihat((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-navy/40 transition hover:bg-navy/5 hover:text-navy"
              aria-label={lihat ? 'Sembunyikan password' : 'Tampilkan password'}
            >
              {lihat ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="ulangi" className="label">
            Ulangi Password
          </label>
          <input
            id="ulangi"
            name="ulangi"
            type={lihat ? 'text' : 'password'}
            className="input"
            placeholder="ketik ulang password"
            autoComplete="new-password"
            value={form.ulangi}
            onChange={ubah}
          />
        </div>

        <button type="submit" className="btn btn-primary w-full py-3.5" disabled={proses}>
          {proses ? <ButtonLoading label="Mendaftarkan..." /> : <><UserPlus size={17} /> Daftar Sekarang</>}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-navy/55">
        Sudah punya akun?{' '}
        <Link to="/login" className="font-bold text-accent hover:text-navy">
          Masuk di sini
        </Link>
      </p>
    </AuthShell>
  );
}
