const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const env = require('../config/env');
const { verifyToken } = require('../middleware/auth');
const { required, maxLength } = require('../utils/validate');
const { badRequest, conflict, unauthorized } = require('../utils/errors');

const router = express.Router();

const USERNAME_MIN = 4;
const USERNAME_MAX = 50;
const PASSWORD_MIN = 6;

function buatToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username, nama: user.nama, role: user.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expires }
  );
}

function publik(user) {
  return { id: user.id, nama: user.nama, username: user.username, role: user.role };
}

/**
 * POST /api/auth/register
 * Akun baru selalu berperan siswa.
 */
router.post('/register', async (req, res, next) => {
  try {
    const nama = maxLength(required(req.body.nama, 'Nama'), 100, 'Nama');
    const username = maxLength(required(req.body.username, 'Username'), USERNAME_MAX, 'Username').toLowerCase();
    const password = required(req.body.password, 'Password');

    if (username.length < USERNAME_MIN) {
      throw badRequest(`Username minimal ${USERNAME_MIN} karakter.`);
    }
    if (!/^[a-z0-9._-]+$/.test(username)) {
      throw badRequest('Username hanya boleh berisi huruf kecil, angka, titik, strip, dan garis bawah.');
    }
    if (password.length < PASSWORD_MIN) {
      throw badRequest(`Password minimal ${PASSWORD_MIN} karakter.`);
    }

    const ada = await db.queryOne('SELECT id FROM users WHERE username = ?', [username]);
    if (ada) throw conflict('Username tersebut sudah digunakan. Silakan pilih username lain.');

    const hash = await bcrypt.hash(password, 10);
    const result = await db.query(
      'INSERT INTO users (nama, username, password, role) VALUES (?, ?, ?, ?)',
      [nama, username, hash, 'siswa']
    );

    const user = { id: result.insertId, nama, username, role: 'siswa' };
    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil. Silakan masuk menggunakan akun Anda.',
      data: { user: publik(user), token: buatToken(user) },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/login
 */
router.post('/login', async (req, res, next) => {
  try {
    const username = required(req.body.username, 'Username').toLowerCase();
    const password = required(req.body.password, 'Password');

    const user = await db.queryOne('SELECT * FROM users WHERE username = ?', [username]);
    if (!user) throw unauthorized('Username atau password yang Anda masukkan salah.');

    const cocok = await bcrypt.compare(password, user.password);
    if (!cocok) throw unauthorized('Username atau password yang Anda masukkan salah.');

    res.json({
      success: true,
      message: `Selamat datang, ${user.nama}.`,
      data: { user: publik(user), token: buatToken(user) },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 */
router.get('/me', verifyToken, async (req, res, next) => {
  try {
    const user = await db.queryOne('SELECT id, nama, username, role FROM users WHERE id = ?', [req.user.id]);
    if (!user) throw unauthorized('Akun Anda tidak lagi tersedia. Silakan login ulang.');
    res.json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
