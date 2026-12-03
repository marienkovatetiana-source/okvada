/* ---------- Why Okvada: автотабы ----------
   6 с на таб, прогресс — CSS-анимация линии сверху.
   Media toggle по центру фото: клик (desktop) или тап по фото (mobile) — пауза,
   на паузе виден Play. Клик по табу или стрелке останавливает автолистание.
   Автолистание останавливается после одного полного круга. */

import { t } from '../i18n.js';
import { reduceMotion } from '../modules/motion.js';
import { onFrame } from '../modules/frame.js';

const adv = document.querySelector('[data-adv]');

if (adv) {
  const tabs = adv.querySelectorAll('[data-adv-tab]');
  const photos = adv.querySelectorAll('[data-adv-photo]');
  const panel = adv.querySelector('[data-adv-panel]');
  const title = adv.querySelector('[data-adv-title]');
  const bullets = adv.querySelector('[data-adv-bullets]');
  const tileLabel = adv.querySelector('[data-adv-tile-label]');
  const tileNum = adv.querySelector('[data-adv-tile-num]');
  const tileLong = adv.querySelector('[data-adv-tile-long]');
  const tileShort = adv.querySelector('[data-adv-tile-short]');
  const toggle = adv.querySelector('[data-adv-toggle]');
  const photoStage = adv.querySelector('[data-adv-photo-stage]');
  const isTouch = window.matchMedia('(hover: none)').matches;
  let flashTimer = null;
  let renderTimer = null;

  let current = 0;
  let stepsDone = 0;

  function render(index) {
    const data = t.advantages[index];
    panel.classList.add('is-switching');
    // При быстром переключении выполняется только последняя замена текста
    clearTimeout(renderTimer);
    renderTimer = setTimeout(() => {
      title.innerHTML = data.title.map((line) => `<span>${line}</span>`).join('');
      bullets.innerHTML = data.bullets.map((item) => `<li>${item}</li>`).join('');
      [tileLabel.textContent, tileNum.textContent, tileLong.textContent, tileShort.textContent] = data.tile;
      panel.classList.remove('is-switching');
    }, 250);

    photos.forEach((photo, i) => photo.classList.toggle('is-active', i === index));
  }

  function select(index, byUser) {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      const isActive = i === current;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tabs[current].id);
    render(current);
    // выбор вручную останавливает автопрокрутку
    if (byUser) stopAutoplay();
  }

  // Стоп: таб/стрелка или конец круга. Прогресс-линия заполнена.
  function stopAutoplay() {
    adv.classList.remove('is-paused');
    adv.classList.add('is-stopped');
    toggle.setAttribute('aria-label', t.play);
  }

  // Пауза пользователем: линия замирает, Play виден постоянно
  function pauseAutoplay() {
    adv.classList.add('is-paused');
    toggle.setAttribute('aria-label', t.play);
  }

  function playAutoplay() {
    toggle.setAttribute('aria-label', t.pause);
    if (adv.classList.contains('is-paused')) {
      adv.classList.remove('is-paused'); // продолжаем с того же места
      return;
    }
    // после остановки — новый круг с текущего таба
    stepsDone = 0;
    adv.classList.remove('is-stopped');
    const bar = tabs[current].querySelector('.tab__progress');
    bar.style.animation = 'none';
    void bar.offsetWidth;
    bar.style.animation = '';
  }

  function toggleAutoplay() {
    const isRunning = !adv.classList.contains('is-paused') && !adv.classList.contains('is-stopped');
    if (!isRunning) {
      playAutoplay();
      return;
    }
    pauseAutoplay();
    // Mobile: Pause мелькает ~1 с, потом остаётся Play
    if (isTouch) {
      toggle.classList.add('is-flash');
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => toggle.classList.remove('is-flash'), 1000);
    }
  }

  // Конец CSS-анимации прогресса = переход к следующему табу.
  tabs.forEach((tab) => {
    tab.querySelector('.tab__progress').addEventListener('animationend', () => {
      stepsDone += 1;
      if (stepsDone >= tabs.length) {
        stopAutoplay(); // один полный круг — и стоп (WCAG 2.2.2)
        return;
      }
      select(current + 1, false);
    });

    tab.addEventListener('click', () => select(Number(tab.dataset.advTab), true));

    // Стрелки клавиатуры внутри tablist
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      const next = current + (event.key === 'ArrowRight' ? 1 : -1);
      select(next, true);
      tabs[current].focus();
    });
  });

  const SWIPE_MIN = 40;
  [adv.querySelector('.adv__body')].forEach((area) => {
    let startX = 0;
    let startY = 0;
    area.classList.add('adv__swipe');
    area.addEventListener('touchstart', (event) => {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    }, { passive: true });
    area.addEventListener('touchend', (event) => {
      const dx = event.changedTouches[0].clientX - startX;
      const dy = event.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return;
      select(current + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
  });

  // Высота текста у вкладок разная: держим самую большую, чтобы страница не прыгала.
  function lockPanelHeight() {
    const probe = panel.cloneNode(true);
    probe.removeAttribute('id');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = `position:absolute;visibility:hidden;min-height:0;height:auto;width:${panel.offsetWidth}px`;
    panel.parentElement.appendChild(probe);
    const heights = t.advantages.map((data) => {
      probe.querySelector('[data-adv-title]').innerHTML = data.title.map((line) => `<span>${line}</span>`).join('');
      probe.querySelector('[data-adv-bullets]').innerHTML = data.bullets.map((item) => `<li>${item}</li>`).join('');
      return probe.offsetHeight;
    });
    probe.remove();
    panel.style.minHeight = `${Math.max(...heights)}px`;
  }

  lockPanelHeight();
  window.addEventListener('resize', onFrame(lockPanelHeight));
  if (document.fonts) document.fonts.ready.then(lockPanelHeight);

  adv.querySelector('[data-adv-prev]').addEventListener('click', () => select(current - 1, true));
  adv.querySelector('[data-adv-next]').addEventListener('click', () => select(current + 1, true));

  if (reduceMotion) {
    // Без движения: автолистания нет, табы только по клику — кнопка не нужна
    stopAutoplay();
    toggle.hidden = true;
  } else {
    // Клик по кнопке или по фото (на телефоне кнопка не видна до тапа)
    photoStage.addEventListener('click', toggleAutoplay);
  }

  // Автопрокрутка стартует, только когда секция видна
  if ('IntersectionObserver' in window) {
    adv.classList.add('is-offscreen');
    const advObserver = new IntersectionObserver((entries) => {
      adv.classList.toggle('is-offscreen', !entries[0].isIntersecting);
    }, { threshold: 0.4 });
    advObserver.observe(adv);
  }
}
