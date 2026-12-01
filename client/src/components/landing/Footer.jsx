import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Clock, Instagram, Youtube } from 'lucide-react';
import Logo from '../Logo.jsx';

const TAUTAN = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Kategori Pengaduan', href: '#kategori' },
  { label: 'Alur Penanganan', href: '#alur' },
  { label: 'Statistik', href: '#statistik' },
];

const LAYANAN = [
  { label: 'Masuk ke Akun', to: '/login' },
  { label: 'Daftar Akun Siswa', to: '/register' },
];

export default function Footer({ totalPengaduan = 0, totalKategori = 0 }) {
  const tahun = new Date().getFullYear();

  return (
    <footer className="bg-navy-950 text-white">
      <div className="container-x py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Logo size={38} theme="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              Kanal resmi penyampaian pengaduan dan aspirasi sekolah — transparan, terlacak, dan
              ditindaklanjuti oleh pihak sekolah.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="#beranda"
                aria-label="Instagram SuaraSiswa"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white/70 transition hover:border-accent-light hover:bg-white/10 hover:text-white"
              >
                <Instagram size={18} />
              </a>
              <a
                href="#beranda"
                aria-label="Youtube SuaraSiswa"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white/70 transition hover:border-accent-light hover:bg-white/10 hover:text-white"
              >
                <Youtube size={18} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Navigasi</h3>
            <ul className="mt-5 space-y-3">
              {TAUTAN.map((t) => (
                <li key={t.label}>
                  <a
                    href={t.href}
                    className="text-sm text-white/55 transition hover:text-accent-light"
                  >
                    {t.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Layanan</h3>
            <ul className="mt-5 space-y-3">
              {LAYANAN.map((t) => (
                <li key={t.label}>
                  <Link
                    to={t.to}
                    className="text-sm text-white/55 transition hover:text-accent-light"
                  >
                    {t.label}
                  </Link>
                </li>
              ))}
              <li>
                <span className="text-sm text-white/55">
                  Total pengaduan: <span className="font-bold text-white">{totalPengaduan}</span>
                </span>
              </li>
              <li>
                <span className="text-sm text-white/55">
                  Kategori tersedia: <span className="font-bold text-white">{totalKategori}</span>
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Hubungi Kami</h3>
            <ul className="mt-5 space-y-4 text-sm text-white/55">
              <li className="flex items-start gap-3">
                <MapPin size={17} className="mt-0.5 shrink-0 text-accent-light" />
                <span>Jl. Pendidikan No. 12, Kota Nusantara, Indonesia</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={17} className="mt-0.5 shrink-0 text-accent-light" />
                <span>(021) 555-0199</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail size={17} className="mt-0.5 shrink-0 text-accent-light" />
                <span>suara@sekolah.sch.id</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock size={17} className="mt-0.5 shrink-0 text-accent-light" />
                <span>Senin – Jumat, 07.00 – 16.00 WIB</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 sm:flex-row">
          <p className="text-xs text-white/45">
            © {tahun} SuaraSiswa — Sistem Pengaduan Sekolah. Seluruh hak cipta dilindungi.
          </p>
          <p className="text-xs text-white/40">
            Foto hero: Wikimedia Commons (CC0). Dibuat untuk lingkungan pendidikan.
          </p>
        </div>
      </div>
    </footer>
  );
}
