import { onFrame } from '../modules/frame.js';

/* ---------- Hero: слово okvada уезжает последним ----------
   Пока следующая секция наезжает на «прилипший» hero, поверх неё на том же месте
   остаётся серая копия слова и постепенно растворяется. Только desktop ≥ 1200 без reduced-motion. */

const header = document.querySelector('#header');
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

  const updateGhost = () => {
    const hero = heroSection.getBoundingClientRect();
    const word = heroWord.getBoundingClientRect();
    const edge = nextSection.getBoundingClientRect().top;
    // Место слова на экране, пока hero прилипший (не зависит от скролла)
    const stickTop = Math.min(0, window.innerHeight - heroSection.offsetHeight);
    const top = stickTop + (word.top - hero.top);
    // Низ видимой части слова: оно может чуть уходить за нижний край hero
    const bottom = Math.min(top + word.height, stickTop + heroSection.offsetHeight);
    const headerBottom = header ? header.offsetHeight : 0;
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

  const requestGhost = onFrame(updateGhost);

  window.addEventListener('scroll', requestGhost, { passive: true });
  window.addEventListener('resize', requestGhost);
  requestGhost();
}
