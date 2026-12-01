const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { unauthorized, forbidden } = require('../utils/errors');

/** Verifikasi token JWT pada header Authorization. */
function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return next(unauthorized('Token tidak ditemukan. Silakan login terlebih dahulu.'));
  }

  try {
    const payload = jwt.verify(token, env.jwt.secret);
    req.user = { id: payload.sub, username: payload.username, nama: payload.nama, role: payload.role };
    return next();
  } catch (err) {
    return next(unauthorized('Sesi Anda sudah berakhir atau token tidak valid. Silakan login ulang.'));
  }
}

/** Batasi akses berdasarkan peran. Dipanggil setelah verifyToken. */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(forbidden('Anda tidak memiliki izin untuk mengakses fitur ini.'));
    }
    return next();
  };
}

module.exports = { verifyToken, requireRole };
