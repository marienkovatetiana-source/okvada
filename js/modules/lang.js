/* ---------- Выбор языка: меню (desktop) и select в mobile menu ---------- */

const lang = document.querySelector('[data-lang]');

if (lang) {
  const langBtn = lang.querySelector('[data-lang-btn]');
  const langMenu = lang.querySelector('[data-lang-menu]');
  const langCurrent = lang.querySelector('[data-lang-current]');
  const options = [...lang.querySelectorAll('[data-lang-option]')];
  const langSelect = document.querySelector('[data-lang-select]');

  const isOpen = () => langMenu.classList.contains('is-open');

  const toggleLang = (open) => {
    langMenu.classList.toggle('is-open', open);
    langBtn.setAttribute('aria-expanded', String(open));
  };

  const focusOption = (index) => options[(index + options.length) % options.length].focus();
  const checkedIndex = () => Math.max(0, options.findIndex((item) => item.getAttribute('aria-checked') === 'true'));

  const openLang = () => {
    toggleLang(true);
    focusOption(checkedIndex());
  };

  // Переход на ту же страницу другого языка: корень — EN, папка de/ — DE
  const pageLang = document.documentElement.lang.toUpperCase();
  const goToLang = (code) => {
    if (code === pageLang) return;
    const { pathname, search, hash } = window.location;
    const file = pathname.split('/').pop();
    const path = code === 'DE' ? `de/${file}` : `../${file}`;
    window.location.href = path + search + hash;
  };

  const setLang = (code) => {
    langCurrent.textContent = code;
    options.forEach((item) => {
      item.setAttribute('aria-checked', String(item.dataset.langOption === code));
    });
    if (langSelect) langSelect.value = code;
  };

  langBtn.addEventListener('click', () => {
    if (isOpen()) toggleLang(false);
    else openLang();
  });

  options.forEach((item) => {
    item.addEventListener('click', () => {
      setLang(item.dataset.langOption);
      toggleLang(false);
      langBtn.focus();
      goToLang(item.dataset.langOption);
    });
  });

  // Клавиатура: стрелки, Home / End, Esc; Tab закрывает меню
  lang.addEventListener('keydown', (event) => {
    const { key } = event;

    if (!isOpen()) {
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        event.preventDefault();
        openLang();
      }
      return;
    }

    const current = options.indexOf(document.activeElement);

    if (key === 'Escape') {
      toggleLang(false);
      langBtn.focus();
    } else if (key === 'Tab') {
      toggleLang(false);
    } else if (key === 'ArrowDown') {
      event.preventDefault();
      focusOption(current + 1);
    } else if (key === 'ArrowUp') {
      event.preventDefault();
      focusOption(current < 0 ? -1 : current - 1);
    } else if (key === 'Home') {
      event.preventDefault();
      focusOption(0);
    } else if (key === 'End') {
      event.preventDefault();
      focusOption(-1);
    }
  });

  document.addEventListener('click', (event) => {
    if (!lang.contains(event.target)) toggleLang(false);
  });

  if (langSelect) {
    langSelect.addEventListener('change', () => goToLang(langSelect.value));
    window.addEventListener('pageshow', () => setLang(pageLang));
  }
}
