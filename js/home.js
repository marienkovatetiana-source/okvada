/* =========================================================
   Okvada — Home: грузовик на картах,
   карточка маршрута, live-статусы, автотабы Why Okvada
   ========================================================= */

// Один скрипт на оба языка: de/*.html помечены lang="de"
const isDe = document.documentElement.lang === 'de';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Движение точки по ломаной ----------
   Маршрут — список точек "x,y x,y ...". Считаем длины отрезков
   и по доле пути (0…1) находим координаты: обычная математика. */

function parseRoute(text) {
  return text.trim().split(' ').map((pair) => pair.split(',').map(Number));
}

function measure(points) {
  const lengths = [];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    const len = Math.hypot(dx, dy);
    lengths.push(len);
    total += len;
  }
  return { lengths, total };
}

// Возвращает { x, y, segment } для доли пути progress
function pointAt(points, info, progress) {
  let distance = progress * info.total;
  for (let i = 0; i < info.lengths.length; i += 1) {
    if (distance <= info.lengths[i] || i === info.lengths.length - 1) {
      const t = Math.min(distance / info.lengths[i], 1);
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, segment: i, t };
    }
    distance -= info.lengths[i];
  }
  return { x: points[0][0], y: points[0][1], segment: 0, t: 0 };
}

const trucks = [...document.querySelectorAll('[data-truck]')].map((el) => {
  const points = parseRoute(el.dataset.route);
  return { el, points, info: measure(points) };
});

/* ---------- Карточка маршрута: синхронно с грузовиком ---------- */

// Города коридора и километры от Гамбурга (пример)
const CITIES = ['HAMBURG', 'KÖLN', 'ANTWERPEN', isDe ? 'BRÜSSEL' : 'BRUXELLES', 'PARIS', 'LYON'];
const KM = [0, 412, 638, 684, 989, 1454];

const routeFill = document.querySelector('[data-route-fill]');
const routeHandle = document.querySelector('[data-route-handle]');
const routeDone = document.querySelector('[data-route-done]');
const routeEta = document.querySelector('[data-route-eta]');

function updateRouteCard(state) {
  if (!routeFill) return;
  const km = KM[state.segment] + (KM[state.segment + 1] - KM[state.segment]) * state.t;
  const share = km / KM[KM.length - 1];
  const percent = `calc((100% - 10px) * ${share.toFixed(4)})`;
  routeFill.style.width = percent;
  routeHandle.style.left = `calc(5px + ${percent})`;

  const passed = CITIES[state.t >= 1 ? state.segment + 1 : state.segment];
  // Без «DONE»: так строка вместе с ETA влезает в одну линию на телефоне
  routeDone.textContent = `${passed} · ${Math.round(km)} KM`;
  const eta = isDe ? 'ETA DO 14:30' : 'ETA THU 14:30';
  const arrived = isDe ? 'DA · DO 14:30' : 'ARRIVED THU 14:30';
  routeEta.textContent = share >= 0.999 ? arrived : eta;
}

/* ---------- Цикл анимации ---------- */

const TRIP = 24000;  // 24 с от Гамбурга до Лиона
const STOP = 2500;   // пауза в Лионе
let startTime = null;

function animateTrucks(now) {
  if (startTime === null) startTime = now;
  const elapsed = (now - startTime) % (TRIP + STOP);
  const progress = Math.min(elapsed / TRIP, 1);

  trucks.forEach((truck) => {
    const state = pointAt(truck.points, truck.info, progress);
    truck.el.setAttribute('transform', `translate(${state.x.toFixed(2)} ${state.y.toFixed(2)})`);
    if (truck.el.dataset.truck === 'desktop') updateRouteCard(state);
  });

  requestAnimationFrame(animateTrucks);
}

if (trucks.length) {
  if (reduceMotion) {
    trucks.forEach((truck) => {
      const state = pointAt(truck.points, truck.info, 0.28);
      truck.el.setAttribute('transform', `translate(${state.x} ${state.y})`);
    });
  } else {
    requestAnimationFrame(animateTrucks);
  }
}

/* ---------- Live strip: статусы сменяются каждые 4 с ---------- */

