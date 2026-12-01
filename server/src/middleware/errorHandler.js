const { ApiError } = require('../utils/errors');

/** 404 untuk endpoint yang tidak dikenal. */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

/** Penanganan error global agar pesan selalu jelas dan konsisten. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ success: false, message: err.message });
  }

  if (err && err.code) {
    // Pelanggaran constraint dari MySQL.
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Data sudah ada. Pastikan username atau nomor pengaduan belum terdaftar.',
      });
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        success: false,
        message: 'Kategori atau pengguna yang dipilih tidak valid.',
      });
    }
    if (err.code === 'ECONNREFUSED') {
      return res.status(503).json({
        success: false,
        message: 'Koneksi database gagal. Pastikan MySQL XAMPP sudah berjalan.',
      });
    }
  }

  console.error('[ERROR]', err);
  return res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server. Silakan coba lagi beberapa saat.',
  });
}

module.exports = { notFoundHandler, errorHandler };
