import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { copyFileSync } from 'node:fs';

// Мульти-страничный сайт: каждая html — отдельная точка входа.
const pages = ['index', 'about', 'services', 'careers', 'contact', 'thank-you', 'legal', 'terms', 'privacy', '404'];
// Немецкие страницы (собирает npm run de)
const dePages = pages;

const FIXED_FILES = ['robots.txt', 'sitemap.xml', 'assets/og-image.png', 'assets/apple-touch-icon.png'];
const copyFixedFiles = () => ({
  name: 'copy-fixed-files',
  closeBundle() {
    FIXED_FILES.forEach((f) => copyFileSync(resolve(import.meta.dirname, f), resolve(import.meta.dirname, 'dist', f)));
  },
});

export default defineConfig({
  base: './',
  plugins: [copyFixedFiles()],
  build: {
    rollupOptions: {
      input: Object.fromEntries([
        ...pages.map((p) => [p, resolve(import.meta.dirname, `${p}.html`)]),
        ...dePages.map((p) => [`de-${p}`, resolve(import.meta.dirname, `de/${p}.html`)]),
      ]),
    },
  },
});
