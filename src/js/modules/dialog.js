/* ---------- Общее для окон: блокировка прокрутки, оверлей, focus trap ---------- */

const root = document.documentElement;
const overlay = document.querySelector('[data-overlay]');

export function lockPage(isLocked) {
  root.classList.toggle('is-locked', isLocked);
  if (overlay) overlay.classList.toggle('is-open', isLocked);
}

export function onOverlayClick(handler) {
  if (overlay) overlay.addEventListener('click', handler);
}

export function isVisible(element) {
  return element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden';
}

const FOCUSABLE = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]';

export function trapFocus(dialog, event) {
  if (event.key !== 'Tab') return;
  const items = [...dialog.querySelectorAll(FOCUSABLE)]
    .filter((item) => !item.disabled && item.tabIndex >= 0 && isVisible(item));
  if (!items.length) return;

  const first = items[0];
  const last = items[items.length - 1];
  const isOutside = !items.includes(document.activeElement);

  if (event.shiftKey && (isOutside || document.activeElement === first)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (isOutside || document.activeElement === last)) {
    event.preventDefault();
    first.focus();
  }
}
