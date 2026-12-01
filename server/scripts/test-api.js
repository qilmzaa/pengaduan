/* Uji menyeluruh endpoint API — dijalankan: node scripts/test-api.js */
const BASE = 'http://localhost:5000/api';
let gagal = 0;

async function call(method, path, { body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* ignore */ }
  return { status: res.status, data };
}

function cek(nama, kondisi, detail = '') {
  if (kondisi) {
    console.log(`  PASS  ${nama}`);
  } else {
    gagal += 1;
    console.log(`  FAIL  ${nama} ${detail}`);
  }
}

const stamp = Date.now().toString().slice(-6);

(async function main() {
  console.log('— Autentikasi —');

  const reg1 = await call('POST', '/auth/register', {
    body: { nama: 'Siswa Uji', username: `uji${stamp}`, password: 'rahasia123' },
  });
  cek('registrasi siswa baru', reg1.status === 201 && reg1.data.data.user.role === 'siswa', JSON.stringify(reg1.data));

  const regUlang = await call('POST', '/auth/register', {
    body: { nama: 'Siswa Uji', username: `uji${stamp}`, password: 'rahasia123' },
  });
  cek('username duplikat ditolak (409)', regUlang.status === 409);

  const regKosong = await call('POST', '/auth/register', { body: { nama: '', username: '', password: '' } });
  cek('validasi input kosong (400)', regKosong.status === 400);

  const loginSalah = await call('POST', '/auth/login', { body: { username: `uji${stamp}`, password: 'salah' } });
  cek('login password salah (401)', loginSalah.status === 401);

  const loginSiswa = await call('POST', '/auth/login', {
    body: { username: `uji${stamp}`, password: 'rahasia123' },
  });
  const tokenSiswa = loginSiswa.data?.data?.token;
  cek('login siswa mendapat token', Boolean(tokenSiswa));

  const loginAdmin = await call('POST', '/auth/login', { body: { username: 'admin', password: 'admin123' } });
  const tokenAdmin = loginAdmin.data?.data?.token;
  cek('login admin mendapat token', Boolean(tokenAdmin));

  const me = await call('GET', '/auth/me', { token: tokenSiswa });
  cek('GET /auth/me', me.status === 200 && me.data.data.user.username === `uji${stamp}`);

  const tanpaToken = await call('GET', '/auth/me');
  cek('tanpa token ditolak (401)', tanpaToken.status === 401);

  console.log('— Pengaduan —');

  const kategori = await call('GET', '/public/categories');
  const katId = kategori.data.data[0].id;

  const buat = await call('POST', '/complaints', {
    token: tokenSiswa,
    body: { category_id: katId, judul: 'Keran air di lantai 2 rusak', isi: 'Keran air di dekat kelas 8A menetes terus sejak Senin.' },
  });
  cek('buat pengaduan (201)', buat.status === 201, JSON.stringify(buat.data));
  cek('nomor format ADU-YYYYMMDD-XXXX', /^ADU-\d{8}-\d{4}$/.test(buat.data?.data?.nomor_pengaduan || ''), String(buat.data?.data?.nomor_pengaduan));

  const buat2 = await call('POST', '/complaints', {
    token: tokenSiswa,
    body: { category_id: katId, judul: 'Proyektor kelas rusak', isi: 'Proyektor tidak menyala saat jam pelajaran pertama.' },
  });
  cek('buat pengaduan kedua (201)', buat2.status === 201);

  const idSiswa = buat.data?.data?.id;

  const buatTanpaToken = await call('POST', '/complaints', { body: { category_id: katId, judul: 'x', isi: 'y' } });
  cek('buat tanpa login ditolak (401)', buatTanpaToken.status === 401);

  const kategoriInvalid = await call('POST', '/complaints', { token: tokenSiswa, body: { category_id: 99999, judul: 'x', isi: 'y' } });
  cek('kategori tidak valid ditolak (400)', kategoriInvalid.status === 400);

  const mine = await call('GET', '/complaints/mine', { token: tokenSiswa });
  cek('riwayat milik sendiri', mine.status === 200 && mine.data.data.length === 2, JSON.stringify(mine.data?.data?.length));

  const mineCari = await call('GET', '/complaints/mine?q=proyektor', { token: tokenSiswa });
  cek('pencarian riwayat', mineCari.status === 200 && mineCari.data.data.length === 1);

  const mineFilter = await call('GET', '/complaints/mine?status=menunggu', { token: tokenSiswa });
  cek('filter status riwayat', mineFilter.status === 200 && mineFilter.data.data.length === 2);

  const statsMine = await call('GET', '/stats/mine', { token: tokenSiswa });
  cek('stats milik siswa', statsMine.status === 200 && statsMine.data.data.total === 2 && statsMine.data.data.perStatus.length === 4);

  console.log('— Otorisasi —');

  const semua = await call('GET', '/complaints', { token: tokenSiswa });
  cek('siswa tidak boleh lihat semua (403)', semua.status === 403);

  const regLain = await call('POST', '/auth/register', {
    body: { nama: 'Siswa Lain', username: `lain${stamp}`, password: 'rahasia123' },
  });
  const tokenLain = regLain.data.data.token;
  const bukanMilik = await call('GET', `/complaints/${idSiswa}`, { token: tokenLain });
  cek('siswa lain tidak boleh buka detail (403)', bukanMilik.status === 403, String(bukanMilik.status));

  const detailMilik = await call('GET', `/complaints/${idSiswa}`, { token: tokenSiswa });
  cek('pemilik boleh buka detail (200)', detailMilik.status === 200);

  const detailHilang = await call('GET', '/complaints/999999', { token: tokenSiswa });
  cek('detail tidak ditemukan (404)', detailHilang.status === 404);

  const ubahStatus = await call('PATCH', `/complaints/${idSiswa}/status`, { token: tokenSiswa, body: { status: 'selesai' } });
  cek('siswa tidak boleh ubah status (403)', ubahStatus.status === 403);

  console.log('— Admin —');

  const adminSemua = await call('GET', '/complaints', { token: tokenAdmin });
  cek('admin lihat semua pengaduan', adminSemua.status === 200 && adminSemua.data.data.length === 2);

  const adminCari = await call('GET', '/complaints?q=keran', { token: tokenAdmin });
  cek('pencarian admin', adminCari.data.data.length === 1);

  const adminFilter = await call('GET', '/complaints?status=menunggu', { token: tokenAdmin });
  cek('filter status admin', adminFilter.data.data.length === 2);

  const ubah = await call('PATCH', `/complaints/${idSiswa}/status`, { token: tokenAdmin, body: { status: 'diproses' } });
  cek('admin ubah status (200)', ubah.status === 200 && ubah.data.data.status === 'diproses');

  const ubahStatusInvalid = await call('PATCH', `/complaints/${idSiswa}/status`, { token: tokenAdmin, body: { status: 'gagal' } });
  cek('status tidak valid ditolak (400)', ubahStatusInvalid.status === 400);

  const statsAdmin = await call('GET', '/stats/admin', { token: tokenAdmin });
  cek('statistik admin lengkap', statsAdmin.status === 200 && statsAdmin.data.data.total === 2 && statsAdmin.data.data.perKategori.length >= 5 && statsAdmin.data.data.terbaru.length === 2);

  const statsTanpaRole = await call('GET', '/stats/admin', { token: tokenSiswa });
  cek('siswa tidak boleh akses stats admin (403)', statsTanpaRole.status === 403);

  console.log('— Kategori —');

  const katBaru = await call('POST', '/categories', { token: tokenAdmin, body: { nama_kategori: 'Kesiswaan' } });
  cek('tambah kategori (201)', katBaru.status === 201, JSON.stringify(katBaru.data));

  const katDuplikat = await call('POST', '/categories', { token: tokenAdmin, body: { nama_kategori: 'Fasilitas' } });
  cek('kategori duplikat ditolak (409)', katDuplikat.status === 409);

  const katUbah = await call('PUT', `/categories/${katBaru.data.data.id}`, { token: tokenAdmin, body: { nama_kategori: 'Kesiswaan & OSIS' } });
  cek('ubah kategori (200)', katUbah.status === 200);

  const katDipakai = await call('DELETE', `/categories/${katId}`, { token: tokenAdmin });
  cek('hapus kategori terpakai ditolak (409) + pesan jelas', katDipakai.status === 409 && /dipakai/i.test(katDipakai.data.message), JSON.stringify(katDipakai.data));

  const katHapus = await call('DELETE', `/categories/${katBaru.data.data.id}`, { token: tokenAdmin });
  cek('hapus kategori kosong (200)', katHapus.status === 200);

  const katSiswa = await call('GET', '/categories', { token: tokenSiswa });
  cek('siswa tidak boleh kelola kategori (403)', katSiswa.status === 403);

  console.log('— Pengguna —');

  const daftarUser = await call('GET', '/users', { token: tokenAdmin });
  cek('daftar pengguna', daftarUser.status === 200 && daftarUser.data.data.length === 3);

  const cariUser = await call('GET', `/users?q=uji${stamp}`, { token: tokenAdmin });
  cek('pencarian pengguna', cariUser.data.data.length === 1);

  const userBaru = await call('POST', '/users', {
    token: tokenAdmin,
    body: { nama: 'Petugas Tata Usaha', username: `tu${stamp}`, password: 'rahasia123', role: 'petugas' },
  });
  cek('tambah pengguna petugas (201)', userBaru.status === 201 && userBaru.data.data.role === 'petugas');

  const loginPetugas = await call('POST', '/auth/login', {
    body: { username: `tu${stamp}`, password: 'rahasia123' },
  });
  const tokenPetugas = loginPetugas.data?.data?.token;
  cek('petugas dapat login dengan role yang benar', loginPetugas.status === 200 && loginPetugas.data.data.user.role === 'petugas');

  const antreanPetugas = await call('GET', '/complaints', { token: tokenPetugas });
  cek('petugas hanya melihat pengaduan menunggu', antreanPetugas.status === 200 && antreanPetugas.data.data.length === 1 && antreanPetugas.data.data.every((c) => c.status === 'menunggu'));

  const detailPetugas = await call('GET', `/complaints/${buat2.data.data.id}`, { token: tokenPetugas });
  cek('petugas dapat membuka detail pengaduan menunggu', detailPetugas.status === 200);

  const detailSudahDiproses = await call('GET', `/complaints/${idSiswa}`, { token: tokenPetugas });
  cek('petugas tidak dapat membuka pengaduan yang sudah diproses', detailSudahDiproses.status === 404);

  const petugasTolakStatusAkhir = await call('PATCH', `/complaints/${buat2.data.data.id}/status`, {
    token: tokenPetugas,
    body: { status: 'selesai' },
  });
  cek('petugas hanya dapat menerima atau menolak (400)', petugasTolakStatusAkhir.status === 400);

  const terimaPetugas = await call('PATCH', `/complaints/${buat2.data.data.id}/status`, {
    token: tokenPetugas,
    body: { status: 'diproses' },
  });
  cek('petugas menerima pengaduan ke status diproses', terimaPetugas.status === 200 && terimaPetugas.data.data.status === 'diproses');

  const ubahUlangPetugas = await call('PATCH', `/complaints/${buat2.data.data.id}/status`, {
    token: tokenPetugas,
    body: { status: 'ditolak' },
  });
  cek('petugas tidak dapat memutuskan ulang pengaduan (409)', ubahUlangPetugas.status === 409);

  const buat3 = await call('POST', '/complaints', {
    token: tokenSiswa,
    body: { category_id: katId, judul: 'Laporan untuk verifikasi penolakan', isi: 'Laporan sementara untuk menguji keputusan petugas.' },
  });
  cek('buat laporan sementara untuk uji penolakan', buat3.status === 201);

  const tolakPetugas = await call('PATCH', `/complaints/${buat3.data.data.id}/status`, {
    token: tokenPetugas,
    body: { status: 'ditolak' },
  });
  cek('petugas menolak pengaduan (200)', tolakPetugas.status === 200 && tolakPetugas.data.data.status === 'ditolak');

  const petugasKelolaAkun = await call('GET', '/users', { token: tokenPetugas });
  cek('petugas tidak dapat mengelola akun (403)', petugasKelolaAkun.status === 403);

  const petugasKelolaKategori = await call('GET', '/categories', { token: tokenPetugas });
  cek('petugas tidak dapat mengelola kategori (403)', petugasKelolaKategori.status === 403);

  const userRoleInvalid = await call('POST', '/users', {
    token: tokenAdmin,
    body: { nama: 'X', username: `x${stamp}`, password: 'rahasia123', role: 'superman' },
  });
  cek('peran tidak valid ditolak (400)', userRoleInvalid.status === 400);

  const userUbah = await call('PUT', `/users/${userBaru.data.data.id}`, {
    token: tokenAdmin,
    body: { nama: 'Petugas Tata Usaha', username: `tu${stamp}`, role: 'admin' },
  });
  cek('ubah pengguna (200)', userUbah.status === 200);

  const resetPass = await call('PATCH', `/users/${userBaru.data.data.id}/password`, {
    token: tokenAdmin, body: { password: 'baru12345' },
  });
  cek('atur ulang password (200)', resetPass.status === 200);

  const loginBaru = await call('POST', '/auth/login', { body: { username: `tu${stamp}`, password: 'baru12345' } });
  cek('login dengan password baru', loginBaru.status === 200);

  const hapusSiswaBerpengaduan = await call('DELETE', `/users/${reg1.data.data.user.id}`, { token: tokenAdmin });
  cek('hapus siswa berpengaduan ditolak (409)', hapusSiswaBerpengaduan.status === 409, JSON.stringify(hapusSiswaBerpengaduan.data));

  const hapusAdminDiri = await call('DELETE', `/users/${loginAdmin.data.data.user.id}`, { token: tokenAdmin });
  cek('hapus akun sendiri ditolak (400)', hapusAdminDiri.status === 400);

  const hapusUserBaru = await call('DELETE', `/users/${userBaru.data.data.id}`, { token: tokenAdmin });
  cek('hapus pengguna kosong (200)', hapusUserBaru.status === 200);

  const userSiswa = await call('GET', '/users', { token: tokenSiswa });
  cek('siswa tidak boleh kelola pengguna (403)', userSiswa.status === 403);

  console.log('— Hapus data uji —');
  const hapusPengaduan3 = await call('DELETE', `/complaints/${buat3.data.data.id}`, { token: tokenAdmin });
  cek('hapus pengaduan uji verifikasi (200)', hapusPengaduan3.status === 200);
  const hapusPengaduan = await call('DELETE', `/complaints/${buat2.data.data.id}`, { token: tokenAdmin });
  cek('hapus pengaduan (200)', hapusPengaduan.status === 200);
  const hapusPengaduan2 = await call('DELETE', `/complaints/${idSiswa}`, { token: tokenAdmin });
  cek('hapus pengaduan kedua (200)', hapusPengaduan2.status === 200);
  const hapusUserUji = await call('DELETE', `/users/${reg1.data.data.user.id}`, { token: tokenAdmin });
  cek('hapus siswa uji (200)', hapusUserUji.status === 200, JSON.stringify(hapusUserUji.data));
  const hapusUserLain = await call('DELETE', `/users/${regLain.data.data.user.id}`, { token: tokenAdmin });
  cek('hapus siswa lain (200)', hapusUserLain.status === 200);

  console.log(`\n${gagal === 0 ? 'SEMUA TEST LULUS ✅' : `${gagal} TEST GAGAL ❌`}`);
  process.exit(gagal === 0 ? 0 : 1);
})().catch((e) => { console.error('Error tak terduga:', e); process.exit(1); });
