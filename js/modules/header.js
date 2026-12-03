/* ---------- Header: прячется на первой секции, появляется со второй ---------- */

import { onFrame } from './frame.js';

const header = document.querySelector('#header');
const secondSection = document.querySelectorAll('main > section')[1];

function updateHeader() {
  const atTop = window.scrollY <= 8;
  // Страницы из одной секции (Legal, 404 и т. п.) — header виден всегда.
  const pastFirst = !secondSection
    || secondSection.getBoundingClientRect().top <= header.offsetHeight;
  const isShown = atTop || pastFirst;
  header.classList.toggle('is-away', !isShown && !header.contains(document.activeElement));
  header.classList.toggle('is-scrolled', !atTop && isShown);
}

if (header) {
  updateHeader();
  window.addEventListener('scroll', onFrame(updateHeader), { passive: true });
  header.addEventListener('focusin', updateHeader);
}
