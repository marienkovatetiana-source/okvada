// Thank you: вариант «вне рабочих часов», адрес thank-you.html#outside-hours
function showOutsideHours() {
  const isClosed = location.hash === '#outside-hours';

  document.querySelectorAll('[data-ty-office]').forEach((item) => {
    item.hidden = isClosed;
  });

  document.querySelectorAll('[data-ty-closed]').forEach((item) => {
    item.hidden = !isClosed;
  });
}

showOutsideHours();
window.addEventListener('hashchange', showOutsideHours);
