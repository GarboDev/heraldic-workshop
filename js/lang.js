// Language: English or Danish. Must be loaded before all other scripts.
// - H.T('danish', 'english') is used for text written in the code.
// - H.tr('danish') looks up a text from the data files in js/data/english.js. If it is missing, the Danish text is shown.
// - In index.html the Danish text is in data-da, data-da-placeholder, data-da-aria-label or data-da-title.
window.H = window.H || {};
H.words = Object.create(null); // Danish -> English, filled in by js/data/english.js

H.lang = (function () {
  const KEY = 'heraldisk-vaerksted-sprog', ATTRS = ['placeholder', 'aria-label', 'title'];
  let now = 'en'; // English until the user chooses Danish
  try { if (localStorage.getItem(KEY) === 'da') now = 'da'; } catch (e) { /* then English is used */ }
  // The fixed text on the page. The English text is stored in data-en the first time the language is changed.
  function page() {
    document.documentElement.lang = now;
    document.querySelectorAll('[data-da]').forEach(e => { if (!('en' in e.dataset)) e.dataset.en = e.textContent; e.textContent = e.dataset[now]; });
    ATTRS.forEach(a => document.querySelectorAll(`[data-da-${a}]`).forEach(e => { if (!e.hasAttribute('data-en-' + a)) e.setAttribute('data-en-' + a, e.getAttribute(a)); e.setAttribute(a, e.getAttribute(`data-${now}-${a}`)); }));
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === now));
  }
  page();
  return {
    get: () => now,
    use(l) { now = l === 'en' ? 'en' : 'da'; page(); }, // without remembering the choice
    set(l) { this.use(l); try { localStorage.setItem(KEY, now); } catch (e) { /* then the choice is not remembered */ } }
  };
})();

H.T = (da, en) => H.lang.get() === 'en' ? en : da;
H.tr = s => H.lang.get() === 'en' && H.words[s] || s;
// The name of a tincture or a free colour. form: 'da' (common gender) or 'af' (neuter) in Danish
H.tn = (t, form) => H.tin(t)[H.lang.get() === 'en' ? 'en' : form || 'da'];
// The name of a charge or an ordinary in the singular or plural
H.noun = (def, n) => H.lang.get() === 'en' ? def.en[n > 1 ? 1 : 0] : def.da[n > 1 ? 2 : 1];
// The name of an imported charge. "egen figur" is the default name in saved designs and is only translated for display.
H.ownLabel = (c, l) => !c.label || c.label === 'egen figur' ? ((l || H.lang.get()) === 'en' ? 'custom charge' : 'egen figur') : c.label;
// Artists and sources in credits.js are names; only the Danish words around them are translated
H.trCredit = s => H.lang.get() !== 'en' ? s : s.replace('Ukendt', 'Unknown').replace('bearbejdet af', 'adapted by').replace('Eget arbejde', 'Own work').replace('frimærke', 'postage stamp').replace(/ og /g, ' and ');
