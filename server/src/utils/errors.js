/** Kumpulan pesan error yang jelas dan konsisten. */
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function badRequest(message) {
  return new ApiError(400, message);
}
function unauthorized(message = 'Anda belum login. Silakan masuk terlebih dahulu.') {
  return new ApiError(401, message);
}
function forbidden(message = 'Anda tidak memiliki akses untuk melakukan aksi ini.') {
  return new ApiError(403, message);
}
function notFound(message = 'Data tidak ditemukan.') {
  return new ApiError(404, message);
}
function conflict(message) {
  return new ApiError(409, message);
}

module.exports = { ApiError, badRequest, unauthorized, forbidden, notFound, conflict };
