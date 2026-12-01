const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');
const { required, maxLength, oneOf, positiveInt } = require('../utils/validate');
const { notFound, conflict, badRequest } = require('../utils/errors');

const router = express.Router();
const ROLES = ['admin', 'siswa', 'petugas'];

router.use(verifyToken, requireRole('admin'));

const SELECT_USER = `
  SELECT u.id, u.nama, u.username, u.role,
         COUNT(c.id) AS jumlah_pengaduan
  FROM users u
  LEFT JOIN complaints c ON c.user_id = u.id
`;

/**
 * GET /api/users — daftar pengguna.
 */
router.get('/', async (req, res, next) => {
  try {
    const where = [];
    const params = [];

    if (req.query.q) {
      const like = `%${String(req.query.q).trim().replace(/[\\%_]/g, (m) => '\\' + m)}%`;
      where.push('(u.nama LIKE ? OR u.username LIKE ?)');
      params.push(like, like);
    }
    if (req.query.role) {
      const role = oneOf(req.query.role, ROLES, 'Filter peran');
      where.push('u.role = ?');
      params.push(role);
    }

    const sql = `${SELECT_USER}${where.length ? ' WHERE ' + where.join(' AND ') : ''} GROUP BY u.id, u.nama, u.username, u.role ORDER BY u.role DESC, u.nama ASC`;
    const rows = await db.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/users — tambah pengguna baru (admin).
 */
router.post('/', async (req, res, next) => {
  try {
    const nama = maxLength(required(req.body.nama, 'Nama'), 100, 'Nama');
    const username = maxLength(required(req.body.username, 'Username'), 50, 'Username').toLowerCase();
    const password = required(req.body.password, 'Password');
    const role = oneOf(req.body.role || 'siswa', ROLES, 'Peran');

    if (username.length < 4) throw badRequest('Username minimal 4 karakter.');
    if (!/^[a-z0-9._-]+$/.test(username)) {
      throw badRequest('Username hanya boleh berisi huruf kecil, angka, titik, strip, dan garis bawah.');
    }
    if (password.length < 6) throw badRequest('Password minimal 6 karakter.');

    const ada = await db.queryOne('SELECT id FROM users WHERE username = ?', [username]);
    if (ada) throw conflict('Username tersebut sudah digunakan. Silakan pilih username lain.');

    const hash = await bcrypt.hash(password, 10);
    const result = await db.query('INSERT INTO users (nama, username, password, role) VALUES (?, ?, ?, ?)', [
      nama, username, hash, role,
    ]);

    res.status(201).json({
      success: true,
      message: `Pengguna "${nama}" berhasil ditambahkan.`,
      data: { id: result.insertId, nama, username, role, jumlah_pengaduan: 0 },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/users/:id — ubah data pengguna (tanpa password).
 */
router.put('/:id', async (req, res, next) => {
  try {
    const id = positiveInt(req.params.id, 'ID pengguna');
    const target = await db.queryOne('SELECT * FROM users WHERE id = ?', [id]);
    if (!target) throw notFound('Pengguna tidak ditemukan.');

    const nama = maxLength(required(req.body.nama ?? target.nama, 'Nama'), 100, 'Nama');
    const role = oneOf(req.body.role ?? target.role, ROLES, 'Peran');

    const usernameBaru = req.body.username !== undefined
      ? maxLength(required(req.body.username, 'Username'), 50, 'Username').toLowerCase()
      : target.username;

    if (usernameBaru.length < 4) throw badRequest('Username minimal 4 karakter.');

    const kembar = await db.queryOne('SELECT id FROM users WHERE username = ? AND id <> ?', [usernameBaru, id]);
    if (kembar) throw conflict('Username tersebut sudah digunakan. Silakan pilih username lain.');

    // Jangan izinkan menurunkan peran admin terakhir.
    if (target.role === 'admin' && role !== 'admin') {
      const adminLain = await db.queryOne('SELECT COUNT(*) AS jumlah FROM users WHERE role = ? AND id <> ?', ['admin', id]);
      if (Number(adminLain?.jumlah || 0) === 0) {
        throw badRequest('Tidak dapat menurunkan peran. Setidaknya harus ada satu akun admin di sistem.');
      }
    }

    await db.query('UPDATE users SET nama = ?, username = ?, role = ? WHERE id = ?', [nama, usernameBaru, role, id]);
    res.json({ success: true, message: `Data pengguna "${nama}" berhasil diperbarui.` });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/users/:id/password — atur ulang password.
 */
router.patch('/:id/password', async (req, res, next) => {
  try {
    const id = positiveInt(req.params.id, 'ID pengguna');
    const target = await db.queryOne('SELECT id, nama FROM users WHERE id = ?', [id]);
    if (!target) throw notFound('Pengguna tidak ditemukan.');

    const password = required(req.body.password, 'Password baru');
    if (password.length < 6) throw badRequest('Password baru minimal 6 karakter.');

    const hash = await bcrypt.hash(password, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ?', [hash, id]);
    res.json({ success: true, message: `Password pengguna "${target.nama}" berhasil diubah.` });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/users/:id
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const id = positiveInt(req.params.id, 'ID pengguna');
    const target = await db.queryOne('SELECT id, nama, role FROM users WHERE id = ?', [id]);
    if (!target) throw notFound('Pengguna tidak ditemukan.');

    if (id === req.user.id) {
      throw badRequest('Anda tidak dapat menghapus akun yang sedang digunakan untuk login.');
    }

    const dipakai = await db.queryOne('SELECT COUNT(*) AS jumlah FROM complaints WHERE user_id = ?', [id]);
    const jumlah = Number(dipakai?.jumlah || 0);
    if (jumlah > 0) {
      throw conflict(
        `Pengguna "${target.nama}" tidak dapat dihapus karena sudah memiliki ${jumlah} pengaduan. ` +
          'Silakan ubah status akun terlebih dahulu bila diperlukan.'
      );
    }

    if (target.role === 'admin') {
      const adminLain = await db.queryOne('SELECT COUNT(*) AS jumlah FROM users WHERE role = ? AND id <> ?', ['admin', id]);
      if (Number(adminLain?.jumlah || 0) === 0) {
        throw badRequest('Tidak dapat menghapus akun admin terakhir di sistem.');
      }
    }

    await db.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ success: true, message: `Pengguna "${target.nama}" berhasil dihapus.` });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
