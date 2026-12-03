import { onFrame } from './frame.js';

/* ---------- Линия прогресса под горизонтальной прокруткой ----------
   Разметка: список, сразу после него [data-scroll-hint] с полоской внутри. */

document.querySelectorAll('[data-scroll-hint]').forEach((hint) => {
  const list = hint.previousElementSibling;
  const thumb = hint.firstElementChild;

  function updateHint() {
    const { scrollLeft, scrollWidth, clientWidth } = list;
    hint.hidden = scrollWidth <= clientWidth;
    if (hint.hidden) return;
    thumb.style.width = `${(clientWidth / scrollWidth) * 100}%`;
    thumb.style.left = `${(scrollLeft / scrollWidth) * 100}%`;
  }

  updateHint();
  const requestUpdate = onFrame(updateHint);
  list.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
});
