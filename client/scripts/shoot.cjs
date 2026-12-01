/**
 * Alat bantu pengambilan tampilan (screenshot) memakai Chrome yang sudah terpasang.
 * Pemakaian: node scripts/shoot.js <url> <keluaran.png> [lebar] [tinggi] [fullpage]
 */
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const KANDIDAT = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

function chromePath() {
  const ada = KANDIDAT.filter((p) => fs.existsSync(p));
  if (!ada.length) throw new Error('Chrome/Edge tidak ditemukan.');
  return ada[0];
}

async function main() {
  const url = process.argv[2] || 'http://localhost:5173/';
  const out = process.argv[3] || path.join(__dirname, 'tampilan.png');
  const lebar = parseInt(process.argv[4] || '1440', 10);
  const tinggi = parseInt(process.argv[5] || '900', 10);
  const full = process.argv[6] === 'full';

  const browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--font-render-hinting=none'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: lebar, height: tinggi, deviceScaleFactor: 1 });

    const galat = [];
    page.on('pageerror', (e) => galat.push('PAGEERROR: ' + e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') galat.push('CONSOLE: ' + m.text());
    });

    await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
    // tunggu seluruh animasi masuk selesai
    await new Promise((r) => setTimeout(r, 2500));

    if (full) {
      await page.evaluate(async () => {
        await new Promise((resolve) => {
          let y = 0;
          const langkah = () => {
            y += window.innerHeight * 0.8;
            window.scrollTo(0, y);
            if (y < document.body.scrollHeight) setTimeout(langkah, 250);
            else {
              window.scrollTo(0, 0);
              setTimeout(resolve, 600);
            }
          };
          langkah();
        });
      });
      await new Promise((r) => setTimeout(r, 1200));
    }

    await page.screenshot({ path: out, fullPage: full });
    console.log('Tersimpan:', out);
    if (galat.length) console.log('Pesan:\n' + galat.join('\n'));
    else console.log('Tidak ada error konsol.');
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error('Gagal:', e.message);
  process.exit(1);
});
