// The colours of the interface itself. They never change the colours of the arms.
// Loaded in the head, so the page is never shown in the wrong colours first. The colours are in css/app.css under data-ui.
window.H = window.H || {};

H.theme = (function () {
  const KEY = 'heraldisk-vaerksted-farver', NAMES = ['red', 'blue', 'green', 'purple', 'black'];
  let now = 'red';
  try { const s = localStorage.getItem(KEY); if (NAMES.includes(s)) now = s; } catch (e) { /* then red is used */ }
  function use(n) { if (NAMES.includes(n)) now = n; document.documentElement.dataset.ui = now; }
  use(now);
  return { NAMES, get: () => now, set(n) { use(n); try { localStorage.setItem(KEY, now); } catch (e) { /* then the choice is not remembered */ } } };
})();
