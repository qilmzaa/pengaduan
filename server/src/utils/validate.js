const { badRequest } = require('./errors');

/** Pastikan nilai tidak kosong. */
function required(value, label) {
  if (value === undefined || value === null || String(value).trim() === '') {
    throw badRequest(`Kolom ${label} wajib diisi.`);
  }
  return String(value).trim();
}

/** Panjang teks maksimum. */
function maxLength(value, max, label) {
  const text = String(value ?? '');
  if (text.length > max) {
    throw badRequest(`${label} maksimal ${max} karakter, saat ini ${text.length} karakter.`);
  }
  return text;
}

/** Harus berupa salah satu dari daftar pilihan. */
function oneOf(value, allowed, label) {
  if (!allowed.includes(value)) {
    throw badRequest(`${label} tidak valid.`);
  }
  return value;
}

/** Harus berupa bilangan bulat positif. */
function positiveInt(value, label) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw badRequest(`${label} tidak valid.`);
  }
  return num;
}

module.exports = { required, maxLength, oneOf, positiveInt };
