import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ButtonLoading } from '../components/ui/primitives.jsx';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [lihat, setLihat] = useState(false);
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState('');

  const { login } = useAuth();
  const { sukses } = useToast();
  const navigate = useNavigate();
  const lokasi = useLocation();

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const kirim = async (e) => {
    e.preventDefault();
    setGalat('');

    if (!form.username.trim() || !form.password) {
      setGalat('Username dan password wajib diisi.');
      return;
    }

    setProses(true);
    const hasil = await login(form.username.trim(), form.password);
    setProses(false);

    if (!hasil.ok) {
      setGalat(hasil.message);
      return;
    }

    sukses(hasil.message);
    const dashboard = hasil.user.role === 'admin'
      ? '/admin'
      : hasil.user.role === 'petugas'
        ? '/petugas'
        : '/siswa';
    const tujuan = lokasi.state?.dari || dashboard;
    navigate(tujuan, { replace: true });
  };

  return (
    <AuthShell
      judul="Masuk ke Akun"
      subjudul="Gunakan akun yang terdaftar untuk mengirim dan memantau pengaduan."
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
          <label htmlFor="username" className="label">
            Username
          </label>
          <input
            id="username"
            name="username"
            className="input"
            placeholder="mis. budi.siswa"
            autoComplete="username"
            value={form.username}
            onChange={ubah}
          />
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
              placeholder="Masukkan password"
              autoComplete="current-password"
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

        <button type="submit" className="btn btn-primary w-full py-3.5" disabled={proses}>
          {proses ? <ButtonLoading label="Memeriksa..." /> : <><LogIn size={17} /> Masuk</>}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-navy/55">
        Belum punya akun?{' '}
        <Link to="/register" className="font-bold text-accent hover:text-navy">
          Daftar sebagai siswa
        </Link>
      </p>
    </AuthShell>
  );
}
