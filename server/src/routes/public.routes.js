const express = require('express');
const db = require('../config/db');

const router = express.Router();

/**
 * GET /api/public/categories
 * Daftar kategori untuk halaman publik.
 */
router.get('/categories', async (req, res, next) => {
  try {
    const rows = await db.query('SELECT id, nama_kategori FROM categories ORDER BY id ASC');
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/public/stats
 * Hanya angka total — tanpa isi pengaduan.
 */
router.get('/stats', async (req, res, next) => {
  try {
    const row = await db.queryOne('SELECT COUNT(*) AS total FROM complaints');
    res.json({ success: true, data: { totalPengaduan: Number(row?.total || 0) } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