const liveStatus = document.querySelector('[data-live-status]');
const STATUSES = isDe ? [
  'Lkw 23 · Hamburg → Lyon · pünktlich',
  'Lkw 41 · Kaunas → Antwerpen · Beladung',
  'Lkw 08 · Paris → Köln · pünktlich',
  'Lkw 17 · Rhauderfehn · Wartung',
] : [
  'Truck 23 · Hamburg → Lyon · on time',
  'Truck 41 · Kaunas → Antwerpen · loading',
  'Truck 08 · Paris → Köln · on time',
  'Truck 17 · Rhauderfehn · service check',
];
// Телефон: короче, чтобы каждый статус влезал в одну строку
const STATUSES_SHORT = isDe ? [
  'Lkw 23 · Hamburg → Lyon',
  'Lkw 41 · Kaunas → Köln',
  'Lkw 08 · Paris → Köln',
  'Lkw 17 · Wartung',
] : [
  'Truck 23 · Hamburg → Lyon',
  'Truck 41 · Kaunas → Köln',
  'Truck 08 · Paris → Köln',
  'Truck 17 · service check',
];
const statusList = window.matchMedia('(max-width: 767px)').matches ? STATUSES_SHORT : STATUSES;
if (liveStatus) liveStatus.textContent = statusList[0];
let statusIndex = 0;

if (liveStatus && !reduceMotion) {
  setInterval(() => {
    liveStatus.classList.add('is-fading');
    setTimeout(() => {
      statusIndex = (statusIndex + 1) % statusList.length;
      liveStatus.textContent = statusList[statusIndex];
      liveStatus.classList.remove('is-fading');
    }, 400);
  }, 4000);
}

/* ---------- Why Okvada: автотабы ----------
   6 с на таб, прогресс — CSS-анимация линии сверху.
   Media toggle по центру фото: клик (desktop) или тап по фото (mobile) — пауза,
   на паузе виден Play. Клик по табу или стрелке останавливает автолистание.
   Автолистание останавливается после одного полного круга. */

const ADVANTAGES_EN = [
  {
    title: ['60+ trucks.', 'All of them ours.'],
    bullets: [
      'Mercedes-Benz EURO 6 curtainsiders, 13.6 m',
      'GPS on every truck — tracking link with your order',
      'Maintained at our own service point in Rhauderfehn',
    ],
    tile: ['OWN FLEET · 2026', '60+', 'own Mercedes-Benz trucks with GPS, maintained at our own service point.', 'own trucks with GPS'],
  },
  {
    title: ['€300,000 cover.', 'On every load.'],
    bullets: [
      'CMR insurance up to €300,000 per load',
      'Claims handled by our team, not passed back to you',
      'Policy copy sent on request for supplier checks',
    ],
    tile: ['CMR COVER · 2026', '€300k', 'cargo cover per load, included in every rate.', 'cover per load'],
  },
  {
    title: ['Audited every year.', 'Ready for your tender.'],
    bullets: [
      'ISO 9001 quality and ISO 14001 environmental management',
      'TAPA TSR security standard for high-value cargo',
      'Certificate status and audit dates shared on request',
    ],
    tile: ['CERTIFICATES · 2026', '3', 'active certificates, valid until 2027.', 'active certificates'],
  },
  {
    title: ['One manager.', 'Booking to signed CMR.'],
    bullets: [
      'One contact for the quote, loading and delivery',
      'Status updates by email or messenger at every stop',
      'Signed CMR and invoice sent after delivery',
    ],
    tile: ['PER LOAD', '1', 'manager who follows your cargo from booking to signed CMR.', 'manager per load'],
  },
];

const ADVANTAGES_DE = [
  {
    title: ['Über 60 Lkw.', 'Alle gehören uns.'],
    bullets: [
      'Mercedes-Benz EURO 6 Planensattel, 13,6 m',
      'GPS in jedem Lkw — Tracking-Link zum Auftrag',
      'Wartung an eigenem Standort in Rhauderfehn',
    ],
    tile: ['EIGENE FLOTTE · 2026', '60+', 'eigene Mercedes-Benz Lkw mit GPS, gewartet an unserem Servicestandort.', 'eigene Lkw mit GPS'],
  },
  {
    title: ['300.000 € Deckung.', 'Bei jeder Ladung.'],
    bullets: [
      'CMR-Versicherung bis 300.000 € je Ladung',
      'Schäden regelt unser Team, nicht Sie',
      'Kopie der Police für Ihre Lieferantenprüfung auf Anfrage',
    ],
    tile: ['CMR-VERSICHERUNG · 2026', '300k€', 'Deckung je Ladung, in jedem Preis enthalten.', 'Deckung je Ladung'],
  },
  {
    title: ['Jährlich geprüft.', 'Bereit für Ausschreibungen.'],
    bullets: [
      'Qualität nach ISO 9001, Umwelt nach ISO 14001',
      'TAPA-TSR-Sicherheitsstandard für wertvolle Fracht',
      'Zertifikatsstatus und Auditdaten auf Anfrage',
    ],
    tile: ['ZERTIFIKATE · 2026', '3', 'aktive Zertifikate, gültig bis 2027.', 'aktive Zertifikate'],
  },
  {
    title: ['Ein Ansprechpartner,', 'von Buchung bis CMR.'],
    bullets: [
      'Ein Ansprechpartner für Angebot, Verladung und Lieferung',
      'Status per E-Mail oder Messenger bei jedem Stopp',
      'Quittierter CMR und Rechnung nach Lieferung',
    ],
    tile: ['PRO LADUNG', '1', 'Ansprechpartner begleitet Ihre Fracht von der Buchung bis zum CMR.', 'Ansprechpartner je Ladung'],
  },
];

