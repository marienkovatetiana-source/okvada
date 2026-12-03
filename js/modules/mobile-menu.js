/* ---------- Mobile menu ---------- */

import { lockPage, onOverlayClick, trapFocus, isVisible } from './dialog.js';

const menu = document.querySelector('[data-menu]');
const openBtn = document.querySelector('[data-menu-open]');
const closeBtn = document.querySelector('[data-menu-close]');
// Ширина, с которой вместо бургера работает desktop-меню
const desktop = window.matchMedia('(min-width: 1200px)');

const isOpen = () => menu.classList.contains('is-open');

function openMenu() {
  menu.classList.add('is-open');
  openBtn.setAttribute('aria-expanded', 'true');
  lockPage(true);
  closeBtn.focus();
}

function closeMenu() {
  menu.classList.remove('is-open');
  openBtn.setAttribute('aria-expanded', 'false');
  lockPage(false);
  // На desktop бургера нет — фокус уходит на логотип в header
  const target = isVisible(openBtn) ? openBtn : document.querySelector('.header .logo');
  if (target) target.focus();
}

if (menu) {
  openBtn.addEventListener('click', openMenu);
  closeBtn.addEventListener('click', closeMenu);
  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
    trapFocus(menu, event);
  });
  onOverlayClick(() => {
    if (isOpen()) closeMenu();
  });
  desktop.addEventListener('change', () => {
    if (desktop.matches && isOpen()) closeMenu();
  });
}
