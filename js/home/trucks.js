import { t } from '../i18n.js';
import { reduceMotion } from '../modules/motion.js';
import { onFrame } from '../modules/frame.js';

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

// Километры от Гамбурга до городов коридора t.cities (пример)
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

  const passed = t.cities[state.t >= 1 ? state.segment + 1 : state.segment];
  // Без «DONE»: так строка вместе с ETA влезает в одну линию на телефоне
  routeDone.textContent = `${passed} · ${Math.round(km)} KM`;
  routeEta.textContent = share >= 0.999 ? t.arrived : t.eta;
}

/* ---------- Цикл анимации: идёт, только пока карта или карточка на экране ---------- */

const TRIP = 24000;  // 24 с от Гамбурга до Лиона
const STOP = 2500;   // пауза в Лионе
let startTime = null;
let frame = null;
// Что из карт сейчас видно
const visible = new Set();

const mapOf = (truck) => truck.el.ownerSVGElement;

// Карточка маршрута повторяет грузовик той географической карты, что показана:
// у desktop и mobile карт разные координаты. У скрытой через display карты нет прямоугольников.
function cardTruck() {
  const mobile = trucks.find((truck) => truck.el.dataset.truck === 'mobile');
  if (mobile && mapOf(mobile).getClientRects().length) return mobile;
  return trucks.find((truck) => truck.el.dataset.truck === 'desktop');
}

function placeTruck(truck, state) {
  truck.el.setAttribute('transform', `translate(${state.x.toFixed(2)} ${state.y.toFixed(2)})`);
}

function isCovered(map) {
  const next = map.closest('[data-overlap]')?.nextElementSibling;
  if (!next) return false;
  return next.getBoundingClientRect().top <= map.getBoundingClientRect().top;
}

function updateRunning() {
  setRunning([...visible].some((element) => !isCovered(element)));
}

function animateTrucks(now) {
  if (startTime === null) startTime = now;
  const elapsed = (now - startTime) % (TRIP + STOP);
  const progress = Math.min(elapsed / TRIP, 1);
  const source = cardTruck();

  trucks.forEach((truck) => {
    const state = pointAt(truck.points, truck.info, progress);
    placeTruck(truck, state);
    if (truck === source) updateRouteCard(state);
  });

  frame = requestAnimationFrame(animateTrucks);
}

function setRunning(isRunning) {
  if (isRunning && frame === null) {
    frame = requestAnimationFrame(animateTrucks);
  } else if (!isRunning && frame !== null) {
    cancelAnimationFrame(frame);
    frame = null;
  }
}

if (trucks.length) {
  if (reduceMotion) {
    trucks.forEach((truck) => placeTruck(truck, pointAt(truck.points, truck.info, 0.28)));
  } else if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      updateRunning();
    });
    window.addEventListener('scroll', onFrame(updateRunning), { passive: true });
    new Set(trucks.map(mapOf)).forEach((map) => observer.observe(map));
    const card = document.querySelector('.route-card');
    if (card) observer.observe(card);
  } else {
    setRunning(true);
  }
}
