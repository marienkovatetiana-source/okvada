/* ---------- Footer: аккордеон на мобильном (открыт один) ---------- */

const footerToggles = document.querySelectorAll('.footer__toggle');

footerToggles.forEach((btn) => {
  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    footerToggles.forEach((other) => {
      other.setAttribute('aria-expanded', 'false');
      document.getElementById(other.getAttribute('aria-controls')).classList.remove('is-open');
    });
    if (!isOpen) {
      btn.setAttribute('aria-expanded', 'true');
      document.getElementById(btn.getAttribute('aria-controls')).classList.add('is-open');
    }
  });
});
