const express = require('express');
const db = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

const STATUS_LIST = ['menunggu', 'diproses', 'selesai', 'ditolak'];

function isiStatus(rows, sumber) {
  const map = {};
  sumber.forEach((s) => { map[s] = 0; });
  rows.forEach((r) => { map[r.status] = Number(r.jumlah); });
  return STATUS_LIST.map((s) => ({ status: s, jumlah: map[s] || 0 }));
}

/**
 * GET /api/stats/mine — ringkasan pengaduan milik siswa yang login.
 */
router.get('/mine', verifyToken, requireRole('siswa', 'admin'), async (req, res, next) => {
  try {
    const rows = await db.query(
      'SELECT status, COUNT(*) AS jumlah FROM complaints WHERE user_id = ? GROUP BY status',
      [req.user.id]
    );
    const perStatus = isiStatus(rows, STATUS_LIST);
    const total = perStatus.reduce((sum, s) => sum + s.jumlah, 0);

    const terbaru = await db.query(
      `SELECT c.id, c.nomor_pengaduan, c.judul, c.tanggal, c.status, k.nama_kategori
       FROM complaints c JOIN categories k ON k.id = c.category_id
       WHERE c.user_id = ? ORDER BY c.tanggal DESC, c.id DESC LIMIT 5`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: { total, perStatus, terbaru },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/stats/admin — statistik seluruh sistem.
 */
router.get('/admin', verifyToken, requireRole('admin'), async (req, res, next) => {
  try {
    const statusRows = await db.query('SELECT status, COUNT(*) AS jumlah FROM complaints GROUP BY status');
    const perStatus = isiStatus(statusRows, STATUS_LIST);
    const total = perStatus.reduce((sum, s) => sum + s.jumlah, 0);

    const perKategori = await db.query(`
      SELECT k.id, k.nama_kategori, COUNT(c.id) AS jumlah
      FROM categories k
      LEFT JOIN complaints c ON c.category_id = k.id
      GROUP BY k.id, k.nama_kategori
      ORDER BY jumlah DESC, k.id ASC
    `);

    const totalSiswa = await db.queryOne("SELECT COUNT(*) AS jumlah FROM users WHERE role = 'siswa'");
    const totalAdmin = await db.queryOne("SELECT COUNT(*) AS jumlah FROM users WHERE role = 'admin'");

    const terbaru = await db.query(`
      SELECT c.id, c.nomor_pengaduan, c.judul, c.tanggal, c.status,
             u.nama AS nama_pengguna, k.nama_kategori
      FROM complaints c
      JOIN users u ON u.id = c.user_id
      JOIN categories k ON k.id = c.category_id
      ORDER BY c.tanggal DESC, c.id DESC
      LIMIT 8
    `);

    res.json({
      success: true,
      data: {
        total,
        perStatus,
        perKategori: perKategori.map((k) => ({
          id: k.id,
          nama_kategori: k.nama_kategori,
          jumlah: Number(k.jumlah),
        })),
        totalSiswa: Number(totalSiswa?.jumlah || 0),
        totalAdmin: Number(totalAdmin?.jumlah || 0),
        terbaru,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
