const db = require('../config/db');

/**
 * Membuat nomor pengaduan unik dengan format ADU-YYYYMMDD-XXXX.
 * Bagian XXXX adalah 4 digit acak; akan diulang bila terjadi bentrok.
 */
async function buatNomorPengaduan() {
  const tanggal = new Date();
  const y = tanggal.getFullYear();
  const m = String(tanggal.getMonth() + 1).padStart(2, '0');
  const d = String(tanggal.getDate()).padStart(2, '0');
  const ymd = `${y}${m}${d}`;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const acak = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    const nomor = `ADU-${ymd}-${acak}`;
    // eslint-disable-next-line no-await-in-loop
    const ada = await db.queryOne('SELECT id FROM complaints WHERE nomor_pengaduan = ?', [nomor]);
    if (!ada) return nomor;
  }

  // Fallback terakhir: pakai id berikutnya sebagai suffix agar tetap unik.
  const row = await db.queryOne('SELECT AUTO_INCREMENT AS nextId FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?', ['complaints']);
  const suffix = String((row?.nextId || 1) % 10000).padStart(4, '0');
  return `ADU-${ymd}-${suffix}`;
}

module.exports = { buatNomorPengaduan };
