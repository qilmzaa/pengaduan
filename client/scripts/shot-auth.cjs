/**
 * Uji tampilan setelah login.
 * Pemakaian: node scripts/shot-auth.cjs <username> <password> <keluaranPrefix> <url1> [url2...]
 */
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const KANDIDAT = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];

function chromePath() {
  return KANDIDAT.find((p) => fs.existsSync(p));
}

const [user, pass, prefix, ...urls] = process.argv.slice(2);

async function main() {
  const browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--font-render-hinting=none'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({
      width: parseInt(process.env.SHOOT_W || '1440', 10),
      height: parseInt(process.env.SHOOT_H || '950', 10),
    });

    const galat = [];
    page.on('pageerror', (e) => galat.push('PAGEERROR: ' + e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') galat.push('CONSOLE: ' + m.text());
    });

    await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle2' });
    await page.type('#username', user);
    await page.type('#password', pass);
    await page.click('button[type="submit"]');
    await page.waitForFunction(() => !location.pathname.startsWith('/login'), { timeout: 20000 });
    console.log('Login OK →', page.url());

    for (const url of urls) {
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 });
      await new Promise((r) => setTimeout(r, 2500));
      const nama = url.replace(/^https?:\/\/[^/]+/, '').replace(/[^\w]+/g, '-') || 'beranda';
      const out = `${prefix}-${nama.replace(/^-|-$/g, '') || 'home'}.png`;
      await page.screenshot({ path: out, fullPage: true });
      console.log('Tersimpan:', out);
    }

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
