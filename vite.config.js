import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { copyFileSync } from 'node:fs';

const src = resolve(import.meta.dirname, 'src');
const dist = resolve(import.meta.dirname, 'dist');

const pages = ['index', 'about', 'services', 'careers', 'contact', 'thank-you', 'legal', 'terms', 'privacy', '404'];
const dePages = pages;

// Файлы с постоянными адресами копируются в dist/ как есть
const FIXED_FILES = ['robots.txt', 'sitemap.xml', 'assets/og-image.png', 'assets/apple-touch-icon.png'];
const copyFixedFiles = () => ({
  name: 'copy-fixed-files',
  closeBundle() {
    FIXED_FILES.forEach((f) => copyFileSync(resolve(src, f), resolve(dist, f)));
  },
});

// 404 открывается по любому несуществующему адресу, в том числе вложенному,
// поэтому на хостинге ему нужен корень сайта. Локально пути остаются относительными.
const siteRoot = process.env.VERCEL ? '/' : process.env.GITHUB_ACTIONS ? '/okvada/' : '';
const rootFor404 = () => ({
  name: 'root-for-404',
  transformIndexHtml: {
    order: 'post',
    handler(html, { filename }) {
      if (!siteRoot || !filename.endsWith('404.html')) return html;
      const folder = filename.endsWith('de/404.html') ? 'de/' : '';
      return html.replace('<link rel="icon"', `<base href="${siteRoot}${folder}">\n<link rel="icon"`);
    },
  },
});

export default defineConfig({
  root: src,
  base: './',
  plugins: [rootFor404(), copyFixedFiles()],
  build: {
    outDir: dist,
    emptyOutDir: true,
    rollupOptions: {
      input: Object.fromEntries([
        ...pages.map((p) => [p, resolve(src, `${p}.html`)]),
        ...dePages.map((p) => [`de-${p}`, resolve(src, `de/${p}.html`)]),
      ]),
    },
  },
});
