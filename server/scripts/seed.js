/**
 * Script seed:
 *  - Membuat 1 akun admin (kredensial diambil dari file .env)
 *  - Membuat kategori awal bila belum ada
 *
 * Jalankan:  npm run seed
 */
require('dotenv').config();

const bcrypt = require('bcryptjs');
const db = require('../src/config/db');
const env = require('../src/config/env');

const KATEGORI_AWAL = ['Fasilitas', 'Akademik', 'Bullying', 'Kebersihan', 'Lainnya'];

async function main() {
  console.log('Menjalankan seed database...');

  // 1. Kategori awal
  let tambahKategori = 0;
  for (const nama of KATEGORI_AWAL) {
    // eslint-disable-next-line no-await-in-loop
    const ada = await db.queryOne('SELECT id FROM categories WHERE nama_kategori = ?', [nama]);
    if (!ada) {
      // eslint-disable-next-line no-await-in-loop
      await db.query('INSERT INTO categories (nama_kategori) VALUES (?)', [nama]);
      tambahKategori += 1;
    }
  }
  console.log(`  • Kategori ditambahkan: ${tambahKategori} (total ${KATEGORI_AWAL.length} kategori siap dipakai)`);

  // 2. Akun admin
  const username = String(env.admin.username).toLowerCase();
  const adminAda = await db.queryOne('SELECT id FROM users WHERE username = ?', [username]);
  if (adminAda) {
    console.log(`  • Akun admin "${username}" sudah ada, dilewati.`);
  } else {
    const hash = await bcrypt.hash(env.admin.password, 10);
    await db.query('INSERT INTO users (nama, username, password, role) VALUES (?, ?, ?, ?)', [
      env.admin.nama, username, hash, 'admin',
    ]);
    console.log(`  • Akun admin "${username}" berhasil dibuat.`);
  }

  const [users] = await db.pool.query('SELECT role, COUNT(*) AS jumlah FROM users GROUP BY role');
  console.log('Ringkasan pengguna:', users.map((u) => `${u.role}=${u.jumlah}`).join(', '));
  console.log('Seed selesai. ✅');
  process.exit(0);
}

main().catch(async (err) => {
  console.error('Seed gagal:', err.message);
  process.exit(1);
});
