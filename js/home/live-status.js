/* ---------- Live strip: статусы сменяются каждые 4 с ----------
   Смена стоит, пока плашка не на экране или под курсором. */

import { t } from '../i18n.js';
import { reduceMotion } from '../modules/motion.js';

const liveStatus = document.querySelector('[data-live-status]');
const INTERVAL = 4000;
const FADE = 400;

const phone = window.matchMedia('(max-width: 767px)');

let index = 0;
let timer = null;
let fadeTimer = null;
let isOnScreen = false;
let isHovered = false;

function show() {
  const { truck, note, short } = t.statuses[index];
  liveStatus.textContent = phone.matches ? short || truck : `${truck} · ${note}`;
  liveStatus.classList.remove('is-fading');
}

function next() {
  liveStatus.classList.add('is-fading');
  fadeTimer = setTimeout(() => {
    index = (index + 1) % t.statuses.length;
    show();
  }, FADE);
}

function update() {
  const shouldRun = isOnScreen && !isHovered;
  if (shouldRun && timer === null) {
    timer = setInterval(next, INTERVAL);
  } else if (!shouldRun && timer !== null) {
    clearInterval(timer);
    clearTimeout(fadeTimer);
    timer = null;
    show();
  }
}

if (liveStatus) {
  const strip = liveStatus.parentElement;
  show();
  phone.addEventListener('change', show);

  if (!reduceMotion) {
    strip.addEventListener('mouseenter', () => {
      isHovered = true;
      update();
    });
    strip.addEventListener('mouseleave', () => {
      isHovered = false;
      update();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        isOnScreen = entries[0].isIntersecting;
        update();
      }).observe(strip);
    } else {
      isOnScreen = true;
      update();
    }
  }
}
