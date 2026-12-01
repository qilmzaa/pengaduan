import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Send, Info, ArrowLeft, Sparkles } from 'lucide-react';
import api, { pesanError } from '../../api/axios';
import { ikonKategori } from '../../components/landing/KategoriSection.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ButtonLoading } from '../../components/ui/primitives.jsx';

const AWAL = { category_id: '', judul: '', isi: '' };

const TIPS = [
  'Sebutkan lokasi kejadian selengkap mungkin, misalnya gedung atau nomor ruang.',
  'Tulis fakta secara singkat dan jelas tanpa menyertakan kata kasar.',
  'Lampirkan tanggal kejadian bila peristiwa sudah berlalu.',
];

export default function SiswaBuat() {
  const [kategori, setKategori] = useState([]);
  const [form, setForm] = useState(AWAL);
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState('');
  const { sukses, gagal } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/public/categories')
      .then((res) => setKategori(res.data.data || []))
      .catch(() => setKategori([]));
  }, []);

  const ubah = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const kirim = async (e) => {
    e.preventDefault();
    setGalat('');

    if (!form.category_id) {
      setGalat('Silakan pilih kategori pengaduan.');
      return;
    }
    if (!form.judul.trim()) {
      setGalat('Judul pengaduan wajib diisi.');
      return;
    }
    if (form.judul.trim().length < 8) {
      setGalat('Judul minimal 8 karakter agar mudah dipahami.');
      return;
    }
    if (form.isi.trim().length < 20) {
      setGalat('Isi pengaduan minimal 20 karakter. Jelaskan masalahnya selengkap mungkin.');
      return;
    }

    setProses(true);
    try {
      const res = await api.post('/complaints', {
        category_id: Number(form.category_id),
        judul: form.judul.trim(),
        isi: form.isi.trim(),
      });
      sukses(res.data.message);
      navigate(`/siswa/pengaduan/${res.data.data.id}`, { replace: true });
    } catch (err) {
      const pesan = pesanError(err, 'Pengaduan gagal dikirim. Silakan coba lagi.');
      setGalat(pesan);
      gagal(pesan);
    } finally {
      setProses(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/siswa"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy/55 transition hover:text-navy"
          >
            <ArrowLeft size={15} />
            Kembali ke dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Tulis Pengaduan Baru
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/55">
            Sampaikan masalah atau aspirasimu dengan jelas. Laporan akan langsung tercatat dan
            masuk ke antrean peninjauan pihak sekolah.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="card p-6 sm:p-7 lg:col-span-2"
        >
          <form onSubmit={kirim} className="space-y-6" noValidate>
            {galat && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
              >
                {galat}
              </div>
            )}

            <div>
              <label htmlFor="category_id" className="label">
                Kategori Pengaduan <span className="text-red-500">*</span>
              </label>
              <select
                id="category_id"
                name="category_id"
                className="input appearance-none bg-white"
                value={form.category_id}
                onChange={ubah}
              >
                <option value="">— Pilih kategori —</option>
                {kategori.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama_kategori}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="judul" className="label">
                Judul Pengaduan <span className="text-red-500">*</span>
              </label>
              <input
                id="judul"
                name="judul"
                className="input"
                placeholder="mis. Keran air di lantai 2 rusak sejak Senin"
                maxLength={150}
                value={form.judul}
                onChange={ubah}
              />
              <p className="mt-1.5 text-right text-xs text-navy/40">{form.judul.length}/150</p>
            </div>

            <div>
              <label htmlFor="isi" className="label">
                Isi Pengaduan <span className="text-red-500">*</span>
              </label>
              <textarea
                id="isi"
                name="isi"
                rows={7}
                className="input resize-y"
                placeholder="Jelaskan kronologi, lokasi kejadian, dan dampak yang kamu alami..."
                value={form.isi}
                onChange={ubah}
              />
              <p className="mt-1.5 text-right text-xs text-navy/40">{form.isi.length}/5000</p>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-navy/[0.07] pt-6 sm:flex-row sm:justify-end">
              <Link to="/siswa" className="btn btn-outline">
                Batal
              </Link>
              <button type="submit" className="btn btn-primary px-7" disabled={proses}>
                {proses ? <ButtonLoading label="Mengirim..." /> : <><Send size={17} /> Kirim Pengaduan</>}
              </button>
            </div>
          </form>
        </motion.div>

        <motion.aside
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="space-y-5"
        >
          <div className="rounded-2xl border border-accent/15 bg-accent-soft p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-accent shadow-card">
              <Info size={19} />
            </span>
            <h2 className="mt-4 text-sm font-bold uppercase tracking-wider text-navy">
              Sebelum Mengirim
            </h2>
            <ul className="mt-4 space-y-3">
              {TIPS.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-sm leading-relaxed text-navy/65">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-navy p-6 text-white">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-accent-light">
              <Sparkles size={19} />
            </span>
            <p className="mt-4 text-sm font-bold">Kerahasiaan terjamin</p>
            <p className="mt-2 text-xs leading-relaxed text-white/60">
              Isi pengaduan hanya terlihat olehmu dan pihak sekolah yang berwenang. Nomor
              pengaduan dibuat otomatis sebagai bukti penerimaan.
            </p>
          </div>

          {kategori.length > 0 && (
            <div className="rounded-2xl bg-white p-6 ring-1 ring-navy/10">
              <h2 className="text-sm font-bold uppercase tracking-wider text-navy">Kategori</h2>
              <ul className="mt-4 space-y-3">
                {kategori.map((k) => {
                  const Icon = ikonKategori(k.nama_kategori);
                  return (
                    <li key={k.id} className="flex items-center gap-3 text-sm text-navy/70">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-accent">
                        <Icon size={16} />
                      </span>
                      {k.nama_kategori}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </motion.aside>
      </div>
    </div>
  );
}
