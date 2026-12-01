/**
 * Data contoh untuk demonstrasi tampilan (bukan bagian dari seed resmi).
 *   node scripts/demo.js tambah   → buat akun & pengaduan contoh
 *   node scripts/demo.js hapus    → hapus semua data contoh
 */
require('dotenv').config();

const bcrypt = require('bcryptjs');
const db = require('../src/config/db');

const USERNAME_CONTOH = ['budi.siswa', 'siti.rahma', 'andi.wijaya'];

const PENGADUAN = [
  ['budi.siswa', 'Fasilitas', 'Keran air lantai 2 rusak sejak Senin', 'Keran air di dekat kelas 8A menetes terus sejak hari Senin. Airnya menggenang di lantai dan membuat lorong basah.', 'selesai'],
  ['budi.siswa', 'Akademik', 'Proyektor kelas tidak menyala', 'Proyektor di kelas 9B tidak bisa dinyalakan saat jam pelajaran pertama, sehingga proses belajar terganggu.', 'diproses'],
  ['budi.siswa', 'Kebersihan', 'Tempat sampah kantin penuh', 'Tempat sampah di kantin tidak diangkut selama dua hari sehingga bau dan menarik lalat.', 'menunggu'],
  ['siti.rahma', 'Bullying', 'Pengusilan terjadi di area parkir', 'Saya melihat sekelompok siswa mengusili siswa kelas 7 di area parkir sepulang sekolah. Kejadian berulang tiga kali minggu ini.', 'diproses'],
  ['siti.rahma', 'Fasilitas', 'Lampu koridor belakang mati', 'Lampu di koridor belakang gedung C mati sejak pekan lalu sehingga gelap pada sore hari.', 'menunggu'],
  ['siti.rahma', 'Lainnya', 'Usulan perpanjangan jam perpustakaan', 'Mohon perpustakaan dibuka sampai pukul 16.30 agar siswa yang menunggu jemput bisa membaca.', 'selesai'],
  ['andi.wijaya', 'Akademik', 'Jadwal ujian praktikum bentrok', 'Jadwal ujian praktikum IPA bentrok dengan kegiatan ekstrakurikuler pada hari yang sama.', 'ditolak'],
  ['andi.wijaya', 'Kebersihan', 'Wastafel toilet lantai 1 tersumbat', 'Wastafel toilet lantai 1 tersumbat dan air meluap ke lantai sejak kemarin sore.', 'menunggu'],
  ['andi.wijaya', 'Fasilitas', 'Kursi kelas 7A banyak yang patah', 'Terdapat enam kursi yang patah di kelas 7A dan tidak layak dipakai duduk.', 'diproses'],
];

async function tambah() {
  const hash = await bcrypt.hash('siswa123', 10);
  const idUser = {};
  const akun = [
    ['Budi Santoso', 'budi.siswa'],
    ['Siti Rahma', 'siti.rahma'],
    ['Andi Wijaya', 'andi.wijaya'],
  ];

  for (const [nama, username] of akun) {
    // eslint-disable-next-line no-await-in-loop
    const ada = await db.queryOne('SELECT id FROM users WHERE username = ?', [username]);
    if (ada) {
      idUser[username] = ada.id;
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    const r = await db.query('INSERT INTO users (nama, username, password, role) VALUES (?, ?, ?, ?)', [
      nama, username, hash, 'siswa',
    ]);
    idUser[username] = r.insertId;
  }

  let nomorKe = 1;
  for (const [username, kategori, judul, isi, status] of PENGADUAN) {
    const kat = await db.queryOne('SELECT id FROM categories WHERE nama_kategori = ?', [kategori]);
    const ada = await db.queryOne('SELECT id FROM complaints WHERE judul = ?', [judul]);
    if (ada) continue;

    const t = new Date(Date.now() - nomorKe * 7 * 3600 * 1000);
    const ymd = `${t.getFullYear()}${String(t.getMonth() + 1).padStart(2, '0')}${String(t.getDate()).padStart(2, '0')}`;
    const nomor = `ADU-${ymd}-${String(1000 + nomorKe).slice(-4)}`;

    await db.query(
      'INSERT INTO complaints (nomor_pengaduan, user_id, category_id, judul, isi, tanggal, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nomor, idUser[username], kat.id, judul, isi, t, status]
    );
    nomorKe += 1;
  }

  console.log('Data contoh dibuat. Login siswa: budi.siswa / siswa123 (juga siti.rahma, andi.wijaya).');
}

async function hapus() {
  const daftar = await db.query(
    `SELECT u.id FROM users u WHERE u.username IN (?, ?, ?)`,
    USERNAME_CONTOH
  );
  const ids = daftar.map((u) => u.id);
  if (ids.length) {
    const tanda = ids.map(() => '?').join(',');
    await db.query(`DELETE FROM complaints WHERE user_id IN (${tanda})`, ids);
    await db.query(`DELETE FROM users WHERE id IN (${tanda})`, ids);
  }
  await db.query('DELETE FROM complaints WHERE user_id IN (0) AND tanggal < NOW()');
  console.log(`Data contoh dihapus (${ids.length} akun).`);
}

const perintah = process.argv[2];
(perintah === 'hapus' ? hapus() : tambah())
  .then(() => process.exit(0))
  .catch((e) => {
    console.error('Gagal:', e.message);
    process.exit(1);
  });
