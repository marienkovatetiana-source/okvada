/* ---------- FAQ-аккордеон (Services, Careers) ----------
   Несколько вопросов могут быть открыты одновременно.
   «Show all 9 questions» (Services) показывает скрытые вопросы 7–9. */

const faq = document.querySelector('[data-faq]');

if (faq) {
  const faqButtons = faq.querySelectorAll('.faq__btn');

  faqButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const answer = document.getElementById(btn.getAttribute('aria-controls'));
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!isOpen));
      answer.hidden = isOpen;
    });
  });

  const moreBtn = faq.querySelector('[data-faq-more]');
  const morePanel = document.getElementById('faq-more');

  if (moreBtn && morePanel) {
    moreBtn.addEventListener('click', () => {
      morePanel.hidden = false;
      moreBtn.hidden = true;
      // Фокус на первый показанный вопрос, чтобы клавиатура не потерялась
      morePanel.querySelector('.faq__btn').focus();
    });
  }
}
