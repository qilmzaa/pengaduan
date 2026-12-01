/* Uji alur lewat browser (dihapus setelah dipakai). */
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const BASE = 'http://localhost:5173';
let gagal = 0;
const cek = (nama, ok, detail = '') => {
  console.log((ok ? '  PASS  ' : '  FAIL  ') + nama + (ok ? '' : ' ' + detail));
  if (!ok) gagal += 1;
};

function chromePath() {
  return [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ].find((p) => fs.existsSync(p));
}

async function login(page, u, p) {
  await page.goto(BASE + '/login', { waitUntil: 'networkidle2' });
  await page.evaluate(() => localStorage.removeItem('suara_token'));
  await page.reload({ waitUntil: 'networkidle2' });
  await page.type('#username', u);
  await page.type('#password', p);
  await Promise.all([
    page.waitForFunction(() => location.pathname !== '/login', { timeout: 20000 }),
    page.click('button[type="submit"]'),
  ]);
}

async function main() {
  const stamp = Date.now().toString().slice(-6);
  const browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 950 });
    const err = [];
    page.on('pageerror', (e) => err.push(e.message));

    console.log('— Alur siswa: buat pengaduan —');
    await login(page, 'budi.siswa', 'siswa123');
    cek('login siswa masuk ke /siswa', page.url().endsWith('/siswa'));

    await page.goto(BASE + '/siswa/buat', { waitUntil: 'networkidle2' });
    await page.select('#category_id', await page.$eval('#category_id option:nth-child(2)', (o) => o.value));
    await page.type('#judul', `Jendela kelas 6C tidak bisa ditutup (uji ${stamp})`);
    await page.type('#isi', 'Jendela di kelas 6C tidak bisa ditutup rapat sehingga angin masuk saat hujan dan lantai basah.');
    await Promise.all([
      page.waitForFunction(() => location.pathname.startsWith('/siswa/pengaduan/'), { timeout: 20000 }),
      page.click('button[type="submit"]'),
    ]);
    const urlDetail = page.url();
    cek('berhasil dibuat & pindah ke detail', /\/siswa\/pengaduan\/\d+$/.test(urlDetail), urlDetail);
    const adaNomor = await page.evaluate(() => /ADU-\d{8}-\d{4}/.test(document.body.innerText));
    cek('nomor pengaduan unik tampil', adaNomor);

    console.log('— Alur siswa: riwayat & cari —');
    await page.goto(BASE + '/siswa/riwayat', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 800));
    const jumlahAwal = await page.evaluate(() => document.querySelectorAll('a[href^="/siswa/pengaduan/"]').length);
    await page.type('input[type="search"]', `uji ${stamp}`);
    await page.click('button[type="submit"]');
    await new Promise((r) => setTimeout(r, 1200));
    const jumlahCari = await page.evaluate(() => document.querySelectorAll('a[href^="/siswa/pengaduan/"]').length);
    cek('pencarian menyaring data', jumlahCari === 1 && jumlahAwal >= 4, `${jumlahAwal} -> ${jumlahCari}`);

    console.log('— Alur admin: ubah status —');
    await login(page, 'admin', 'admin123');
    cek('login admin masuk ke /admin', page.url().endsWith('/admin'));
    const idBaru = await page.evaluate(async (s) => {
      const r = await fetch('/api/complaints?q=' + encodeURIComponent('uji ' + s), { headers: { Authorization: 'Bearer ' + localStorage.getItem('suara_token') } });
      const j = await r.json();
      return j.data[0].id;
    }, stamp);
    await page.goto(`${BASE}/admin/pengaduan/${idBaru}`, { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1200));
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Diproses');
      btn.click();
    });
    await new Promise((r) => setTimeout(r, 300));
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Simpan Status'));
      btn.click();
    });
    await new Promise((r) => setTimeout(r, 1500));
    const statusBaru = await page.evaluate(async () => {
      const r = await fetch('/api/complaints/' + location.pathname.split('/').pop(), { headers: { Authorization: 'Bearer ' + localStorage.getItem('suara_token') } });
      const j = await r.json();
      return j.data.status;
    });
    cek('status berubah menjadi diproses', statusBaru === 'diproses', statusBaru);
    const adaToast = await page.evaluate(() => document.body.innerText.includes('berhasil diperbarui'));
    cek('toast sukses muncul', adaToast);

    console.log('— Alur admin: tambah & hapus kategori —');
    await page.goto(BASE + '/admin/kategori', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 900));
    await page.type('#nama_kategori', 'Kategori Uji Sementara');
    await page.click('form button[type="submit"]');
    await new Promise((r) => setTimeout(r, 1500));
    const adaKategori = await page.evaluate(() => document.body.innerText.includes('Kategori Uji Sementara'));
    cek('kategori baru ditambahkan', adaKategori);

    await page.evaluate(() => {
      const li = [...document.querySelectorAll('li')].find((x) => x.textContent.includes('Kategori Uji Sementara'));
      [...li.querySelectorAll('button')].find((b) => b.textContent.includes('Hapus')).click();
    });
    await new Promise((r) => setTimeout(r, 600));
    const dialogTerbuka = await page.evaluate(() => Boolean(document.querySelector('[role="dialog"]')));
    cek('dialog konfirmasi terbuka sebelum hapus', dialogTerbuka);
    await page.evaluate(() => {
      const d = document.querySelector('[role="dialog"]');
      [...d.querySelectorAll('button')].find((b) => b.textContent.includes('Ya, hapus')).click();
    });
    await new Promise((r) => setTimeout(r, 1500));
    const hilang = await page.evaluate(() => ![...document.querySelectorAll('li')].some((x) => x.textContent.includes('Kategori Uji Sementara')));
    cek('kategori terhapus setelah konfirmasi', hilang);

    console.log('— Alur admin: kategori terpakai tidak bisa dihapus —');
    await page.evaluate(() => {
      const li = [...document.querySelectorAll('li')].find((x) => x.textContent.includes('Fasilitas'));
      [...li.querySelectorAll('button')].find((b) => b.textContent.includes('Hapus')).click();
    });
    await new Promise((r) => setTimeout(r, 600));
    const pesanDipakai = await page.evaluate(() => document.querySelector('[role="dialog"]')?.innerText || '');
    cek('pesan jelas bila kategori masih dipakai', /dipakai/i.test(pesanDipakai), pesanDipakai.slice(0, 80));
    await page.keyboard.press('Escape');

    console.log('— Halaman publik & navigasi —');
    await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
    await new Promise((r) => setTimeout(r, 1500));
    const adaSection = await page.evaluate(() =>
      ['beranda', 'kategori', 'alur', 'statistik'].every((id) => document.getElementById(id))
    );
    cek('semua section landing ada', adaSection);
    const navbarSolid = await page.evaluate(async () => {
      window.scrollTo(0, 500);
      await new Promise((r) => setTimeout(r, 600));
      return document.querySelector('header').className.includes('bg-navy');
    });
    cek('navbar menjadi solid saat scroll', navbarSolid);
    const kategoriTerisi = await page.evaluate(() => document.body.innerText.includes('Fasilitas') && document.body.innerText.includes('Bullying'));
    cek('kategori publik tampil', kategoriTerisi);

    cek('tanpa error JavaScript di seluruh alur', err.length === 0, err.join(' | '));
  } finally {
    await browser.close();
  }

  console.log(`\n${gagal === 0 ? 'SEMUA UJI ALUR LULUS ✅' : `${gagal} UJI GAGAL ❌`}`);
  process.exit(gagal ? 1 : 0);
}

main().catch((e) => {
  console.error('Gagal:', e.message);
  process.exit(1);
});
