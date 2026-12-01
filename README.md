# Sistem Pengaduan Sekolah — SuaraSiswa

Aplikasi pengaduan sekolah dengan frontend React/Vite, backend Express, dan
database MySQL/MariaDB.

## Persyaratan

- Node.js 18 atau lebih baru dan npm
- MySQL/MariaDB, misalnya dari XAMPP
- Database `db_pengaduan` beserta skema aplikasi yang sudah tersedia

Proyek ini tidak menyertakan migrasi atau berkas skema database. Siapkan
database yang sudah digunakan proyek; langkah-langkah berikut tidak mengubah
struktur database.

## Instalasi

1. Jalankan MySQL dari XAMPP.
2. Pasang dependensi backend dan siapkan konfigurasi:

   ```powershell
   cd server
   npm install
   Copy-Item .env.example .env
   ```

   Sesuaikan nilai pada `server/.env` dengan pengaturan MySQL lokal. Pastikan
   `DB_NAME` tetap `db_pengaduan` dan ubah `JWT_SECRET` untuk penggunaan selain
   pengembangan lokal.
3. (Opsional) Siapkan kategori awal dan akun admin jika belum ada:

   ```powershell
   npm run seed
   ```

   Akun admin menggunakan nilai `ADMIN_USERNAME` dan `ADMIN_PASSWORD` dari
   `server/.env`. Seed tidak membuat atau mengubah skema database.
4. Pasang dependensi frontend:

   ```powershell
   cd ..\client
   npm install
   ```

## Role petugas

Database yang sudah ada perlu mengizinkan nilai `petugas` pada kolom `users.role`.
Untuk database lama yang masih memakai enum `admin` dan `siswa`, jalankan sekali
di MySQL/MariaDB:

```sql
ALTER TABLE users
  MODIFY role ENUM('admin', 'siswa', 'petugas') NOT NULL DEFAULT 'siswa';
```

Perubahan ini hanya memperluas enum role; tidak menambah tabel atau kolom dan
tidak mengubah status pengaduan. Admin dapat membuat akun Petugas melalui
`/admin/pengguna`. Setelah login, Petugas melihat antrean pengaduan Menunggu dan
dapat memilih **Terima** (status menjadi `diproses`) atau **Tolak** (status
menjadi `ditolak`). Keputusan hanya dapat dibuat sekali untuk setiap pengaduan.

## Menjalankan aplikasi

Buka dua terminal PowerShell dari direktori proyek.

Terminal pertama:

```powershell
cd server
npm run dev
```

API berjalan di `http://localhost:5000`.

Terminal kedua:

```powershell
cd client
npm run dev
```

Buka `http://localhost:5173`. Vite meneruskan permintaan `/api` ke backend
lokal.

## Build frontend

Dari direktori `client`:

```powershell
npm run build
npm run preview
```
# pengaduan
