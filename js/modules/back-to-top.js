import { reduceMotion } from './motion.js';
import { onFrame } from './frame.js';

/* ---------- Back to top ----------
   Показываем после одного экрана скролла, прячем при открытом cookie-баннере.
   Над тёмным блоком и футером ([data-dark]) — стиль Filled, на светлом — Navy. */

const backToTop = document.querySelector('[data-back-to-top]');
const cookieBanner = document.querySelector('[data-cookie-banner]');
const darkBlocks = document.querySelectorAll('[data-dark]');

function isOverDark() {
  const btnRect = backToTop.getBoundingClientRect();
  const x = btnRect.left + btnRect.width / 2;
  const y = btnRect.top + btnRect.height / 2;

  for (const block of darkBlocks) {
    const rect = block.getBoundingClientRect();
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return true;
  }
  return false;
}

export function updateBackToTop() {
  if (!backToTop) return;
  const bannerOpen = cookieBanner && cookieBanner.classList.contains('is-open');
  const scrolledScreen = window.scrollY > window.innerHeight;
  const isShown = scrolledScreen && !bannerOpen;

  backToTop.classList.toggle('is-visible', isShown);
  // Скрытой кнопке цвет не нужен — не измеряем блоки зря
  if (!isShown) return;
  const dark = isOverDark();
  backToTop.classList.toggle('arrow-circle--filled', dark);
  backToTop.classList.toggle('arrow-circle--navy', !dark);
}

if (backToTop) {
  const requestUpdate = onFrame(updateBackToTop);
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updateBackToTop();

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
}
