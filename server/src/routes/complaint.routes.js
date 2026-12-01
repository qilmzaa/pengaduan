const express = require('express');
const db = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');
const { required, maxLength, oneOf, positiveInt } = require('../utils/validate');
const { notFound, forbidden, badRequest, conflict } = require('../utils/errors');
const { buatNomorPengaduan } = require('../utils/nomor');

const router = express.Router();

const STATUS_VALID = ['menunggu', 'diproses', 'selesai', 'ditolak'];

const SELECT_LIST = `
  SELECT c.id, c.nomor_pengaduan, c.judul, c.isi, c.tanggal, c.status,
         c.user_id, u.nama AS nama_pengguna, u.username,
         c.category_id, k.nama_kategori
  FROM complaints c
  JOIN users u ON u.id = c.user_id
  JOIN categories k ON k.id = c.category_id
`;

/** Escape karakter wildcard agar pencarian tetap aman dan literal. */
function kataKunci(value) {
  if (!value) return null;
  const bersih = String(value).trim();
  if (!bersih) return null;
  return bersih.replace(/[\\%_]/g, (m) => `\\${m}`);
}

/**
 * POST /api/complaints — buat pengaduan baru.
 * user_id diambil dari token, bukan dari body.
 */
router.post('/', verifyToken, requireRole('siswa', 'admin'), async (req, res, next) => {
  try {
    const category_id = positiveInt(req.body.category_id, 'Kategori');
    const judul = maxLength(required(req.body.judul, 'Judul'), 150, 'Judul');
    const isi = maxLength(required(req.body.isi, 'Isi pengaduan'), 5000, 'Isi pengaduan');

    const kategori = await db.queryOne('SELECT id FROM categories WHERE id = ?', [category_id]);
    if (!kategori) throw badRequest('Kategori yang dipilih tidak ditemukan. Silakan pilih kategori lain.');

    const nomor = await buatNomorPengaduan();
    const result = await db.query(
      'INSERT INTO complaints (nomor_pengaduan, user_id, category_id, judul, isi, status) VALUES (?, ?, ?, ?, ?, ?)',
      [nomor, req.user.id, category_id, judul, isi, 'menunggu']
    );

    const data = await db.queryOne(`${SELECT_LIST} WHERE c.id = ?`, [result.insertId]);
    res.status(201).json({
      success: true,
      message: `Pengaduan berhasil dikirim dengan nomor ${nomor}.`,
      data,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/complaints/mine — riwayat milik sendiri (dengan pencarian & filter).
 */
router.get('/mine', verifyToken, requireRole('siswa', 'admin'), async (req, res, next) => {
  try {
    const where = ['c.user_id = ?'];
    const params = [req.user.id];

    if (req.query.q) {
      const like = `%${kataKunci(req.query.q)}%`;
      where.push('(c.nomor_pengaduan LIKE ? OR c.judul LIKE ? OR c.isi LIKE ?)');
      params.push(like, like, like);
    }
    if (req.query.status) {
      const status = oneOf(req.query.status, STATUS_VALID, 'Filter status');
      where.push('c.status = ?');
      params.push(status);
    }

    const sql = `${SELECT_LIST} WHERE ${where.join(' AND ')} ORDER BY c.tanggal DESC, c.id DESC`;
    const rows = await db.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/complaints — semua pengaduan (admin) atau antrean verifikasi (petugas).
 */
router.get('/', verifyToken, requireRole('admin', 'petugas'), async (req, res, next) => {
  try {
    const where = req.user.role === 'petugas' ? ["c.status = 'menunggu'"] : [];
    const params = [];

    if (req.query.q) {
      const kata = kataKunci(req.query.q);
      where.push('(c.nomor_pengaduan LIKE ? OR c.judul LIKE ? OR c.isi LIKE ? OR u.nama LIKE ?)');
      const like = `%${kata}%`;
      params.push(like, like, like, like);
    }
    if (req.query.status) {
      const status = oneOf(req.query.status, STATUS_VALID, 'Filter status');
      where.push('c.status = ?');
      params.push(status);
    }
    if (req.query.category_id) {
      const categoryId = positiveInt(req.query.category_id, 'Filter kategori');
      where.push('c.category_id = ?');
      params.push(categoryId);
    }

    const sql = `${SELECT_LIST}${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY c.tanggal DESC, c.id DESC`;
    const rows = await db.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/complaints/:id — detail pengaduan.
 * Siswa hanya boleh melihat miliknya sendiri; petugas hanya pengaduan menunggu verifikasi.
 */
router.get('/:id', verifyToken, requireRole('siswa', 'admin', 'petugas'), async (req, res, next) => {
  try {
    const id = positiveInt(req.params.id, 'ID pengaduan');
    const row = await db.queryOne(`${SELECT_LIST} WHERE c.id = ?`, [id]);

    if (!row) throw notFound('Pengaduan tidak ditemukan.');
    if (req.user.role === 'siswa' && row.user_id !== req.user.id) {
      throw forbidden('Anda hanya dapat melihat pengaduan milik Anda sendiri.');
    }
    if (req.user.role === 'petugas' && row.status !== 'menunggu') {
      throw notFound('Pengaduan tidak ditemukan dalam antrean verifikasi.');
    }

    res.json({ success: true, data: row });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/complaints/:id/status — admin mengelola status; petugas memutuskan antrean.
 */
router.patch('/:id/status', verifyToken, requireRole('admin', 'petugas'), async (req, res, next) => {
  try {
    const id = positiveInt(req.params.id, 'ID pengaduan');
    const status = oneOf(req.body.status, STATUS_VALID, 'Status');

    const ada = await db.queryOne('SELECT id, status FROM complaints WHERE id = ?', [id]);
    if (!ada) throw notFound('Pengaduan tidak ditemukan.');

    if (req.user.role === 'petugas') {
      if (!['diproses', 'ditolak'].includes(status)) {
        throw badRequest('Petugas hanya dapat menerima pengaduan atau menolaknya.');
      }
      if (ada.status !== 'menunggu') {
        throw conflict('Pengaduan ini sudah diverifikasi oleh petugas lain.');
      }

      const hasil = await db.query(
        'UPDATE complaints SET status = ? WHERE id = ? AND status = ?',
        [status, id, 'menunggu']
      );
      if (!hasil.affectedRows) {
        throw conflict('Pengaduan ini sudah diverifikasi oleh petugas lain.');
      }
    } else {
      await db.query('UPDATE complaints SET status = ? WHERE id = ?', [status, id]);
    }
    const data = await db.queryOne(`${SELECT_LIST} WHERE c.id = ?`, [id]);

    res.json({
      success: true,
      message: `Status pengaduan ${data.nomor_pengaduan} berhasil diperbarui menjadi "${status}".`,
      data,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/complaints/:id — hapus pengaduan (admin).
 */
router.delete('/:id', verifyToken, requireRole('admin'), async (req, res, next) => {
  try {
    const id = positiveInt(req.params.id, 'ID pengaduan');
    const ada = await db.queryOne('SELECT nomor_pengaduan FROM complaints WHERE id = ?', [id]);
    if (!ada) throw notFound('Pengaduan tidak ditemukan.');

    await db.query('DELETE FROM complaints WHERE id = ?', [id]);
    res.json({
      success: true,
      message: `Pengaduan ${ada.nomor_pengaduan} berhasil dihapus.`,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
