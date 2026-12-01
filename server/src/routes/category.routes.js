const express = require('express');
const db = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');
const { required, maxLength, positiveInt } = require('../utils/validate');
const { notFound, conflict } = require('../utils/errors');

const router = express.Router();

/** Semua rute kategori hanya untuk admin. */
router.use(verifyToken, requireRole('admin'));

/**
 * GET /api/categories
 */
router.get('/', async (req, res, next) => {
  try {
    const rows = await db.query(`
      SELECT k.id, k.nama_kategori, COUNT(c.id) AS jumlah_pengaduan
      FROM categories k
      LEFT JOIN complaints c ON c.category_id = k.id
      GROUP BY k.id, k.nama_kategori
      ORDER BY k.id ASC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/categories
 */
router.post('/', async (req, res, next) => {
  try {
    const nama = maxLength(required(req.body.nama_kategori, 'Nama kategori'), 100, 'Nama kategori');
    const ada = await db.queryOne('SELECT id FROM categories WHERE nama_kategori = ?', [nama]);
    if (ada) throw conflict(`Kategori "${nama}" sudah terdaftar.`);

    const result = await db.query('INSERT INTO categories (nama_kategori) VALUES (?)', [nama]);
    res.status(201).json({
      success: true,
      message: `Kategori "${nama}" berhasil ditambahkan.`,
      data: { id: result.insertId, nama_kategori: nama, jumlah_pengaduan: 0 },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/categories/:id
 */
router.put('/:id', async (req, res, next) => {
  try {
    const id = positiveInt(req.params.id, 'ID kategori');
    const nama = maxLength(required(req.body.nama_kategori, 'Nama kategori'), 100, 'Nama kategori');

    const ada = await db.queryOne('SELECT id FROM categories WHERE id = ?', [id]);
    if (!ada) throw notFound('Kategori tidak ditemukan.');
    const kembar = await db.queryOne('SELECT id FROM categories WHERE nama_kategori = ? AND id <> ?', [nama, id]);
    if (kembar) throw conflict(`Kategori "${nama}" sudah terdaftar.`);

    await db.query('UPDATE categories SET nama_kategori = ? WHERE id = ?', [nama, id]);
    res.json({ success: true, message: `Kategori berhasil diperbarui menjadi "${nama}".` });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/categories/:id
 * Menampilkan pesan jelas bila kategori masih dipakai pengaduan.
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const id = positiveInt(req.params.id, 'ID kategori');
    const ada = await db.queryOne('SELECT nama_kategori FROM categories WHERE id = ?', [id]);
    if (!ada) throw notFound('Kategori tidak ditemukan.');

    const dipakai = await db.queryOne('SELECT COUNT(*) AS jumlah FROM complaints WHERE category_id = ?', [id]);
    const jumlah = Number(dipakai?.jumlah || 0);
    if (jumlah > 0) {
      throw conflict(
        `Kategori "${ada.nama_kategori}" tidak dapat dihapus karena sudah dipakai oleh ${jumlah} pengaduan. ` +
          'Silakan gunakan kategori lain atau alihkan pengaduan tersebut terlebih dahulu.'
      );
    }

    await db.query('DELETE FROM categories WHERE id = ?', [id]);
    res.json({ success: true, message: `Kategori "${ada.nama_kategori}" berhasil dihapus.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
