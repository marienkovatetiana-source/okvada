import puppeteer from 'puppeteer-core';
import { preview } from 'vite';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PAGES = ['index', 'services', 'about', 'careers', 'contact', 'thank-you', 'legal', 'terms', 'privacy', '404'];
const LANGS = ['', 'de/'];
const WIDTHS = [320, 375, 768, 1024, 1440];
const DIST = resolve(import.meta.dirname, '../dist');

const server = await preview({ preview: { port: 4179, strictPort: true, open: false } });
const BASE = 'http://localhost:4179';
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

const errors = new Map();
const warns = new Map();
const add = (map, key, where) => {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(where);
};

// Внутри страницы: проверки, которые не зависят от ширины
function pageChecks() {
  const res = { dupIds: [], noName: [], noAlt: [], noSize: [], noLang: !document.documentElement.lang, noTitle: !document.title.trim() };
  const seen = new Set();
  document.querySelectorAll('[id]').forEach((el) => {
    if (seen.has(el.id)) res.dupIds.push(el.id);
    seen.add(el.id);
  });
  document.querySelectorAll('button, a[href], [role="button"]').forEach((el) => {
    const name = (el.getAttribute('aria-label') || el.textContent || '').trim() || el.getAttribute('aria-labelledby') || el.querySelector('img[alt]:not([alt=""])');
    if (!name) res.noName.push((el.className || el.tagName).toString().slice(0, 50));
  });
  document.querySelectorAll('img').forEach((img) => {
    const src = (img.getAttribute('src') || '').split('/').pop();
    if (!img.hasAttribute('alt')) res.noAlt.push(src);
    if (!(img.getAttribute('width') && img.getAttribute('height')) && !img.closest('svg')) res.noSize.push(src);
  });
  return res;
}

// Внутри страницы: что выходит за край экрана / ломается (в нужном контейнере состояния)
function layoutChecks(scopeSelector) {
  const vw = document.documentElement.clientWidth;
  const out = { scroll: document.documentElement.scrollWidth > vw + 1 ? `${document.documentElement.scrollWidth}>${vw}` : '', outside: [], widows: [], broken: [] };
  const scope = scopeSelector ? document.querySelector(scopeSelector) : document.body;
  if (!scope) return out;
  const clippedByAncestor = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox !== 'visible') return true;
    }
    return false;
  };
  const skip = (el) => !scopeSelector && el.closest('.mobile-menu, .sheet, .cookie-banner:not(.is-open)');
  scope.querySelectorAll('*').forEach((el) => {
    if (skip(el)) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || el instanceof SVGElement) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    if ((r.right > vw + 1 || r.left < -1) && !clippedByAncestor(el) && cs.position !== 'fixed' && !el.closest('[class*="hero__"], .reveal')) {
      out.outside.push(`${(el.className || el.tagName).toString().slice(0, 40)} ${Math.round(r.left)}..${Math.round(r.right)}`);
    }
  });
  if (!scopeSelector) {
    document.querySelectorAll('img').forEach((img) => {
      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) out.broken.push(img.getAttribute('src'));
    });
    // Висящее слово: строка заголовка, которая сама перенеслась, и на последней строке одно слово
    const lastLineWords = (el) => {
      const words = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const re = /\S+/g;
        let m;
        while ((m = re.exec(n.textContent))) {
          const rg = document.createRange();
          rg.setStart(n, m.index);
          rg.setEnd(n, m.index + m[0].length);
          words.push(Math.round(rg.getBoundingClientRect().top / 4));
        }
      }
      if (!words.length) return { lines: 0, last: 0 };
      const lastY = words[words.length - 1];
      return { lines: new Set(words).size, last: words.filter((y) => y === lastY).length };
    };
    document.querySelectorAll('.section-title__line, h1 > span, h3, h4, .faq__q, .apply__title > span').forEach((el) => {
      if (!el.clientWidth || el.closest('footer, header, .cookie-banner, .mobile-menu, .sheet')) return;
      const { lines, last } = lastLineWords(el);
      if (lines > 1 && last === 1) out.widows.push(el.textContent.replace(/\s+/g, ' ').trim().slice(0, 40));
    });
  }
  return out;
}

async function openPage(page, url, fresh) {
  await page.evaluateOnNewDocument((f) => { if (f) { try { localStorage.clear(); } catch (e) { /* нет доступа */ } } }, fresh);
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
    document.querySelectorAll('.reveal').forEach((e) => e.classList.add('is-visible', 'is-in'));
  });
  await new Promise((r) => setTimeout(r, 500));
}

