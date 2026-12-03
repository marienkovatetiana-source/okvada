import { lockPage, onOverlayClick, trapFocus } from './dialog.js';
import { updateBackToTop } from './back-to-top.js';

/* ---------- Cookie banner + settings ---------- */

const cookieBanner = document.querySelector('[data-cookie-banner]');
const cookieSettings = document.querySelector('[data-cookie-settings]');
const analyticsBox = document.querySelector('[data-consent-analytics]');
const COOKIE_KEY = 'okvada-consent';
// Откуда открыли настройки — туда вернётся фокус после закрытия
let opener = null;

function readConsent() {
  try {
    return localStorage.getItem(COOKIE_KEY);
  } catch (error) {
    return null;
  }
}

function saveConsent(value) {
  try {
    localStorage.setItem(COOKIE_KEY, value);
  } catch (error) {
    // хранилище недоступно — просто закрываем баннер
  }
}

function openCookieSettings() {
  opener = document.activeElement;
  cookieSettings.classList.add('is-open');
  if (cookieBanner) cookieBanner.classList.add('is-behind');
  lockPage(true);
  if (analyticsBox) analyticsBox.checked = readConsent() === 'analytics';
  cookieSettings.querySelector('[data-cookie-settings-close]').focus();
}

function closeCookieSettings() {
  cookieSettings.classList.remove('is-open');
  if (cookieBanner) cookieBanner.classList.remove('is-behind');
  lockPage(false);
  restoreFocus();
}

function restoreFocus() {
  const bannerGone = cookieBanner && cookieBanner.contains(opener)
    && !cookieBanner.classList.contains('is-open');
  // Кнопка, открывшая окно, исчезла вместе с баннером — фокус на содержимое страницы
  if (opener && opener !== document.body && !bannerGone) {
    opener.focus({ preventScroll: true });
    return;
  }
  const main = document.querySelector('main');
  if (!main) return;
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
}

if (cookieBanner) {
  if (!readConsent()) {
    // Показываем при первом визите с небольшой задержкой
    setTimeout(() => {
      cookieBanner.classList.add('is-open');
      updateBackToTop();
    }, 800);
  }

  document.querySelectorAll('[data-cookie-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.cookieChoice;
      let value = 'necessary';
      if (choice === 'accept') value = 'analytics';
      if (choice === 'save' && analyticsBox.checked) value = 'analytics';
      saveConsent(value);
      cookieBanner.classList.remove('is-open');
      updateBackToTop();
      if (cookieSettings.classList.contains('is-open')) closeCookieSettings();
    });
  });

  document.querySelectorAll('[data-cookie-settings-open]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      openCookieSettings();
    });
  });

  cookieSettings.querySelector('[data-cookie-settings-close]').addEventListener('click', closeCookieSettings);
  cookieSettings.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeCookieSettings();
    trapFocus(cookieSettings, event);
  });
  onOverlayClick(() => {
    if (cookieSettings.classList.contains('is-open')) closeCookieSettings();
  });
}