const ADVANTAGES = isDe ? ADVANTAGES_DE : ADVANTAGES_EN;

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

  let current = 0;
  let stepsDone = 0;

  function render(index) {
    const data = ADVANTAGES[index];
    panel.classList.add('is-switching');
    setTimeout(() => {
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
    toggle.setAttribute('aria-label', isDe ? 'Abspielen' : 'Play');
  }

  // Пауза пользователем: линия замирает, Play виден постоянно
  function pauseAutoplay() {
    adv.classList.add('is-paused');
    toggle.setAttribute('aria-label', isDe ? 'Abspielen' : 'Play');
  }

  function playAutoplay() {
    toggle.setAttribute('aria-label', 'Pause');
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
    const heights = ADVANTAGES.map((data) => {
      probe.querySelector('[data-adv-title]').innerHTML = data.title.map((line) => `<span>${line}</span>`).join('');
      probe.querySelector('[data-adv-bullets]').innerHTML = data.bullets.map((item) => `<li>${item}</li>`).join('');
      return probe.offsetHeight;
    });
    probe.remove();
    panel.style.minHeight = `${Math.max(...heights)}px`;
  }

  lockPanelHeight();
  window.addEventListener('resize', lockPanelHeight);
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

/* ---------- Hero: слово okvada уезжает последним ----------
   Пока следующая секция наезжает на «прилипший» hero, поверх неё на том же месте
   остаётся серая копия слова и постепенно растворяется. Только desktop ≥ 1200 без reduced-motion. */

const heroSection = document.querySelector('.hero');
const heroWord = document.querySelector('.hero__word');
const ghostMedia = window.matchMedia('(min-width: 1200px) and (prefers-reduced-motion: no-preference)');

if (heroSection && heroWord && heroSection.nextElementSibling) {
  const nextSection = heroSection.nextElementSibling;
  const ghost = document.createElement('p');
  ghost.className = 'hero-ghost';
  ghost.setAttribute('aria-hidden', 'true');
  ghost.textContent = heroWord.textContent;
  document.body.append(ghost);

  let ticking = false;

  const updateGhost = () => {
    ticking = false;
    const hero = heroSection.getBoundingClientRect();
    const word = heroWord.getBoundingClientRect();
    const edge = nextSection.getBoundingClientRect().top;
    // Место слова на экране, пока hero прилипший (не зависит от скролла)
    const stickTop = Math.min(0, window.innerHeight - heroSection.offsetHeight);
    const top = stickTop + (word.top - hero.top);
    // Низ видимой части слова: оно может чуть уходить за нижний край hero
    const bottom = Math.min(top + word.height, stickTop + heroSection.offsetHeight);
    const headerBottom = 96;
    const opacity = Math.max(0, Math.min(1, (edge - headerBottom) / (bottom - headerBottom)));

    if (!ghostMedia.matches || edge >= bottom || opacity === 0) {
      ghost.style.visibility = 'hidden';
      return;
    }

    ghost.style.visibility = 'visible';
    ghost.style.left = `${word.left}px`;
    ghost.style.top = `${top}px`;
    ghost.style.fontSize = getComputedStyle(heroWord).fontSize;
    ghost.style.opacity = opacity;
    // Видна только часть, уже накрытая следующей секцией; выше остаётся белое слово hero
    ghost.style.clipPath = `inset(${Math.max(0, edge - top)}px 0 -20% 0)`;
  };

  const requestGhost = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateGhost);
    }
  };

  window.addEventListener('scroll', requestGhost, { passive: true });
  window.addEventListener('resize', requestGhost);
  requestGhost();
}

