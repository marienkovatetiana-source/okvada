// Header, мобильное меню, cookie banner / settings и footer повторяются в каждой странице.
// Проверяет, что они не разошлись между английскими страницами (эталон — index.html).
// Немецкие страницы собираются из английских, поэтому отдельно не сравниваются.
import { readFileSync } from 'node:fs';

const PAGES = ['index', 'about', 'services', 'careers', 'contact', 'thank-you', 'legal', 'terms', 'privacy', '404'];
const BLOCKS = {
  header: /<header class="header"[\s\S]*?<\/header>/,
  'mobile menu': /<div class="mobile-menu"[\s\S]*?(?=<!--|<script|<button class="back-to-top)/,
  'cookie banner и settings': /<div class="cookie-banner"[\s\S]*?Privacy policy<\/a>\s*<\/div>\s*<\/div>/,
  footer: /<footer[\s\S]*?<\/footer>/,
};

// Допустимые различия: активный пункт меню, якорь на своей странице, пути 404 (от корня сайта), комментарии и пробелы
const normalize = (html, page) => html
  // на своей странице ссылка «careers.html#apply» записана короче: «#apply»
  .replaceAll(`href="${page}.html#`, 'href="#')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/ is-active/g, '')
  .replace(/ aria-current="page"/g, '')
  .replace(/(href|src)="\/okvada\//g, '$1="')
  .replace(/>\s+</g, '><')
  .replace(/\s+/g, ' ')
  .trim();

const read = (page) => readFileSync(new URL(`../${page}.html`, import.meta.url), 'utf8');

function checkShared() {
  const problems = [];
  const base = read('index');
  PAGES.slice(1).forEach((page) => {
    const html = read(page);
    Object.entries(BLOCKS).forEach(([name, pattern]) => {
      const expected = normalize(base.match(pattern)?.[0] ?? '', page);
      const actual = normalize(html.match(pattern)?.[0] ?? '', page);
      if (expected && expected === actual) return;
      let i = 0;
      while (expected[i] === actual[i]) i += 1;
      problems.push(`${page}.html: ${name} отличается от index.html\n     index: …${expected.slice(i - 40, i + 60)}\n     ${page}: …${actual.slice(i - 40, i + 60)}`);
    });
  });
  return problems;
}

const problems = checkShared();
if (problems.length) {
  console.log(`Общие блоки разошлись (${problems.length}):`);
  problems.forEach((p) => console.log(` • ${p}`));
  process.exitCode = 1;
} else console.log('Общие блоки одинаковы на всех страницах.');
