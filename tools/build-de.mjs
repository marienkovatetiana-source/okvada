// Собирает немецкие страницы de/*.html из английских и словаря tools/de.json.
// Запуск: npm run de. Файлы в de/ руками не править — они перезаписываются.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const dict = JSON.parse(readFileSync(new URL('tools/de.json', root), 'utf8'));
export const pages = ['index', 'about', 'services', 'careers', 'contact', 'thank-you', 'legal', 'terms', 'privacy', '404'];
const SITE = 'https://marienkovatetiana-source.github.io/okvada/';
const missing = new Set();

const norm = (s) => s.replace(/\s+/g, ' ').trim();
const needs = (s) => /[A-Za-z]{2}|\d[.,]\d/.test(s);

function tr(value) {
  const key = norm(value);
  if (!needs(key)) return value;
  if (!(key in dict)) { missing.add(key); return value; }
  return value.match(/^\s*/)[0] + dict[key] + value.match(/\s*$/)[0];
}

const local = (url) => url.replace(/^(assets|css|js)\//, '../$1/');
// Ссылки на ещё не переведённые страницы ведут на английские
const pageLink = (url) => {
  const m = url.match(/^([\w-]+)\.html(.*)$/);
  return m && !pages.includes(m[1]) ? `../${url}` : url;
};

function attrs(tag) {
  const isMeta = /^<meta/.test(tag);
  const textMeta = isMeta && /(name|property)="(description|og:title|og:description|og:image:alt|twitter:title|twitter:description)"/.test(tag);
  return tag.replace(/([\w:-]+)="([^"]*)"/g, (all, name, value) => {
    let v = value;
    if (['alt', 'aria-label', 'placeholder', 'title'].includes(name) || (textMeta && name === 'content')) v = value && tr(value);
    else if (/^data-/.test(name) && /[a-z] [a-z]/i.test(value) && name !== 'data-route') v = tr(value);
    else if (name === 'href' || name === 'src') v = pageLink(local(value));
    else if (name === 'srcset' || name === 'imagesrcset') v = value.split(',').map((p) => local(p.trim())).join(', ');
    return `${name}="${v}"`;
  });
}

function build(page) {
  const source = readFileSync(new URL(`${page}.html`, root), 'utf8');
  const parts = source.split(/(<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/);
  let inH1 = false; // в h1 ключ «h1:Текст» важнее общего перевода того же слова
  let html = parts.map((part, i) => {
    if (i % 2 === 0) return inH1 && `h1:${norm(part)}` in dict ? dict[`h1:${norm(part)}`] : tr(part);
    if (part.startsWith('<h1')) inH1 = true;
    if (part.startsWith('</h1')) inH1 = false;
    if (part.startsWith('<!--') || part.startsWith('<style')) return part;
    if (part.startsWith('<script')) return part.replace(/^<script[^>]*>/, attrs);
    return attrs(part);
  }).join('');

  const path = page === 'index' ? '' : `${page}.html`;
  html = html
    .replace('<html lang="en">', '<html lang="de">')
    .replace(`<link rel="canonical" href="${SITE}${path}">`, `<link rel="canonical" href="${SITE}de/${path}">\n<meta name="robots" content="noindex">`)
    .replace(`property="og:url" content="${SITE}${path}"`, `property="og:url" content="${SITE}de/${path}"`)
    // переключатель: выбран DE
    .replace('<span data-lang-current>EN</span>', '<span data-lang-current>DE</span>')
    .replace(/aria-checked="(true|false)" data-lang-option="(EN|DE)"/g, (a, b, code) => `aria-checked="${code === 'DE'}" data-lang-option="${code}"`)
    .replace('<option value="DE">', '<option value="DE" selected>');

  if (!html.includes('name="robots"')) html = html.replace('<head>', '<head>\n<meta name="robots" content="noindex">');

  mkdirSync(new URL('de/', root), { recursive: true });
  writeFileSync(new URL(`de/${page}.html`, root), html);
}

pages.forEach(build);
if (missing.size) {
  console.log(`Нет перевода (${missing.size}):`);
  missing.forEach((s) => console.log(JSON.stringify(s)));
  process.exitCode = 1;
} else console.log(`Готово: ${pages.length} стр.`);