for (const lang of LANGS) {
  for (const name of PAGES) {
    const path = `${lang}${name}.html`;
    // 1. Проверки страницы и ссылок (один раз)
    const page = await browser.newPage();
    const logs = [];
    page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
    page.on('pageerror', (e) => logs.push(String(e)));
    page.on('requestfailed', (r) => logs.push(`request failed ${r.url()}`));
    page.on('response', (r) => { if (r.status() >= 400) logs.push(`${r.status()} ${r.url()}`); });
    await page.setViewport({ width: 1440, height: 900 });
    await openPage(page, `${BASE}/${path}`, true);
    logs.forEach((l) => add(errors, `Консоль/сеть: ${l}`, path));
    const pc = await page.evaluate(pageChecks);
    pc.dupIds.forEach((id) => add(errors, `Повторяющийся id «${id}»`, path));
    pc.noName.forEach((n) => add(errors, `Кнопка или ссылка без названия (${n})`, path));
    if (pc.noLang) add(errors, 'Нет lang у <html>', path);
    if (pc.noTitle) add(errors, 'Нет <title>', path);
    pc.noAlt.forEach((s) => add(errors, `У картинки ${s} нет alt (для декора нужен alt="")`, path));
    pc.noSize.forEach((s) => add(warns, `У картинки ${s} нет width/height`, path));
    const links = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => h && !/^(https?:|mailto:|tel:|javascript:)/.test(h)));
    for (const href of new Set(links)) {
      const [file, hash] = href.split('#');
      const target = file ? resolve(DIST, lang, file) : resolve(DIST, path);
      const targetAlt = file ? resolve(DIST, file) : null;
      const found = [target, targetAlt].find((t) => t && existsSync(t));
      if (!found) add(errors, `Битая ссылка ${href}`, path);
      else if (hash && !readFileSync(found, 'utf8').includes(`id="${hash}"`)) add(errors, `Нет якоря #${hash} (ссылка ${href})`, path);
    }
    await page.close();

    // 2. Матрица ширина × состояние
    for (const width of WIDTHS) {
      const p = await browser.newPage();
      await p.setViewport({ width, height: 900 });
      const where = `${path} @${width}`;
      const report = (o, state) => {
        if (o.scroll) add(errors, `Горизонтальный скролл (${state}): ${o.scroll}`, where);
        o.outside.slice(0, 4).forEach((x) => add(errors, `Выходит за край (${state}): ${x}`, where));
        o.broken.forEach((s) => add(errors, `Картинка не загрузилась: ${s}`, where));
        o.widows.forEach((w) => add(warns, `Висящее слово в «${w}»`, where));
      };

      // а) первый заход: cookie-баннер открыт
      await openPage(p, `${BASE}/${path}`, true);
      report(await p.evaluate(layoutChecks, null), 'страница');
      const bannerOpen = await p.$('[data-cookie-banner]');
      if (bannerOpen) report(await p.evaluate(layoutChecks, '[data-cookie-banner]'), 'cookie-баннер');

      // б) настройки cookie
      const settingsBtn = await p.$('[data-cookie-settings-open]');
      if (settingsBtn) {
        await p.evaluate(() => document.querySelector('[data-cookie-banner] [data-cookie-settings-open]:not([style*="none"])')?.click() || document.querySelector('[data-cookie-settings-open]')?.click());
        await new Promise((r) => setTimeout(r, 500));
        report(await p.evaluate(layoutChecks, '[data-cookie-settings]'), 'настройки cookie');
        await p.evaluate(() => document.querySelector('[data-cookie-settings] [data-cookie-choice="reject"]')?.click());
        await new Promise((r) => setTimeout(r, 500));
      }

      // в) мобильное меню (только на ширине меню-бургера)
      if (width < 1200) {
        await p.evaluate(() => document.querySelector('[data-menu-open]')?.click());
        await new Promise((r) => setTimeout(r, 500));
        report(await p.evaluate(layoutChecks, '[data-menu]'), 'мобильное меню');
        await p.evaluate(() => document.querySelector('[data-menu-close]')?.click());
      }

      // г) форма Contact: пустая отправка → ошибки
      if (name === 'contact') {
        await p.evaluate(() => document.querySelector('[data-lead-form]')?.requestSubmit());
        await new Promise((r) => setTimeout(r, 400));
        report(await p.evaluate(layoutChecks, '[data-lead-form]'), 'форма с ошибками');
        const focused = await p.evaluate(() => document.activeElement?.id || '');
        if (focused !== 'lf-company') add(errors, `После ошибки фокус не на первом поле (сейчас «${focused}»)`, where);
      }
      await p.close();
    }
  }
}

await browser.close();
await new Promise((r) => server.httpServer.close(r));

const print = (title, map) => {
  console.log(`\n${title}: ${map.size}`);
  [...map.entries()].forEach(([msg, wheres]) => {
    const list = [...wheres];
    console.log(` • ${msg}\n     ${list.slice(0, 6).join(', ')}${list.length > 6 ? ` … (+${list.length - 6})` : ''}`);
  });
};
print('ОШИБКИ', errors);
print('ПРЕДУПРЕЖДЕНИЯ', warns);
console.log(`\n${PAGES.length * LANGS.length} страниц × ${WIDTHS.length} ширин проверено. ${errors.size ? 'Есть ошибки.' : 'Ошибок нет.'}`);
process.exit(errors.size ? 1 : 0);
