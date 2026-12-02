import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = process.env.BASE || 'http://localhost:4173';
const pages = ['index', 'services', 'about', 'careers', 'contact'];
const sizes = [{ name: '1440', width: 1440, height: 900 }, { name: '375', width: 375, height: 812 }];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
for (const size of sizes) {
  const page = await browser.newPage();
  await page.setViewport({ width: size.width, height: size.height, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  for (const name of pages) {
    await page.goto(`${BASE}/${name}.html`, { waitUntil: 'networkidle0' });
    // Прокрутка вниз, чтобы подгрузились lazy-картинки и сработал reveal
    await page.evaluate(async () => {
      document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      window.scrollTo(0, 0);
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible', 'is-in'));
    });
    // Плашка cookie и кнопка Back to top в кадр не нужны
    await page.addStyleTag({ content: '.cookie, .cookie-banner, .back-to-top { display: none !important; }' });
    await new Promise((r) => setTimeout(r, 700));
    await page.screenshot({ path: `docs/screenshots/${name}-${size.name}.webp`, type: 'webp', quality: 80, fullPage: true });
    console.log('ok', name, size.name);
  }
  await page.close();
}
await browser.close();
