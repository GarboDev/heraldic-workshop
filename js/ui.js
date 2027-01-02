// The user interface. All state is in `hist` (design) and `ui` (view).
(function () {
  const $ = id => document.getElementById(id), M = H.model, R = H.render, S = H.storage, T = H.T, tr = H.tr;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const example = i => Object.assign(M.clone(H.examples[i].design), { name: tr(H.examples[i].design.name) });
  const hist = M.history(S.loadDraft() || example(0));
  const ui = { view: 'editor', part: 'coat', theme: 'any', tab: 'shield', sel: null, group: [], groupOf: '', open: { form: true, opdel: true }, picker: null, grid: false, copy: {}, dele: {}, stash: {}, arms: null, fixes: [], sugg: [],
    gen: { period: 'p3', region: 'nor', theme: 'any', complexity: 2, kind: 'any', seed: 'nordstjernen', locks: {}, results: [], notes: [], make: null }, exOpen: null };
  let display = S.loadDisplay(hist.get()); // palette, flagpole and shading from the top bar; apply to all designs in the whole program
  const shown = d => Object.assign({}, d, display);
  const cur = () => shown(hist.get()), part = () => M.keys(cur()).includes(ui.part) && !H.shapes[cur().shape].bare ? ui.part : 'coat'; // see the keys in model.js

  /* ---------- Helpers ---------- */
  function toast(t, ms) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), ms || 2800); }
  function commit(d) { M.keys(d).forEach(k => { const c = M.at(d, k); if (c.tight && !c.charges.some(R.touched)) delete c.tight; }); hist.set(d); draw(); } // tight: see keepTight in model.js
  function edit(fn) { const d = M.clone(cur()); fn(d, M.at(d, part())); d.gen = null; commit(d); }
  const options = (table, sel, label) => Object.keys(table).map(k => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(label ? label(table[k]) : tr(table[k].da || table[k]))}</option>`).join('');
  const select = (path, table, sel, label) => `<select data-set="${path}" id="f-${path}">${options(table, sel, label)}</select>`;
  const row = (label, path, html) => `<div class="row"><label for="f-${path}">${label}</label>${html}</div>`;
  /* ---------- Drawings that wait until they are needed ---------- */
  // Some charges are very detailed, and a panel can hold hundreds of drawings. later() leaves an empty frame, and fill() draws those in view at once
  // and the rest when they are about to be scrolled into view. The size is set in app.css, so nothing moves. scroller: what scrolls, or null for the whole page.
  let frames = []; const watch = {};
  const later = make => `<svg data-later="${frames.push(make) - 1}" aria-hidden="true"></svg>`;
  const put = x => { x.outerHTML = x.make(); };
  function fill(id, html, scroller) {
    if (scroller && getComputedStyle(scroller).overflowY !== 'auto') scroller = null; // on small screens the whole page scrolls
    const box = $(id), makes = frames, top = scroller && scroller.scrollTop; frames = [];
    if (watch[id]) watch[id].disconnect(); box.innerHTML = html; if (scroller) scroller.scrollTop = top;
    const io = watch[id] = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); put(e.target); } }), { root: scroller, rootMargin: '500px 0px' });
    const view = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: innerHeight }, all = [...box.querySelectorAll('[data-later]')]; all.forEach(x => { x.make = makes[+x.dataset.later]; });
    const seen = all.filter(x => { const r = x.getBoundingClientRect(); return r.height && r.bottom > view.top && r.top < Math.min(view.bottom, innerHeight); }); // all are measured before any is drawn
    all.forEach(x => { if (!seen.includes(x)) io.observe(x); }); seen.forEach(put);
  }
  window.addEventListener('beforeprint', () => { if (!document.body.classList.contains('printing')) document.querySelectorAll('.page:not([hidden]) [data-later]').forEach(put); }); // a printed page shows everything
  ['picker', 'arms'].forEach(k => $(k).addEventListener('close', () => { $(k === 'picker' ? 'plist' : 'alist').innerHTML = ''; })); // hundreds of drawings need not stay in memory
  // Slider with a number field. The two stay in step, and the number can also be typed directly.
  const slider = (label, id, data, v, a, b, step) => row(label, id, `<div class="rng"><input type="range" id="f-${id}" ${data} min="${a}" max="${b}" step="${step}" value="${v}"><input type="number" id="f-${id}-tal" aria-label="${label}${T(', tal', ', number')}" ${data} min="${a}" max="${b}" step="${step}" value="${v}"></div>`);
  const range = (label, path, v, a, b, step) => slider(label, path, `data-set="${path}" data-num`, v, a, b, step);
  // Which copy of the charge the sliders move; null = all together
  function copyOf(i, n) { const c = ui.copy[part() + '.' + i]; return n > 1 && c < n ? c : null; }
  function posRows(d, i) {
    const n = R.spots(d, part(), i).length, c = copyOf(i, n), at = R.position(d, part(), i, c).map(Math.round);
    return (n > 1 ? `<div class="row"><label for="copy-${i}">${T('Flyt', 'Move')}</label><select id="copy-${i}" data-copy="${i}"><option value="">${T(`Alle ${n} samlet`, `All ${n} together`)}</option>${Array.from({ length: n }, (_, k) => `<option value="${k}"${k === c ? ' selected' : ''}>${T('Kun nr.', 'Only no.')} ${k + 1}</option>`).join('')}</select></div>` : '') +
      [T('Vandret', 'Horizontal'), T('Lodret', 'Vertical')].map((l, a) => slider(l, `pos-${i}-${a}`, `data-pos="${a}" data-i="${i}"`, at[a], -200, 200, 1)).join('');
  }
  // Free colours already used in the design, so they can be reused with one click
  function usedFree() { return [...new Set(JSON.stringify(M.fields(cur()).map(k => cur()[k]).concat(cur().crest)).match(/"#[0-9a-f]{6}"/g) || [])].map(s => s.slice(1, -1)).slice(0, 8); }
  function swatches(label, path, sel, auto) {
    const pal = cur().palette, free = usedFree(), own = H.isFree(sel);
    const button = t => { const n = H.isFree(t) ? H.tn(t) : tr(H.tin(t).da); return `<button data-pick="${path}" data-val="${t}" title="${n}" aria-label="${n}" aria-pressed="${sel === t}">${R.swatch(t, pal)}</button>`; };
    return `<div class="row"><span>${label}</span><div class="sw" role="group" aria-label="${label}">` + (auto ? `<button class="auto" data-pick="${path}" data-val="auto" aria-pressed="${sel === 'auto'}">Auto</button>` : '') +
      Object.keys(H.tinctures).concat(free).map(button).join('') +
      `<label class="own" title="${T('Vælg en fri farve', 'Choose any colour')}"><input type="color" id="farve-${path}" data-color="${path}" aria-label="${label}: ${T('vælg en fri farve', 'choose any colour')}" value="${own ? sel : H.tinctures[sel] ? H.hex(sel, pal) : '#3a8fb7'}"></label></div></div>`;
  }
  // The parts of the charge: one label per part, and the colours below apply to the selected one. "*" is all except eyes and teeth.
  function partRows(c, x, i, p) {
    const D = H.charges[x.id], keys = Object.keys(D.parts), rest = D.details ? ['accent'] : []; if (!keys.length) return D.details ? swatches(T('Detaljer', 'Details'), p + 'accent', x.accent, true) : '';
    const main = keys.filter(k => k !== 'eye' && k !== 'teeth').concat(rest), all = (main.length > 1 ? ['*'] : []).concat(main, keys.filter(k => !main.includes(k)));
    const val = k => k === '*' ? (main.every(m => val(m) === val(main[0])) ? val(main[0]) : '') : k === 'accent' ? x.accent : x.parts[k] || 'auto';
    const name = k => cap(k === '*' ? T('alle', 'all') : tr(k === 'accent' ? D.blz.da.replace(/^med | af$/g, '') : H.partName(x.id, k)[0])), on = all.includes(ui.dele[part() + '.' + i]) ? ui.dele[part() + '.' + i] : all[0];
    const dot = k => k === '*' ? '' : `<i>${R.swatch(k === 'accent' ? R.accentOf(x, c) : R.partOf(x, c, k), cur().palette)}</i>`;
    return `<div class="row"><span>${T('Dele', 'Parts')}</span><div class="chips" role="group" aria-label="${T('Vælg del, der skal farves', 'Choose the part to colour')}">${all.map(k => `<button id="del-${i}-${k === '*' ? 'alle' : k}" data-act="pickpart" data-i="${i}" data-del="${k}" aria-pressed="${k === on}">${dot(k)}${name(k)}</button>`).join('')}</div></div>` +
      swatches(name(on), p + (on === 'accent' ? on : 'parts.' + on), val(on), true);
  }
  const sec = (id, title, body) => `<details data-sec="${id}"${ui.open[id] ? ' open' : ''}><summary>${title}</summary><div>${body}</div></details>`;
  // "@" in a path is the arms being edited (the main arms, the second when quartered, or one in the inescutcheon)
  function setPath(d, path, v) { const k = path.split('.'), last = k.pop(), own = k[0] === '@' && k.shift() ? M.at(d, part()) : d; let o = own; k.forEach(x => { o = o[x]; });
    if (path === 'shape') { // trying several shapes in a row always starts from the first one, so nothing shrinks along the way and the way back is exact
      const from = ui.formed && ui.formed.to === JSON.stringify(Object.assign({}, d, { gen: null })) ? ui.formed.from : M.clone(d); Object.assign(d, v === from.shape ? M.clone(from) : R.reshape(from, v), { gen: null }); ui.formed = { from, to: JSON.stringify(d) }; return;
    }
    if (last === 'arr') { R.arrange(d, part(), +k[1], v); return; }
    if (last === 'place' && v === 'bordure') { const x = own.charges[+k[1]]; R.arrange(d, part(), +k[1], x.arr === 'orleout' ? x.arr : 'auto'); x.place = v; x.scale = 1; if (x.n === 1 && M.bordureOf(x, own)) x.n = 8; return; } // follows the bordure, so earlier moves no longer apply
    if (last === 'pat') { // the second tincture is a metal against a colour and the other way round, and not that of the field
      if (v === 'none') o.t2 = null; else if (!o.t2) { const f = own.field.t, first = xs => xs.find(t => !f.includes(t) && t !== o.t) || xs.find(t => t !== o.t); o.t2 = H.tin(o.t).kind === 'metal' ? first(['gules', 'azure', 'sable']) : first(['argent', 'or']); }
      if (v === 'none' || v === 'compony') delete o.pat; else o.pat = v; return;
    }
    if (last === 'cot') { if (v === 'none') delete o.cot; else o.cot = { style: v, t: o.cot ? o.cot.t : o.t }; return; }
    if (last === 'div') { const t = o.t; if (!H.divisions[v].three) t.length = 2; else if (!t[2]) t[2] = ['argent', 'or', 'gules', 'azure'].find(x => !t.includes(x)); } // the third tincture only exists when the field has three parts
    if (k[k.length - 1] !== 'parts') { o[last] = v; return; }
    const ch = own.charges[+k[1]], D = H.charges[ch.id], ks = last === '*' ? Object.keys(D.parts).filter(q => q !== 'eye' && q !== 'teeth') : [last];
    ks.forEach(q => { if (v === 'auto') delete o[q]; else o[q] = v; }); if (last === '*' && D.details) ch.accent = v;
  }

  // Centred (fixed) or movable. i: the number of the ordinary, or "felt" for the division
  function freeRows(x, i, path, max, central) {
    const b = (on, t) => `<button id="fri-${i}-${on ? 1 : 0}" data-act="setfree" data-i="${i}" data-on="${on ? 1 : ''}" aria-pressed="${!!x.free === on}">${t}</button>`, l = T('Placering', 'Position');
    return `<div class="row"><span>${l}</span><div class="chips" role="group" aria-label="${l}">${b(false, central ? T('I midten', 'Centred') : T('Fast plads', 'Fixed'))}${b(true, T('Flytbar', 'Movable'))}</div></div>` +
      (x.free ? range(T('Vandret', 'Horizontal'), path + 'dx', x.dx || 0, -max, max, 1) + range(T('Lodret', 'Vertical'), path + 'dy', x.dy || 0, -max, max, 1) : '');
  }

  /* ---------- Tabs and selection ---------- */
  // ui.tab is the tab on the left, and ui.sel is the number of the selected ordinary or charge (null = nothing).
  const TABS = { shield: ['Skjold', 'Shield'], field: ['Felt', 'Field'], ords: ['Heroldsbilleder', 'Ordinaries'], charges: ['Figurer', 'Charges'] };
  const isList = () => ui.tab === 'ords' || ui.tab === 'charges';
  function go(tab, sel) { ui.group = []; ui.tab = tab; ui.sel = sel; draw(); reveal(); }
  // Scroll the selection into view in the panel. On small screens the whole page scrolls, and then it must stay put
  function reveal() {
    const L = $('left'), it = L.querySelector('.item.open'); if (getComputedStyle(L).overflowY !== 'auto') return;
    if (!it) L.scrollTop = 0; else L.scrollTop += it.getBoundingClientRect().top - L.getBoundingClientRect().top - $('lhead').offsetHeight - 8;
  }
  // Show on the shield what is selected. If only one copy is selected, the others get a fainter frame
  function mark() {
    const P = $('preview'); P.querySelectorAll('.pickbox').forEach(x => x.remove()); P.querySelectorAll('.picked').forEach(x => x.classList.remove('picked'));
    const many = ui.group.length > 0; if (!many && (!isList() || ui.sel === null)) return;
    const x = !many && M.at(cur(), part())[ui.tab][ui.sel], one = ui.tab === 'charges' && x ? copyOf(ui.sel, x.n) : null;
    P.querySelectorAll('[data-el], [data-sel]').forEach(g => {
      const a = (g.dataset.el || g.dataset.sel).split('.'); if (many ? !ui.group.includes(g.dataset.el) : a.slice(0, 3).join('.') !== `${part()}.${ui.tab}.${ui.sel}`) return;
      const b = a[3] !== undefined && g.getBBox(); g.classList.add('picked'); if (!b) return;
      ['', ' dash'].forEach(c => { const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('class', 'pickbox' + c + (one !== null && +a[3] !== one ? ' other' : ''));
        Object.entries({ x: b.x - 2, y: b.y - 2, width: b.width + 4, height: b.height + 4, 'vector-effect': 'non-scaling-stroke' }).forEach(([k, v]) => r.setAttribute(k, v)); g.appendChild(r); });
    });
  }
  // An item in the list of ordinaries or charges. Only the selected one is expanded
  // sorts: the item can be dragged to another place in the list
  function item(i, icon, name, note, body, sorts) {
    const on = ui.sel === i;
    return `<div class="item${on ? ' open' : ''}"><button class="ihead" id="valg-${i}" data-act="pickitem" data-i="${i}" aria-expanded="${on}"${sorts ? ` title="${T('Træk for at skifte lag. Den øverste ligger øverst.', 'Drag to change the layer. The first one is on top.')}"` : ''}>${sorts ? '<span class="grip" aria-hidden="true"></span>' : ''}<span class="icon">${icon}</span><strong>${name}</strong>${note ? `<span class="muted">${note}</span>` : ''}</button>${on ? `<div class="ibody">${body()}</div>` : ''}</div>`;
  }

  /* ---------- Division into several arms, and inescutcheon with its own arms ---------- */
  const inShield = () => part().includes('/'), before = key => key.slice(0, key.lastIndexOf('/') + 1), tail = key => key.split('/').pop();
  const thumb = (c, more) => R.svg(Object.assign(M.design({ shape: 'heater', palette: cur().palette }), { coat: c }, more));
  // The name of a field in the shield it belongs to, e.g. "Field 1 and 3". Empty when the shield has only one coat of arms
  function sideLabel(d, key) {
    const h = M.holder(d, key), nos = M.fieldNos(h, key); if (tail(key) === 'point') return T('Skjoldfoden', 'Base'); if (!h.quarter) return '';
    return h.join === 'pale' ? (tail(key) === 'coat' ? T('Venstre', 'Left') : T('Højre', 'Right')) : T('Felt ', nos.length > 1 ? 'Quarters ' : 'Quarter ') + nos.join(T(' og ', ' and '));
  }
  const shieldLabel = (d, key) => T('Hjerteskjold', 'Inescutcheon') + (M.overs(d).some(x => key.startsWith(`${x.key}/${x.i}/`)) ? T(' i midten', ' over all') : key.startsWith('point/') ? T(' i skjoldfoden', ' in base') : !d.quarter ? '' : T(' i felt ', ' in ') + M.fieldNos(d, key.split('/')[0]).join(T(' og ', ' and ')));
  const partLabel = (d, key) => [key.includes('/') && shieldLabel(d, key), sideLabel(d, key)].filter(Boolean).join(', ') || T('Hovedvåben', 'Main arms');

  const LAYOUTS = { one: ['Ét våben', 'One coat'], pale: ['To side om side', 'Two side by side'], two: ['To våben i fire felter', 'Two coats in four quarters'], four: ['Fire våben', 'Four coats'] };
  const layoutOf = h => !h.quarter ? 'one' : h.join === 'pale' ? 'pale' : h.third || h.fourth ? 'four' : 'two';
  function layoutTiles(h) {
    const icon = (k, more) => thumb(M.coat('azure'), Object.assign(k === 'one' ? {} : { quarter: M.coat('or'), join: k === 'pale' ? 'pale' : 'quarter', ...(k === 'four' ? { third: M.coat('gules'), fourth: M.coat('argent') } : {}) }, more));
    const now = layoutOf(h), d = cur(), mark = M.coat(now === 'four' ? 'vert' : 'gules'), add = (id, on, more, name) => `<button id="opdel-${id}" data-act="${id}" aria-pressed="${on}">${icon(now, more)}${name}</button>`; // this one can be added to any of the layouts
    return `<div class="tiles four">${Object.keys(LAYOUTS).map(k => `<button id="opdel-${k}" data-act="layout" data-id="${k}" aria-pressed="${layoutOf(h) === k}">${icon(k)}${T(...LAYOUTS[k])}</button>`).join('')}</div>` +
      `<div class="tiles four" style="margin-top:6px">${add('point', !!h.point, { point: mark }, T('Felt i skjoldfoden', 'Field in the base'))}</div>`;
  }
  // Changes the fields of the shield being edited. Arms that are removed are remembered, so they return if the user switches back
  function change(next, fn) {
    const d = M.clone(cur()), key = part(), pre = before(key), h = M.holder(d, key), over = pre ? [] : M.overs(d);
    over.forEach(x => { d[x.key].ords = d[x.key].ords.filter(o => o !== x.o); }); // set aside, so it is neither copied nor removed along with a field
    const kept = ui.stash[pre] = Object.assign({}, ui.stash[pre]);
    ['quarter', 'third', 'fourth', 'point'].forEach(k => { if (h[k]) kept[k] = M.clone(h[k]); });
    fn(h, (k, other) => { if (!h[k]) h[k] = kept[k] ? M.clone(kept[k]) : other(); }); over.forEach(x => { const to = [x.key, ...M.fields(d)].find(k => d[k] && M.fields(d).includes(k) && d[k].ords.length < 4); if (to) d[to].ords.push(x.o); }); d.gen = null; ui.sel = null; ui.part = pre + next; ui.copy = {}; ui.dele = {}; commit(d);
  }

  // Which field is being edited. The line stays at the top together with the tabs when the panel is scrolled
  function partBar(d) {
    const all = M.keys(d); if (all.length < 2 || H.shapes[d.shape].bare) return '';
    const key = part();
    const chip = x => `<button data-part="${x}" aria-label="${partLabel(d, x)}" aria-pressed="${key === x}"><i>${thumb(M.plain(M.at(d, x)))}</i>${sideLabel(d, x) || (x.includes('/') ? T('Våbnet', 'The arms') : T('Hovedvåben', 'Main arms'))}</button>`;
    const groups = [...new Set(all.map(before))].map(pre => { const ks = all.filter(x => before(x) === pre), l = pre ? shieldLabel(d, ks[0]) : T('Skjoldet', 'The shield');
      return `<div class="chips" role="group" aria-label="${l}">${all.some(x => x.includes('/')) ? `<span>${l}</span>` : ''}${ks.map(chip).join('')}</div>`; }).join('');
    return `<div id="parts"><strong>${T('Du redigerer', 'You are editing')}</strong>${groups}</div>`;
  }
  // Buttons for the field being edited. Placed below the division
  function partTools(d) {
    const key = part(), h = M.holder(d, key), nos = M.fieldNos(h, key), k = tail(key), split = h.quarter && h.join !== 'pale';
    const b = (act, t, x) => `<button class="small" data-act="${act}"${x ? ` data-key="${x}"` : ''}>${t}</button>`, own = { third: 2, fourth: 1 }[k];
    return `<h3>${partLabel(d, key)}</h3><div class="bar">${b('fetchfield', T('Hent færdigt våben …', 'Fetch existing arms …'))}` +
      (!split ? '' : own ? b('repeat', T(`Gentag felt ${own} her`, `Repeat quarter ${own} here`), k) : nos.length > 1 ? b('ownfield', T(`Giv felt ${nos[1]} sit eget våben`, `Give quarter ${nos[1]} its own arms`), k === 'coat' ? 'fourth' : 'third') : '') +
      `</div>` + (M.keys(d).length < 2 ? '' : `<p class="muted" style="margin-top:8px">${T('Klik på et felt i skjoldet eller øverst i panelet for at skifte.', 'Click a field on the shield or at the top of the panel to switch.')}</p>`);
  }
  function choosePart(key) { if (key !== part()) { ui.part = key; ui.sel = null; draw(); reveal(); } }
  function openInner(i, key) { ui.part = `${key}/${i}/coat`; ui.copy = {}; ui.dele = {}; ui.tab = 'field'; ui.sel = null; }
  function toParts() { reveal(); const b = $('parts') && $('parts').querySelector('[aria-pressed=true]'); if (b) b.focus({ preventScroll: true }); }
  // The small shield shown large while it is being edited
  function closeUp(d) { const h = M.holder(d, part()); return R.svg(Object.assign(M.design({ shape: 'heater', palette: d.palette }), h), { pick: !!(h.quarter || h.point), part: tail(part()) }); }
  function shieldRows(o, i) {
    if (o.id !== 'escutcheon' || inShield()) return '';
    const l = T('Ligger på', 'Lies on'), on = (v, t) => `<button id="over-${i}-${v ? 1 : 0}" data-act="setover" data-i="${i}" data-on="${v ? 1 : ''}" aria-pressed="${!!o.over === v}">${t}</button>`;
    return (M.spread(cur()) ? `<div class="row"><span>${l}</span><div class="chips" role="group" aria-label="${l}">${on(true, T('Hele skjoldet', 'The whole shield'))}${on(false, T('Kun dette felt', 'This field only'))}</div></div>` : '') + (o.inner ? `<div class="bar"><button class="primary" data-act="editinner" data-i="${i}">${T('Redigér våbnet i skjoldet', 'Edit the arms on the shield')}</button><button data-act="delinner" data-i="${i}">${T('Fjern våbnet', 'Remove the arms')}</button></div>`
      : `<h3>${T('Våben i skjoldet', 'Arms on the shield')}</h3><div class="bar"><button data-act="newinner" data-i="${i}">${T('Lav nyt våben', 'Create new arms')}</button><button data-act="fetchinner" data-i="${i}">${T('Hent færdigt våben …', 'Fetch existing arms …')}</button></div>`);
  }
  // Picker with examples and library. ui.arms: { key } for a field or { key, i } for an inescutcheon that gets the complete arms
  function openArms(to) { ui.arms = to; $('asearch').value = ''; $('arms').showModal(); $('arms').scrollTop = 0; drawArms(); $('asearch').focus(); }
  function drawArms() {
    const q = $('asearch').value.trim().toLowerCase(), whole = ui.arms.i !== undefined;
    const alone = src => { const d = Object.assign(M.clone(src), { shape: 'heater', pole: false, quarter: null, point: null }); R.refit(src, 'coat', d, 'coat'); return d; };
    const tiles = (title, xs) => { const hits = xs.filter(x => x.name.toLowerCase().includes(q)); return hits.length ? `<h3>${title}</h3><div class="tiles">${hits.map(x => `<button data-act="pickarms" data-src="${esc(x.id)}">${later(() => R.svg(whole ? Object.assign(R.reshape(shown(x.design), 'heater'), { pole: false }) : alone(shown(x.design))))}${esc(x.name)}</button>`).join('')}</div>` : ''; };
    const lib = S.list().map(x => ({ id: 'l' + x.id, design: x.design, name: x.design.name || T('Uden navn', 'Untitled') })), ex = H.examples.map((e, i) => ({ id: 'e' + i, design: e.design, name: tr(e.design.name) })).filter(x => !H.shapes[x.design.shape].bare && (whole || !x.design.quarter));
    fill('alist', tiles(T('Dit bibliotek', 'Your library'), lib) + tiles(T('Eksempler', 'Examples'), ex) || `<p class="muted">${T('Ingen våben matcher søgningen.', 'No arms match the search.')}</p>`, $('arms'));
  }
  const source = v => v[0] === 'e' ? H.examples[+v.slice(1)].design : (S.list().find(x => x.id === v.slice(1)) || {}).design;
  /* ---------- Left panel ---------- */
  function drawLeft() {
    const d = cur(), c = M.at(d, part()), hold = M.holder(d, part()), F = c.field, D = H.divisions[F.div];
    const mini = (fn, shape) => { const x = M.design({ shape: shape || 'heater', palette: d.palette, pole: false }); x.coat = M.coat('azure', 'or'); fn(x.coat); return R.svg(x); };
    // The tabs are functions, so only the one being shown is built
    const shapes = () => Object.keys(H.shapeCats).map(cat => `<h3>${tr(H.shapeCats[cat])}</h3><div class="tiles">` + Object.keys(H.shapes).filter(k => H.shapes[k].cat === cat).map(k =>
      `<button data-pick="shape" data-val="${k}" aria-pressed="${d.shape === k}">${k === 'badge' ? R.chargeIcon('lion', 'or', d.palette) : mini(() => {}, k)}${tr(H.shapes[k].da)}</button>`).join('') + '</div>').join('');
    const divs = () => '<div class="tiles">' + Object.keys(H.divisions).map(k => `<button data-pick="@.field.div" data-val="${k}" aria-pressed="${F.div === k}">${mini(x => { x.field.div = k; })}${tr(H.divisions[k].da)}</button>`).join('') + '</div>';
    const lineLabel = l => tr(l.da), PL = { field: 'I feltet', ord: 'På heroldsbilledet', chief: 'På skjoldhovedet', bordure: 'På borten', over: 'Over det hele', mark: 'Lille mærke øverst' }, AR = { auto: 'Automatisk', row: 'På række', col: 'Over hinanden', bend: 'På skrå', bends: 'På skrå (modsat)', chevron: 'Som en sparre', cross: 'I kors', saltire: 'I andreaskors', circle: 'I kreds', orle: 'Langs kanten', orleout: 'Langs kanten, toppen udad', semy: 'Strøet over feltet' };
    // The top layer comes first in both lists
    const list = (kind, html) => `<div${c[kind].length > 1 ? ' class="sorts"' : ''}>${html}</div>`;
    const ords = () => R.layers(c, 'ords').reverse().map(i => { const o = c.ords[i], O = H.ordinaries[o.id], p = `@.ords.${i}.`;
      return item(i, mini(x => x.ords.push(Object.assign({}, o, { inner: null, free: false }))), cap(o.pts ? T('turnerkrave', 'label') : H.noun(O, 1)), o.n > 1 ? '× ' + o.n : '', () => `<div class="bar"><button class="small" data-act="delord" data-i="${i}">${T('Fjern', 'Remove')}</button></div>${o.inner ? '' : swatches(T('Tinktur', 'Tincture'), p + 't', o.t)}` +
        (O.two ? row(T('Mønster', 'Pattern'), p + 'pat', select(p + 'pat', Object.assign({ none: { name: 'Ensfarvet' } }, o.id === 'bordure' ? { compony: H.patterns.compony } : H.patterns), M.patOf(o) || 'none', x => tr(x.name))) + (o.t2 ? swatches(T('Anden tinktur', 'Second tincture'), p + 't2', o.t2) : '') : '') +
        (O.lines ? row(T('Kant', 'Edge'), p + 'line', select(p + 'line', H.lines, o.line, lineLabel)) : '') + (O.max > 1 ? range(T('Antal', 'Number'), p + 'n', o.n, 1, O.max, 1) : '') + (o.id === 'label' ? range(T('Flige', 'Points'), p + 'pts', o.pts || 3, 2, 7, 1) : '') + (O.central && o.id !== 'pile' || !R.movable(o) && o.id !== 'tressureflory' ? range(T('Tykkelse', 'Thickness'), p + 'w', o.w || 1, 0.4, 2, 0.05) : o.id === 'escutcheon' ? range(T('Størrelse', 'Size'), p + 'w', o.w || 1, 0.4, 2, 0.05) : '') + (O.cotised && o.n === 1 ? row(T('Ledsagende lister', 'Cotises'), p + 'cot', select(p + 'cot', Object.assign({ none: { da: 'ingen', en: 'none' } }, H.cotises), o.cot ? o.cot.style : 'none', x => T(x.da, x.en))) + (o.cot ? swatches(T('Listernes tinktur', 'Tincture of the cotises'), p + 'cot.t', o.cot.t) : '') : '') + (R.movable(o) ? freeRows(o, i, p, 200, O.central || o.id === 'escutcheon') : '') + shieldRows(o, i), c.ords.length > 1); }).join('');
    const charges = () => R.layers(c).reverse().map(i => { const x = c.charges[i], p =`@.charges.${i}.`, D2 = H.charges[x.id], nm = D2 ? tr(D2.lab) : H.ownLabel(x);
      const icon = D2 ? R.chargeIcon(x.id, x.t, d.palette) : R.svg(Object.assign(M.design({ shape: 'badge', palette: d.palette }), { coat: Object.assign(M.coat(), { charges: [Object.assign({}, x, { n: 1, scale: 1, dx: 0, dy: 0, arr: 'auto' })] }) }));
      const semy = x.arr === 'semy' && x.place !== 'mark';
      return item(i, icon, esc(cap(nm)), semy ? T('strøet', 'semy') : x.n > 1 && x.place !== 'mark' ? '× ' + x.n : '', () => `<div class="bar"><button class="small" data-act="swapcharge" data-i="${i}">${T('Skift figur', 'Change charge')}</button><button class="small" id="dup-${i}" data-act="dupcharge" data-i="${i}"${c.charges.length >= 6 ? ` disabled title="${T('Der kan højst være seks slags figurer.', 'There can be at most six kinds of charges.')}"` : ''}>${T('Duplikér', 'Duplicate')}</button><button class="small" data-act="delcharge" data-i="${i}">${T('Fjern', 'Remove')}</button></div>` +
        swatches(T('Tinktur', 'Tincture'), p + 't', x.t) +
        (x.id === 'custom' ? `<div class="row"><span></span><label><input type="checkbox" data-set="${p}keep"${x.keep ? ' checked' : ''}> ${T('Behold filens egne farver', "Keep the file's own colours")}</label></div>` : '') +
        (x.arr !== 'semy' && x.place !== 'mark' ? range(T('Antal', 'Number'), p + 'n', x.n, 1, 12, 1) : '') + range(T('Størrelse', 'Size'), p + 'scale', Math.round(x.scale * 100) / 100, 0.1, 5, 0.05) + row(T('Placering', 'Position'), p + 'place', select(p + 'place', PL, x.place)) + row(T('Opstilling', 'Arrangement'), p + 'arr', select(p + 'arr', M.bordureOf(x, c) ? { auto: AR.auto, orleout: 'Med toppen udad' } : AR, x.arr)) +
        `<div class="row"><span></span><label><input type="checkbox" data-set="${p}flip"${x.flip ? ' checked' : ''}> ${T('Vend mod venstre side af skjoldet', 'Turn to the left side of the shield (contourné)')}</label></div>` +
        sec('mere', T('Flere indstillinger', 'More settings'), (D2 ? partRows(c, x, i, p) : '') + range('Rotation (°)', p + 'rot', x.rot || 0, -180, 180, 1) + posRows(d, i)), c.charges.length > 1); }).join('');
    const divide = () => H.shapes[d.shape].bare ? '' : sec('opdel', inShield() ? T('Opdeling af hjerteskjoldet', 'Division of the inescutcheon') : T('Opdeling i flere våben', 'Division into several arms'), layoutTiles(hold) + partTools(d));
    // Helm and crest belong to the whole design and only suit shields. The most typical crests of the region come first
    const crest = () => { if (H.shapes[d.shape].cat !== 'shield' || inShield()) return ''; const x = d.crest, own = H.regions[d.region].crests, W = k => own[k] || 0;
      const ids = [...new Set(Object.values(H.regions).flatMap(r => Object.keys(r.crests)).concat(x ? x.id : []))].sort((a, b) => W(b) - W(a) || tr(H.charges[a].lab).localeCompare(tr(H.charges[b].lab))), table = Object.fromEntries(ids.map(k => [k, { da: H.charges[k].lab }]));
      return sec('hjelm', T('Hjelm og hjelmtegn', 'Helm and crest'), `<div class="row"><span></span><label><input type="checkbox" id="crest-on" data-act="crest"${x ? ' checked' : ''}> ${T('Vis hjelm over skjoldet', 'Show a helm above the shield')}</label></div>` +
        (x ? row(T('Hjelmtegn', 'Crest'), 'crest.id', select('crest.id', table, x.id, l => cap(tr(l.da)))) + swatches(T('Tinktur', 'Tincture'), 'crest.t', x.t) + swatches(T('Hjelmklæde', 'Mantling'), 'crest.m.0', x.m[0]) + swatches(T('Foer', 'Lining'), 'crest.m.1', x.m[1]) : '')); };
    const count = { ords: c.ords.length, charges: c.charges.length };
    const tabs = `<div class="tabs" role="group" aria-label="${T('Hvad vil du redigere?', 'What do you want to edit?')}">${Object.keys(TABS).map(k => `<button id="fane-${k}" data-act="tab" data-tab="${k}" aria-pressed="${ui.tab === k}">${T(...TABS[k])}${count[k] ? ` <span>${count[k]}</span>` : ''}</button>`).join('')}</div>`;
    const none = t => `<p class="muted">${t}</p>`, full = c.charges.length >= 6 ? ' disabled' : '';
    const pages = {
      shield: () => divide() +
      crest() + sec('form', T('Form: ', 'Shape: ') + tr(H.shapes[d.shape].da), shapes()),
      field: () => swatches(D.two ? T('Første del', 'First part') : T('Tinktur', 'Tincture'), '@.field.t.0', F.t[0]) + (D.two ? swatches(T('Anden del', 'Second part'), '@.field.t.1', F.t[1]) : '') + (D.three ? swatches(T('Tredje del', 'Third part'), '@.field.t.2', F.t[2]) : '') +
        (D.lines ? row(T('Delelinje', 'Line'), '@.field.line', select('@.field.line', H.lines, F.line, lineLabel)) : '') + (D.n ? range(T('Antal', 'Number'), '@.field.n', F.n, D.n[0], D.n[1], 1) : '') + (F.div === 'plain' ? '' : freeRows(F, 'felt', '@.field.', 100, true)) + `<h3>${T('Inddeling', 'Division')}</h3>` + divs(),
      ords: () => (c.ords.length ? list('ords', ords()) : none(T('Heroldsbilleder er store, enkle former som bjælker, kors og sparrer. Vælg en herunder.', 'Ordinaries are large, simple shapes such as fesses, crosses and chevrons. Choose one below.'))) + (c.ords.length < 4 ? `<h3>${T('Tilføj', 'Add')}</h3><div class="tiles">` + Object.keys(H.ordinaries).filter(k => !c.ords.some(o => o.id === k)).map(k => `<button data-act="addord" data-id="${k}">${mini(x => x.ords.push(M.ord(k, 'or')))}${cap(H.noun(H.ordinaries[k], 1))}</button>`).join('') + '</div>' : ''),
      charges: () => (c.charges.length ? list('charges', charges()) : none(T('Der er ingen figurer endnu.', 'There are no charges yet.'))) + `<div class="bar"><button class="primary" data-act="addcharge"${full}>${T('Tilføj figur', 'Add charge')}</button><button data-act="importsvg"${full}>${T('Importér egen SVG', 'Import your own SVG')}</button></div>${full ? none(T('Der kan højst være seks slags figurer.', 'There can be at most six kinds of charges.')) : ''}`
    };
    $('left').innerHTML = `<div id="lhead">${tabs}${partBar(d)}</div>${inShield() ? `<div id="closeup" class="closeup">${closeUp(d)}</div>` : ''}<div class="tabpage">${pages[ui.tab]()}</div>`;
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- Middle and right ---------- */
  function drawPreview(d) {
    $('preview').innerHTML = R.svg(d, { title: H.blazon.now(d), edit: true, select: true, grid: ui.grid, part: part(), pick: M.keys(d).length > 1 }); if ($('closeup') && M.at(d, part())) $('closeup').innerHTML = closeUp(d); mark();
    [H.lang.get(), H.T('en', 'da')].forEach((l, i) => { const e = $('blazon' + (i + 1)); e.lang = l; e.textContent = H.blazon[l](d); }); // the selected language first
    $('credit').textContent = H.creditText(d);
  }
  function drawRight() {
    clearTimeout(waiting); waiting = 0; onRight = forRight(); const d = cur(), rs = H.rules.check(d), SEV = { 3: T('Regelbrud', 'Rule broken'), 2: T('Advarsel', 'Warning'), 1: T('Bemærkning', 'Note') }; ui.fixes = [];
    const bad = rs.some(r => r.sev > 1);
    const list = rs.map(r => `<div class="rule s${r.sev}"><span class="sev">${SEV[r.sev]}</span><strong>${esc(r.title)}</strong><p>${esc(r.short || r.text)}</p>` +
      (r.short ? `<details class="why"><summary aria-label="${T('Hele forklaringen', 'Full explanation')}" title="${T('Hele forklaringen', 'Full explanation')}">i</summary><p>${esc(r.text)}</p></details>` : '') +
      (r.fixes.length ? `<div class="bar">${r.fixes.map(x => `<button class="small" data-act="fix" data-i="${ui.fixes.push(x.design) - 1}">${esc(x.label)}</button>`).join('')}</div>` : '') + '</div>').join('');
    ui.sugg = [];
    const groups = H.suggest(d, { theme: ui.theme, part: part() }).map(g => `<h3>${g.title}</h3>` + (g.items.length ? `<div class="sugg">${g.items.map(x =>
      `<button data-act="sugg" data-i="${ui.sugg.push(x.design) - 1}">${later(() => R.svg(Object.assign({}, x.design, { pole: false })))}<strong>${esc(cap(x.title))}</strong><span>${esc(x.hist)}</span></button>`).join('')}</div>` : `<p class="muted">${T('Ingen forslag passer til tema og periode.', 'No suggestions match the theme and period.')}</p>`)).join('');
    const place = `<h2>${T('Tid og sted', 'Time and place')}</h2><p class="muted">${T('Regler og forslag tilpasses denne periode og region.', 'Rules and suggestions are adapted to this period and region.')}</p>` +
      row(T('Periode', 'Period'), 'period', select('period', H.periods, d.period)) + row('Region', 'region', select('region', H.regions, d.region));
    fill('right', place + `<h2 style="margin-top:22px">${T('Regler', 'Rules')}</h2>${bad ? '' : `<p id="verdict">${T('Våbnet følger reglerne for perioden.', 'The arms follow the rules of the period.')}</p>`}${list}` +
      `<h2 style="margin-top:22px">${T('Forslag', 'Suggestions')}</h2><div class="row"><label for="theme">${T('Tema', 'Theme')}</label><select id="theme">${options(H.themes, ui.theme)}</select></div>${groups}`, $('right'));
  }
  // Keep focus and scroll position when the panels are redrawn
  function keepFocus(fn) {
    const a = document.activeElement, sel = a && a !== document.body ? a.dataset && a.dataset.el ? `[data-el="${a.dataset.el}"]` : a.id ? '#' + CSS.escape(a.id) : a.dataset && a.dataset.part ? `[data-part="${a.dataset.part}"]` : a.dataset && a.dataset.pick ? `[data-pick="${a.dataset.pick}"][data-val="${a.dataset.val}"]` : null : null;
    const tops = ['left', 'right'].map(i => $(i).scrollTop); fn(); ['left', 'right'].forEach((i, k) => { $(i).scrollTop = tops[k]; });
    if (sel) { const e = document.querySelector(sel); if (e) e.focus({ preventScroll: true }); }
  }
  // The panel on the right is by far the heaviest to build, since every suggestion is a complete drawing. While the user is editing, it waits for a short pause.
  // waiting: the timer while the panel is out of date, otherwise 0. onRight: what the panel was built from, so merely selecting something does not rebuild it.
  let waiting = 0, onRight = '';
  const forRight = () => JSON.stringify([cur(), part(), ui.theme, H.lang.get()]);
  function drawRightSoon() {
    clearTimeout(waiting); waiting = 0; if (forRight() === onRight) return;
    waiting = setTimeout(() => { if (drag && drag.on) drawRightSoon(); else keepFocus(drawRight); }, 200);
  }
  function draw(now) {
    const d = cur(), p = part(); if (p !== ui.part) ui.sel = null; ui.part = p; if (!isList() || !M.at(d, p)[ui.tab][ui.sel]) ui.sel = null; if (ui.sel !== null || ui.groupOf !== groupKey()) ui.group = [];
    keepFocus(() => { drawLeft(); if (now) drawRight(); drawPreview(d); }); if (!now) drawRightSoon();
    $('grid').setAttribute('aria-pressed', ui.grid); drawHint(); $('resetpos').hidden = !M.keys(d).some(k => { const v = M.at(d, k); return v.field.dx || v.field.dy || v.ords.some(o => o.dx || o.dy) || v.charges.some(c => c.dx || c.dy || c.pos.some(Boolean)); }); if ($('name').value !== d.name) $('name').value = d.name;
    $('undo').disabled = !hist.canUndo(); $('redo').disabled = !hist.canRedo(); $('seed').textContent = d.gen ? 'Seed: ' + d.gen.seed : '';
    S.saveDraft(d);
  }

  // One line of help at a time, so the shield does not change size when something is selected
  function drawHint() {
    const n = ui.group.length; $('grouphint').hidden = !n; $('gridhint').hidden = n > 0 || !ui.grid;
    $('grouphint').textContent = n ? T(`${n} valgt. Træk i en af dem, eller brug piletasterne, så flytter de sammen. Klik på en figur med Shift for at tage den til eller fra.`, `${n} selected. Drag one of them or use the arrow keys, and they move together. Shift-click a charge to add or remove it.`) : '';
  }

  /* ---------- Generator ---------- */
  function card(d, acts, extra) { return `<article class="card"${extra === '' ? ` title="${esc(H.blazon.now(d))}"` : ''}>${later(() => R.svg(shown(d)))}<strong>${esc(d.name || T('Uden navn', 'Untitled'))}</strong>${extra === '' ? '' : `<p>${extra !== undefined ? extra : esc(H.blazon.now(d))}</p>`}<div class="bar">${acts}</div></article>`; }
  function drawGen() {
    const g = ui.gen, f = (l, k, t) => `<label class="f">${l}<select data-gen="${k}">${options(t, String(g[k]))}</select></label>`, LK = { shape: 'Form', field: 'Inddeling', colours: 'Farver', ords: 'Heroldsbilleder', charges: 'Figurer' };
    fill('generator', `<h2>Generator</h2><p>${T('Lav nye våben, der passer til tid og sted. Låste dele hentes fra det design, du har åbent i værkstedet. En slægtsserie bygger også på det design, og du får en ny serie, hver gang du trykker.', 'Create new arms that suit a time and place. Locked parts are taken from the design you have open in the workshop. A family series is also based on that design, and you get a new series each time you click.')}</p>
      <div class="controls">${f(T('Periode', 'Period'), 'period', H.periods)}${f('Region', 'region', H.regions)}${f(T('Tema', 'Theme'), 'theme', H.themes)}${f('Type', 'kind', { any: 'Alle former', shield: 'Skjolde', flag: 'Flag og bannere', emblem: 'Emblemer' })}${f(T('Kompleksitet', 'Complexity'), 'complexity', { 1: 'Enkel', 2: 'Middel', 3: 'Rig' })}
      <label class="f">Seed<input data-gen="seed" value="${esc(g.seed)}" maxlength="70"></label></div>
      <div class="controls"><fieldset><legend>${T('Lås fra værkstedet', 'Lock from the workshop')}</legend>${Object.keys(LK).map(k => `<label><input type="checkbox" data-lock="${k}"${g.locks[k] ? ' checked' : ''}> ${tr(LK[k])}</label>`).join('')}</fieldset></div>
      <div class="bar"><button class="primary" data-act="gen">${T('Lav nye våben', 'Create new arms')}</button><button data-act="regen">${T('Genskab fra seed', 'Recreate from seed')}</button><button data-act="family">${T('Lav slægtsserie af åbent design', 'Create family series from open design')}</button>${g.results.length ? `<span class="grow"></span><button data-act="saveall">${T('Gem alle', 'Save all')}</button><button data-act="sheet" data-src="gen">${T('Eksportér ark (PNG)', 'Export sheet (PNG)')}</button>` : ''}</div>
      <div class="cards${g.notes.length ? '' : ' compact'}">${g.results.map((d, i) => card(d, `<button class="small primary" data-act="open" data-src="gen" data-i="${i}">${T('Åbn', 'Open')}</button><button class="small" data-act="saveone" data-i="${i}">${T('Gem', 'Save')}</button>`, g.notes[i] ? `${esc(g.notes[i])}<br><span class="muted">${esc(H.blazon.now(d))}</span>` : '')).join('')}</div>`, null);
  }
  // At least 15 arms, rounded up so the last row is always full
  function genCount() {
    const e = $('generator').querySelector('.cards'), cols = e && e.offsetWidth ? getComputedStyle(e).gridTemplateColumns.split(' ').length : 5;
    return Math.ceil(15 / cols) * cols;
  }
  // If the number of columns changes, the count is adjusted. The first arms stay the same because each has its own seed
  new ResizeObserver(() => { const g = ui.gen; if (ui.view === 'generator' && g.fill && g.results.length !== genCount()) { g.make(); drawGen(); } }).observe($('generator'));
  function runGen(newSeed) {
    const g = ui.gen; if (newSeed) g.seed = Math.random().toString(36).slice(2, 8);
    if (!g.seed) g.seed = 'seed';
    const o = { seed: g.seed, period: g.period, region: g.region, theme: g.theme, complexity: +g.complexity, kind: g.kind, locks: Object.assign({}, g.locks), base: Object.values(g.locks).some(Boolean) ? cur() : null };
    const single = !newSeed && /-\d+$/.test(g.seed); // a single design, e.g. "abc-3"
    g.fill = !single;
    g.make = () => { // called again when the language is changed
      g.results = single ? [H.generate.one(o)] : H.generate.many(o, genCount()); g.notes = []; g.results.forEach((d, i) => { d.name = T('Våben ', 'Arms ') + (single ? o.seed : i + 1); }); }; g.make(); drawGen();
  }

  /* ---------- Library and examples ---------- */
  function folderHtml() {
    const F = H.folder, f = F.info(), b = (act, t, c) => `<button data-act="${act}"${c ? ' class="primary"' : ''}>${t}</button>`;
    if (!F.supported()) return `<p>${T('Denne browser kan ikke gemme biblioteket i en mappe. Brug Chrome eller Edge, eller eksportér til JSON.', 'This browser cannot save the library in a folder. Use Chrome or Edge, or export to JSON.')}</p>`;
    if (f.state === 'none') return `<p>${T('Vælg en mappe, så gemmes hvert design også som en JSON-fil på din computer.', 'Choose a folder, and each design is also saved as a JSON file on your computer.')}</p><div class="bar">${b('folder', T('Vælg mappe', 'Choose folder'), true)}</div>`;
    if (f.state === 'prompt') return `<p>${T(`Browseren skal have lov til at bruge mappen "${esc(f.name)}" igen, før nye designs gemmes der.`, `The browser needs permission to use the folder "${esc(f.name)}" again before new designs are saved there.`)}</p><div class="bar">${b('folderok', T('Giv adgang til mappen', 'Allow access to the folder'), true)}${b('folder', T('Skift mappe', 'Change folder'))}</div>`;
    if (f.state === 'error') return `<p>${T(`Mappen "${esc(f.name)}" kan ikke bruges lige nu.`, `The folder "${esc(f.name)}" cannot be used right now.`)} ${esc(f.error)}</p><div class="bar">${b('folderok', T('Prøv igen', 'Try again'))}${b('folder', T('Vælg en anden mappe', 'Choose another folder'), true)}</div>`;
    return `<p>${T(`Hvert design gemmes også som en JSON-fil i mappen "${esc(f.name)}". Sletter du et design her, flyttes filen til undermappen "Deleted".`, `Each design is also saved as a JSON file in the folder "${esc(f.name)}". If you delete a design here, its file is moved to the subfolder "Deleted".`)}</p><div class="bar">${b('folder', T('Skift mappe', 'Change folder'))}</div>`;
  }
  function folderDone(r, tell) {
    const f = H.folder.info(); if (ui.view === 'library') drawLib();
    if (r && r.fetched) toast(`${r.fetched} ${r.fetched === 1 ? 'design' : 'designs'} ${T('hentet fra mappen.', 'loaded from the folder.')}`); else if (r && tell) toast(T('Biblioteket er gemt i mappen.', 'The library is saved in the folder.'));
    else if (!r && f.state !== 'none') toast(T('Mappen er ikke opdateret. Se under Bibliotek.', 'The folder is not up to date. See Library.'));
  }
  const toFolder = tell => H.folder.save().then(r => folderDone(r, tell)).catch(() => folderDone(null));
  // How many designs exist only in this browser? A folder in use already holds a copy of each one
  const uncopied = () => S.isOk() && ['none', 'error'].includes(H.folder.info().state) ? S.uncopied().length : 0;
  // Reminds the user the first time and then at every fifth design, so it does not become noise
  function saved(text) { const n = uncopied(), remind = n === 1 || n > 0 && n % 5 === 0; toast(text + (remind ? ' ' + T('Husk at tage en kopi under Bibliotek.', 'Remember to make a copy under Library.') : ''), remind && 6000); }
  function drawLib() {
    // An id can come from an unknown file in the folder, so it must always go through esc
    const xs = S.list(), st = S.status(xs), any = xs.length || st.hidden, only = uncopied();
    fill('library', `<h2>${T('Bibliotek', 'Library')}</h2><p>${S.isOk() ? T('Designs gemmes i denne browser på denne computer. Eksportér til JSON for at tage en kopi.', 'Designs are saved in this browser on this computer. Export to JSON to make a copy.') : T('Browseren tillader ikke lagring her. Designs forsvinder, når siden lukkes, så eksportér dem til JSON.', 'The browser does not allow storage here. Designs disappear when the page is closed, so export them to JSON.')}</p>${st.hidden ? `<p>${st.hidden} ${st.hidden === 1 ? 'design' : 'designs'} ${T('kan ikke vises i denne version af programmet. De er stadig gemt og kommer med, når du eksporterer alle.', 'cannot be shown in this version of the program. They are still saved and are included when you export all.')}</p>` : ''}${st.broken ? `<p>${T('Det gemte bibliotek kunne ikke læses. Det er ikke slettet, og der lægges en kopi til side, før der gemmes noget nyt.', 'The saved library could not be read. It has not been deleted, and a copy is set aside before anything new is saved.')}</p>` : ''}
      ${only ? `<p class="remind">${only === 1 ? T('1 design findes kun i denne browser.', '1 design exists only in this browser.') : T(`${only} designs findes kun i denne browser.`, `${only} designs exist only in this browser.`)} ${T('Biblioteket kan forsvinde, hvis browserens data ryddes, og Safari kan selv slette det, hvis du ikke bruger siden i en uge. Vælg "Eksportér alle (JSON)" for at tage en kopi.', 'The library can be lost if the browser data is cleared, and Safari may delete it by itself if you do not use the page for a week. Choose "Export all (JSON)" to make a copy.')}</p>` : ''}${folderHtml()}<div class="bar"><button data-act="importjson">${T('Importér JSON', 'Import JSON')}</button>${any ? `<button data-act="libjson"${only ? ' class="primary"' : ''}>${T('Eksportér alle (JSON)', 'Export all (JSON)')}</button>` : ''}${xs.length ? `<button data-act="sheet" data-src="lib">${T('Eksportér ark (PNG)', 'Export sheet (PNG)')}</button><button data-act="sheetsvg">${T('Eksportér ark (SVG)', 'Export sheet (SVG)')}</button>` : ''}</div>` +
      (xs.length ? `<div class="cards">${xs.map(x => card(x.design, `<button class="small primary" data-act="open" data-src="lib" data-id="${esc(x.id)}">${T('Åbn', 'Open')}</button><button class="small" data-act="dellib" data-id="${esc(x.id)}">${T('Slet', 'Delete')}</button>`)).join('')}</div>` : any || st.broken ? '' : `<p class="muted" style="margin-top:20px">${T('Biblioteket er tomt. Vælg "Gem i bibliotek" i værkstedet for at lægge et design her.', 'The library is empty. Choose "Save to library" in the workshop to put a design here.')}</p>`), null);
  }
  // The groups are listed on the left (in a dropdown on small screens), and the one being read is marked
  function drawEx() {
    const groups = [...new Set(H.examples.map(e => e.group))], label = T('Spring til', 'Jump to'), count = g => H.examples.filter(e => e.group === g).length;
    fill('examples', `<h2>${T('Historiske eksempler', 'Historical examples')}</h2><p>${T('Kendte våben, tegnet så tæt på forlægget som programmets figurer tillader. Teksten nævner, hvad der afviger. Åbn et for at bruge det som udgangspunkt eller se, hvad reglerne siger om det.', "Well-known arms, drawn as close to the original as the program's charges allow. The text mentions what differs. Open one to use it as a starting point or to see what the rules say about it.")}</p>
      <select class="narrow" data-exgroup aria-label="${label}">${groups.map((g, k) => `<option value="${k}">${esc(tr(g))} (${count(g)})</option>`).join('')}</select>
      <div class="reader"><div class="toc wide" role="navigation" aria-label="${label}"><h3>${label}</h3>${groups.map((g, k) => `<button data-act="exgroup" data-i="${k}"><span>${esc(tr(g))}</span><span class="muted">${count(g)}</span></button>`).join('')}</div>
      <div class="groups">${groups.map((g, k) => `<h3 id="exg-${k}" tabindex="-1">${esc(tr(g))}</h3><div class="cards">${H.examples.map((e, i) => e.group !== g ? '' : card(example(i), `<button class="small primary" data-act="open" data-src="ex" data-i="${i}">${T('Åbn', 'Open')}</button>`, `${esc(tr(e.note))}<br><span class="muted">${esc(H.periods[e.design.period].short)}</span>`)).join('')}</div>`).join('')}</div></div>`, null);
    markGroup();
  }
  function markGroup() {
    const hs = [...document.querySelectorAll('#examples .groups > h3')], end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2 && scrollY > 0;
    const at = end ? hs.length - 1 : Math.max(0, hs.filter(h => h.getBoundingClientRect().top < document.querySelector('.top').offsetHeight + 70).length - 1);
    document.querySelectorAll('#examples .toc button').forEach((b, k) => { if (k === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    document.querySelector('#examples [data-exgroup]').value = at;
  }
  function goGroup(k) { const h = $('exg-' + k); h.scrollIntoView(); h.focus({ preventScroll: true }); markGroup(); }
  window.addEventListener('scroll', () => { if (ui.view === 'examples' && $('exg-0')) markGroup(); }, { passive: true });
  new ResizeObserver(() => document.documentElement.style.setProperty('--topbar', document.querySelector('.top').offsetHeight + 'px')).observe(document.querySelector('.top')); // the sticky parts of the pages stop below the top bar
  /* ---------- About heraldry: a list of articles and the one being read. The texts are in js/data/guide.js ---------- */
  const guideName = a => a.region ? tr(H.regions[a.id].da) : T(...a.name);
  function guideBlock([kind, ...x]) {
    const t = p => esc(T(p[0], p[1])), regions = H.guide.filter(a => a.region);
    if (kind === 'h') return `<h3>${t(x)}</h3>`;
    if (kind === 'p') return `<p>${t(x)}</p>`;
    if (kind === 'ul') return `<ul>${x.map(p => `<li>${t(p)}</li>`).join('')}</ul>`;
    if (kind === 'figs') return `<div class="figs">${x[0]().map(([label, d]) => `<figure>${later(() => R.svg(Object.assign({}, d, { palette: display.palette, shade: display.shade })))}<figcaption>${esc(label)}</figcaption></figure>`).join('')}</div>`;
    if (kind === 'terms') return `<dl>${x.slice().sort((a, b) => T(a[0], a[1]).localeCompare(T(b[0], b[1]))).map(w => `<dt>${esc(T(w[0], w[1]))} <span class="muted" lang="${T('en', 'da')}">${esc(T(w[1], w[0]))}</span></dt><dd>${esc(T(w[2], w[3]))}</dd>`).join('')}</dl>`;
    return `<div class="scroll"><table><thead><tr><th>Region</th><th>${T('Farver', 'Colours')}</th><th>${T('Figurer', 'Charges')}</th><th>${T('Slægtens grene', 'Family branches')}</th></tr></thead><tbody>${regions.map(a => `<tr><td><button class="link" data-act="guide" data-id="${a.id}">${esc(guideName(a))}</button></td>${[0, 1, 3].map(i => `<td>${t(a.facts[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function drawGuide() {
    const all = H.guide, i = Math.max(0, all.findIndex(a => a.id === ui.guide)), a = all[i], groups = [['general', T('Heraldik', 'Heraldry')], ['regions', T('Regioner', 'Regions')]], of = g => all.filter(b => b.group === g);
    const F = [T('Farver', 'Colours'), T('Figurer', 'Charges'), T('Inddeling', 'Divisions'), T('Slægtens grene', 'Family branches'), T('Hjelm', 'Helm')], step = (b, label) => b ? `<button data-act="guide" data-id="${b.id}">${label(esc(guideName(b)))}</button>` : '<span></span>';
    const cards = a.show.map(n => H.examples.findIndex(e => e.design.name === n)).filter(k => k >= 0);
    fill('guide', `<h2>${T('Om heraldik', 'About heraldry')}</h2><p>${T('Læs om heraldikken som helhed, og se, hvordan skikkene var forskellige rundt om i Europa.', 'Read about heraldry as a whole and see how customs differed around Europe.')}</p>
      <select class="narrow" data-guide aria-label="${T('Vælg emne', 'Choose topic')}">${groups.map(([g, l]) => `<optgroup label="${l}">${of(g).map(b => `<option value="${b.id}"${b === a ? ' selected' : ''}>${esc(guideName(b))}</option>`).join('')}</optgroup>`).join('')}</select>
      <div class="reader"><div class="toc wide" role="navigation" aria-label="${T('Emner', 'Topics')}">${groups.map(([g, l]) => `<h3>${l}</h3>${of(g).map(b => `<button data-act="guide" data-id="${b.id}"${b === a ? ' aria-current="page"' : ''}>${esc(guideName(b))}</button>`).join('')}`).join('')}</div>
      <article class="text"><h2 tabindex="-1" id="gtitle">${esc(guideName(a))}</h2><p class="lead">${esc(T(...a.lead))}</p>
        ${a.facts ? `<dl class="facts">${a.facts.map((f, k) => `<dt>${F[k]}</dt><dd>${esc(T(...f))}</dd>`).join('')}</dl><button class="primary" data-act="genregion" data-id="${a.id}">${T('Lav våbener fra regionen', 'Create arms from this region')}</button>` : ''}
        ${a.body.map(guideBlock).join('')}
        ${cards.length ? `<h3>${T('Historiske eksempler', 'Historical examples')}</h3><div class="cards">${cards.map(k => card(example(k), `<button class="small primary" data-act="open" data-src="ex" data-i="${k}">${T('Åbn', 'Open')}</button>`, esc(tr(H.examples[k].note)))).join('')}</div>` : ''}
        <h3>${T('Kilder', 'Sources')}</h3><ul class="src">${a.src.map(k => { const s = H.guideSources[k]; return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a></li>`; }).join('')}</ul>
        <div class="bar steps">${step(all[i - 1], n => '← ' + n)}<span class="grow"></span>${step(all[i + 1], n => n + ' →')}</div></article></div>`, null);
  }
  function readGuide(id) { ui.guide = id; show('guide'); $('gtitle').focus({ preventScroll: true }); }
  function drawSources() {
    const link = (u, s) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(s)}</a>`;
    const count = s => H.credits.filter(c => c.page.includes(s)).length, book = link('https://heraldicart.org/', 'Book of Traceable Heraldic Art'), sa = link(H.licenseUrl, 'CC BY-SA 4.0'), wiki = link('https://commons.wikimedia.org/wiki/Category:SVG_coat_of_arms_elements', 'Wikimedia Commons'), clip = link('https://openclipart.org/', 'Openclipart'), free = link('https://freesvg.org/', 'Free SVG');
    $('sources').innerHTML = `<h2>${T('Kilder', 'Sources')}</h2><p>${T(`${count('heraldicart.org')} af figurerne er hentet fra ${book}, som udgives under ${sa}, og ${count('wikimedia.org')} er fra ${wiki}. ${count('openclipart.org')} er fra ${clip}, og ${count('freesvg.org')} er fra ${free}. Nogle figurer er frigivet til public domain; licensen for hver figur står i listen. Figurerne er ændret her: farverne kan skiftes, og stregerne er forenklet. ${H.ownArt.length} geometriske former og stjerner er tegnet til programmet og står ikke i listen, fordi de ikke skal krediteres.`, `${count('heraldicart.org')} of the charges are from the ${book}, published under ${sa}, and ${count('wikimedia.org')} are from ${wiki}. ${count('openclipart.org')} are from ${clip}, and ${count('freesvg.org')} are from ${free}. Some charges have been released into the public domain; the licence of each charge is given in the list. The charges have been modified here: the colours can be changed, and the lines are simplified. ${H.ownArt.length} geometric shapes and stars were drawn for the program and are not in the list because they need no credit.`)}</p>
      <p>${T('Hvis du deler et våben med en CC BY-SA-figur, skal du kreditere kilden og dele billedet under samme licens. Ved CC BY skal du kun kreditere. Teksten til krediteringen står under dit våben i værkstedet og følger med i SVG-filer. Til PNG-filer skal du selv skrive den.', 'If you share arms with a CC BY-SA charge, you must credit the source and share the image under the same licence. With CC BY you only need to give credit. The credit text is shown below your arms in the workshop and is included in SVG files. For PNG files you must add it yourself.')}</p>
      <p>${T('Teksterne under "Om heraldik" er skrevet ud fra kilderne herunder. Tallene kommer fra de samme kilder, og flere af Wikipedia-artiklerne mangler selv henvisninger, så brug dem som et overblik.', 'The texts under "About heraldry" are based on the sources below. Figures come from the same sources, and several of the Wikipedia articles lack references themselves, so treat them as an overview.')}</p>
      <ul class="src">${Object.values(H.guideSources).map(s => `<li>${link(s.url, s.name)}</li>`).join('')}</ul>
      <p>${T(`Programmet er gratis, og koden ligger på ${link('https://github.com/GarboDev/heraldic-workshop', 'GitHub')}. Der kan du også ${link('https://github.com/GarboDev/heraldic-workshop/issues', 'melde fejl og foreslå forbedringer')}.`, `The program is free, and the code is on ${link('https://github.com/GarboDev/heraldic-workshop', 'GitHub')}. You can also ${link('https://github.com/GarboDev/heraldic-workshop/issues', 'report errors and suggest improvements')} there.`)}</p>
      <p><strong>${T('Privatliv:', 'Privacy:')}</strong> ${T(`Dine våben og valg gemmes kun på din egen enhed, i browseren og i den mappe, du eventuelt vælger. De sendes ikke til os. Programmet bruger ikke cookies eller sporing. Hjemmesiden ligger hos GitHub, som registrerer besøgendes IP-adresser af sikkerhedshensyn. Læs ${link('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', 'GitHubs privatlivspolitik')}.`, `Your arms and choices are stored only on your own device, in the browser and in the folder you may choose. They are not sent to us. The program uses no cookies or tracking. The website is hosted by GitHub, which logs visitors' IP addresses for security purposes. Read ${link('https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement', "GitHub's privacy statement")}.`)}</p>
      <div class="scroll"><table><thead><tr><th>${T('Figur', 'Charge')}</th><th>Original</th><th>${T('Tegner', 'Artist')}</th><th>${T('Kilde', 'Source')}</th><th>${T('Licens', 'Licence')}</th></tr></thead><tbody>${H.credits.map(c => `<tr><td>${esc(cap(tr(H.charges[c.id].lab)))}</td><td>${link(c.page, c.name)}</td><td>${esc(H.trCredit(c.artist))}</td><td>${esc(H.trCredit(c.source))}</td><td>${H.licenseLink(c.license) ? link(H.licenseLink(c.license), c.license) : esc(c.license)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  const views = { editor: () => draw(!onRight), generator: drawGen, library: drawLib, examples: drawEx, guide: drawGuide, sources: drawSources };
  function drawDisplay() { $('palette').innerHTML = options(H.palettes, display.palette); ['pole', 'shade'].forEach(k => { $(k).checked = display[k]; }); }
  function drawTheme() { document.querySelectorAll('[data-theme]').forEach(b => b.setAttribute('aria-pressed', b.dataset.theme === H.theme.get())); }
  function show(v) {
    ui.view = v; Object.keys(views).forEach(k => { $(k).hidden = k !== v; });
    document.querySelectorAll('#nav button').forEach(b => b.dataset.view === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    window.scrollTo(0, 0); views[v]();
  }

  /* ---------- Charge picker ---------- */
  function drawPicker() {
    const q = $('psearch').value.trim().toLowerCase(), d = cur(), P = H.periods[d.period];
    const hits = Object.keys(H.charges).filter(k => !q || (tr(H.charges[k].lab) + ' ' + H.charges[k].lab + ' ' + H.charges[k].da[1] + ' ' + H.charges[k].en[0]).toLowerCase().includes(q));
    // The numbers follow the search, so it is clear whether the other category also has something
    $('pstyle').innerHTML = Object.keys(H.chargeStyles).map(s => `<button data-act="pickstyle" data-style="${s}" aria-pressed="${ui.style === s}">${tr(H.chargeStyles[s])} (${hits.filter(k => H.charges[k].style === s).length})</button>`).join('');
    const html = Object.keys(H.chargeCats).map(cat => { const ks = hits.filter(k => H.charges[k].group === cat && H.charges[k].style === ui.style);
      return ks.length ? `<h3>${tr(H.chargeCats[cat])}</h3><div class="tiles">${ks.map(k => `<button data-act="pickcharge" data-id="${k}">${later(() => R.chargeIcon(k, 'or', d.palette))}${cap(tr(H.charges[k].lab))}${H.charges[k].from >= P.end ? `<span class="muted">${T('fra ca.', 'from c.')} ${H.charges[k].from}</span>` : ''}</button>`).join('')}</div>` : ''; }).join('');
    fill('plist', html || `<p class="muted">${T(`Ingen ${H.chargeStyles[ui.style].toLowerCase()} figurer matcher søgningen.`, `No ${tr(H.chargeStyles[ui.style]).toLowerCase()} charges match the search.`)}</p>`, $('picker'));
  }
  // A new charge always gets its own layer on top
  function addCharge(c, x) { const k = c.charges.push(x) - 1; if (R.layers(c)[k] !== k) R.moveLayer(c, k, k); }
  function openPicker(i) { const x = i >= 0 && H.charges[M.at(cur(), part()).charges[i].id]; ui.picker = i; ui.style = x ? x.style : ui.style || 'simpel'; $('psearch').value = ''; $('picker').showModal(); $('picker').scrollTop = 0; drawPicker(); $('psearch').focus(); }
  function newChargeTincture(d, c) { const reg = H.regions[d.region].t, ft = H.rules.fieldT(c); return H.rules.COMMON.slice().sort((a, b) => (reg[b] || 0) - (reg[a] || 0)).find(t => !H.rules.clash(t, ft) && (!ft.some(H.isFree) || ft.every(u => H.contrast(H.hex(t, d.palette), H.hex(u, d.palette)) >= 1.6))) || 'or'; }

  async function exportSheet(designs, name) {
    try { const w = Math.min(4, Math.ceil(Math.sqrt(designs.length))) * 520; S.download(await S.png(S.sheet(designs.map(shown)), w), S.fileName(name, 'png')); toast(T('Arket er eksporteret.', 'The sheet has been exported.')); } catch (e) { toast(e.message); }
  }

  // Text for the coat of arms designer in Crusader Kings III. mods: which mods the emblems may come from, see ck3.js. The message says what the game cannot show in the same way
  async function copyCk3(mods) {
    // Kept short, because the message is shown for less than 3 seconds. A charge that also changes colour is only named once
    const r = H.ck3.write(cur(), mods), off = r.rough.filter(x => !r.colours.some(c => c.startsWith(x + ' ('))).concat(r.colours, r.game);
    const more = (r.missing.length ? ' ' + T('Mangler: ', 'Missing: ') + r.missing.join('; ') + '.' : '') + (off.length ? ' ' + T('Afviger: ', 'Different: ') + off.join('; ') + '.' : '');
    try { await navigator.clipboard.writeText(r.text); toast(T('Kopieret. Brug "Paste from Clipboard" i spillet.', 'Copied. Use "Paste from Clipboard" in the game.') + more); }
    catch (e) { S.download(r.text, S.fileName(cur().name, 'txt'), 'text/plain'); toast(T('Kunne ikke kopiere. Teksten er hentet som fil.', 'Could not copy. The text was downloaded as a file.') + more); }
  }
  async function exportImage(kind, ext) {
    try { const w = +$('pngw').value; S.download(await S[kind](R.svg(cur(), { width: w }), w), S.fileName(cur().name, ext)); } catch (e) { toast(e.message); }
  }

  const acts = {
    undo() { hist.undo(); draw(); }, redo() { hist.redo(); draw(); },
    tab(b) { const t = b.dataset.tab, xs = M.at(cur(), part())[t]; go(t, Array.isArray(xs) && xs.length === 1 ? 0 : null); }, // if there is only one, it is expanded at once
    pickitem(b) { const i = +b.dataset.i; ui.copy[part() + '.' + i] = null; if (ui.sel === i) { ui.sel = null; draw(); } else go(ui.tab, i); },
    new() { ui.sel = null; ui.group = []; ui.copy = {}; ui.dele = {}; ui.stash = {}; commit(M.design({ period: cur().period, region: cur().region, shape: cur().shape })); },
    grid() { ui.grid = !ui.grid; draw(); },
    resetpos() { edit(d => M.keys(d).forEach(k => { const v = M.at(d, k); if (v.field.dx || v.field.dy) v.field.dx = v.field.dy = 0; v.ords.forEach(o => { o.dx = o.dy = 0; }); v.charges.forEach(c => { c.dx = c.dy = 0; c.pos = []; }); })); },
    save() { if (S.add([cur()])) saved(T('Gemt i biblioteket.', 'Saved to the library.')); else toast(T('Browseren kunne ikke gemme. Eksportér til JSON i stedet.', 'The browser could not save. Export to JSON instead.')); drawLeft(); toFolder(); },
    svg() { S.download(R.svg(cur(), { title: cur().name || H.blazon.now(cur()), desc: H.creditText(cur()), width: 1000 }), S.fileName(cur().name, 'svg'), 'image/svg+xml'); },
    png() { return exportImage('png', 'png'); }, jpeg() { return exportImage('jpeg', 'jpg'); }, webp() { return exportImage('webp', 'webp'); }, tga() { return exportImage('tga', 'tga'); },
    // The clipboard gets the promise itself, because some browsers require the call to happen during the click
    async copy() {
      if (!navigator.clipboard || !window.ClipboardItem) return toast(T('Denne browser kan ikke kopiere billeder. Brug PNG i stedet.', 'This browser cannot copy images. Use PNG instead.'));
      try { const w = +$('pngw').value; await navigator.clipboard.write([new ClipboardItem({ 'image/png': S.png(R.svg(cur(), { width: w }), w) })]); toast(T('Billedet er kopieret.', 'The image has been copied.')); }
      catch (e) { toast(T('Billedet kunne ikke kopieres. Brug PNG i stedet.', 'The image could not be copied. Use PNG instead.')); }
    },
    ck3() { return copyCk3($('ck3v').value); },
    // The browser's own print dialog makes the PDF, so the lines stay sharp. The page title becomes the suggested file name
    pdf() {
      const p = $('printout'), title = document.title; p.innerHTML = R.svg(cur(), { title: cur().name || H.blazon.now(cur()) }); p.hidden = false; document.body.classList.add('printing'); document.title = S.fileName(cur().name, 'pdf').slice(0, -4);
      window.addEventListener('afterprint', () => { document.body.classList.remove('printing'); p.hidden = true; p.innerHTML = ''; document.title = title; }, { once: true }); window.print();
    },
    json() { S.download(S.pack([cur()]), S.fileName(cur().name, 'json'), 'application/json'); },
    // While the panel is out of date its designs lack the latest edit, so they must not be used
    fix(b) { if (!waiting) commit(ui.fixes[+b.dataset.i]); }, sugg(b) { if (waiting) return; const d = M.clone(ui.sugg[+b.dataset.i]); d.gen = null; commit(d); },
    addord(b) { ui.sel = M.at(cur(), part()).ords.length; edit((d, c) => c.ords.push(M.ord(b.dataset.id, newChargeTincture(d, c), b.dataset.id === 'escutcheon' && !inShield() && M.spread(d) ? { over: true } : {}))); reveal(); }, delord(b) { ui.stash = {}; ui.sel = null; edit((d, c) => c.ords.splice(+b.dataset.i, 1)); },
    setfree(b) { const on = !!b.dataset.on, i = b.dataset.i; 
      edit((d, c) => { const o = i === 'felt' ? c.field : c.ords[+i]; o.free = on; o.dx = o.dx || 0; o.dy = o.dy || 0; }); },
    setover(b) { edit((d, c) => { const o = c.ords[+b.dataset.i]; if (b.dataset.on) o.over = true; else delete o.over; }); },
    crest(b) { edit(d => { if (!b.checked) { ui.stash.crest = d.crest; d.crest = null; } else d.crest = ui.stash.crest || M.crestFor(d); }); },
    addcharge() { openPicker(-1); }, swapcharge(b) { openPicker(+b.dataset.i); }, dupcharge(b) { const i = +b.dataset.i, n = M.at(cur(), part()).charges.length; if (n >= 6) return; ui.sel = n; edit(d => R.duplicate(d, part(), i)); reveal(); }, delcharge(b) { ui.sel = null; ui.copy = {}; ui.dele = {}; edit(d => R.remove(d, part(), [+b.dataset.i])); }, closepicker() { $('picker').close(); },
    pickpart(b) { ui.dele[part() + '.' + b.dataset.i] = b.dataset.del; keepFocus(drawLeft); },
    pickstyle(b) { ui.style = b.dataset.style; $('picker').scrollTop = 0; drawPicker(); const n = document.querySelector(`#pstyle [data-style="${ui.style}"]`); if (n) n.focus({ preventScroll: true }); },
    pickcharge(b) { const id = b.dataset.id, i = ui.picker; $('picker').close(); ui.tab = 'charges'; ui.sel = i < 0 ? M.at(cur(), part()).charges.length : i;
      edit((d, c) => { if (i < 0) addCharge(c, M.charge(id, newChargeTincture(d, c), { n: M.centralOrd(c) ? 3 : 1 })); else { const o = c.charges[i]; c.charges[i] = M.charge(id, o.t, { n: o.n, place: o.place, arr: o.arr, scale: o.scale, flip: o.flip, rot: o.rot, dx: o.dx, dy: o.dy, pos: o.pos, z: o.z }); } }); reveal(); },
    importsvg() { $('fsvg').click(); }, importjson() { $('fjson').click(); },
    layout(b) {
      const to = b.dataset.id, h0 = M.holder(cur(), part()), from = layoutOf(h0), k = tail(part()); if (to === from && !(to === 'four' && !(h0.third && h0.fourth))) return;
      change(to === 'one' ? 'coat' : from === 'one' ? 'quarter' : to === 'four' ? (h0.fourth ? 'third' : 'fourth') : k === 'third' ? 'quarter' : k === 'fourth' ? 'coat' : k, (h, fill) => {
        if (to === 'one') { const { point } = h; M.single(h); if (point) h.point = point; return; }
        fill('quarter', () => M.coat('argent')); if (to === 'pale') h.join = 'pale'; else if (inShield()) h.join = 'quarter'; else delete h.join;
        if (to === 'two') { delete h.third; delete h.fourth; }
        if (to === 'four') { fill('third', () => from === 'one' ? M.coat('or') : M.clone(h.quarter)); fill('fourth', () => M.clone(h.coat)); } // begins as the field they repeated
      });
    },
    point() { const k = tail(part()), on = !M.holder(cur(), part()).point; change(on ? 'point' : k === 'point' ? 'coat' : k, (h, fill) => { if (on) fill('point', () => M.coat('argent')); else delete h.point; }); },
    ownfield(b) { const k = b.dataset.key; change(k, (h, fill) => fill(k, () => M.clone(k === 'third' ? h.quarter : h.coat))); },
    repeat(b) { const k = b.dataset.key; change(k === 'third' ? 'quarter' : 'coat', h => { delete h[k]; }); },
    fetchfield() { openArms({ key: part() }); }, fetchinner(b) { openArms({ key: part(), i: +b.dataset.i }); }, closearms() { $('arms').close(); },
    pickarms(b) { const { key, i } = ui.arms; let src = source(b.dataset.src); $('arms').close(); if (!src) return; if (i !== undefined) src = R.reshape(src, 'heater'); // the shape of an inescutcheon
      edit(d => { if (i === undefined) { // an inescutcheon over all belongs to the whole shield and stays
          const over = M.overs(d).filter(x => x.key === key).map(x => x.o), c = M.holder(d, key)[tail(key)] = key.includes('/') ? M.plain(src.coat) : M.clone(src.coat); c.ords = c.ords.filter(o => !o.over).slice(0, 4 - over.length).concat(over); R.refit(src, 'coat', d, key); return; }
        const n = M.at(d, key).ords[i].inner = { coat: M.plain(src.coat), quarter: src.quarter ? M.plain(src.quarter) : null, join: src.quarter && src.join !== 'pale' ? 'quarter' : 'pale' }; ['third', 'fourth', 'point'].forEach(k => { if (src[k]) n[k] = M.plain(src[k]); }); }); },
    newinner(b) { const i = +b.dataset.i, key = part(); edit((d, c) => { c.ords[i].inner = { coat: M.coat(c.ords[i].t), quarter: null, join: 'pale' }; }); openInner(i, key); draw(); toParts(); },
    editinner(b) { openInner(+b.dataset.i, part()); draw(); toParts(); },
    delinner(b) { ui.stash = {}; edit((d, c) => { delete c.ords[+b.dataset.i].inner; }); },
    guide(b) { readGuide(b.dataset.id); }, exgroup(b) { goGroup(b.dataset.i); },
    genregion(b) { ui.gen.region = b.dataset.id; ui.gen.locks = {}; show('generator'); runGen(true); },
    gen() { runGen(true); }, regen() { runGen(false); },
    family() { const base = cur(), seed = Math.random().toString(36).slice(2, 8), g = ui.gen; g.fill = false; g.make = () => { const f = H.family(base, 8, seed); g.results = f.map(x => x.design); g.notes = f.map(x => x.how); }; g.make(); drawGen(); },
    saveall() { toast(S.add(ui.gen.results) ? `${ui.gen.results.length} ${T('designs gemt i biblioteket.', 'designs saved to the library.')}` : T('Browseren kunne ikke gemme.', 'The browser could not save.')); toFolder(); },
    saveone(b) { if (S.add([ui.gen.results[+b.dataset.i]])) saved(T('Gemt i biblioteket.', 'Saved to the library.')); else toast(T('Browseren kunne ikke gemme.', 'The browser could not save.')); toFolder(); },
    open(b) { const s = b.dataset.src, d = s === 'gen' ? ui.gen.results[+b.dataset.i] : s === 'ex' ? example(+b.dataset.i) : (S.list().find(x => x.id === b.dataset.id) || {}).design; if (d) { ui.part = 'coat'; ui.sel = null; ui.group = []; ui.copy = {}; ui.dele = {}; ui.stash = {}; hist.set(d); show('editor'); } },
    dellib(b) { const x = S.list().find(q => q.id === b.dataset.id); if (x && confirm(T('Slet', 'Delete') + ` "${x.design.name || T('Uden navn', 'Untitled')}" ` + T('fra biblioteket? Det kan ikke fortrydes.', 'from the library? This cannot be undone.'))) { if (!S.remove(x.id)) toast(T('Browseren kunne ikke gemme ændringen.', 'The browser could not save the change.')); drawLib(); toFolder(); } },
    async folder() { try { folderDone(await H.folder.choose(), true); } catch (e) { if (e.name !== 'AbortError') toast(T('Mappen kunne ikke bruges. Vælg en anden.', 'The folder could not be used. Choose another.')); } },
    folderok() { toFolder(true); },
    libjson() { S.download(S.pack(S.originals()), T('heraldisk-bibliotek.json', 'heraldic-library.json'), 'application/json'); S.copied(S.ids()); drawLib(); const b = document.querySelector('#library [data-act=libjson]'); if (b) b.focus({ preventScroll: true }); },
    sheet(b) { exportSheet(b.dataset.src === 'gen' ? ui.gen.results : S.list().map(x => x.design), b.dataset.src === 'gen' ? T('serie', 'series') : T('bibliotek', 'library')); },
    lang(b) { setLang(b.dataset.lang); }, theme(b) { H.theme.set(b.dataset.theme); drawTheme(); }, // the menu stays open, so several can be tried
    // The choices in the welcome dialog, which is shown the very first time
    start(b) { const to = b.dataset.to, g = ui.gen; $('welcome').close(); if (to === 'examples') return show('examples'); if (to === 'new') return acts.new();
      commit(H.generate.one({ seed: Math.random().toString(36).slice(2, 8), period: g.period, region: g.region, theme: g.theme, complexity: g.complexity, kind: 'shield', locks: {}, base: null })); },
    sheetsvg() { S.download(S.sheet(S.list().map(x => shown(x.design))), T('bibliotek.svg', 'library.svg'), 'image/svg+xml'); }
  };

  /* ---------- Language ---------- */
  // Names written by the user are left alone. If the name is that of an example, it follows the language.
  function setLang(l) {
    if (l === H.lang.get()) return; const names = H.examples.map(e => tr(e.design.name)), i = names.indexOf(cur().name); H.lang.set(l); onRight = '';
    if (i >= 0) { const d = M.clone(cur()); d.name = example(i).name; hist.set(d); }
    if (ui.gen.make) ui.gen.make(); drawDisplay(); show(ui.view);
  }

  /* ---------- Events ---------- */
  function closeExport() { const m = $('export'); if (m.contains(document.activeElement)) m.querySelector('summary').focus(); m.open = false; }
  document.addEventListener('click', e => {
    if (sorted) return; // the click that ends a drag in the list of ordinaries or charges
    ['uicolour', 'controls'].forEach(id => { if (!e.target.closest('#' + id)) $(id).open = false; });
    if ($('export').open && (!e.target.closest('#export') || e.target.closest('#export button'))) closeExport();
    if (e.target.closest('#preview')) return clickPreview(e.target, e);
    const g = e.target.closest('[data-field]'); if (g) return choosePart((g.closest('#closeup') ? before(part()) : '') + g.dataset.field); // the large inescutcheon
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
    if (s.view) show(s.view); else if (s.part) choosePart(s.part);
    else if (s.pick) edit(d => setPath(d, s.pick, s.val)); else if (s.act && acts[s.act]) acts[s.act](b);
  });
  const number = t => { const v = Math.max(+t.min, Math.min(+t.max, +t.value)); return +t.step === 1 ? Math.round(v) : v; };
  const valueOf = t => t.type === 'checkbox' ? t.checked : 'num' in t.dataset ? number(t) : t.value;
  const isSlider = t => t.parentElement && t.parentElement.classList.contains('rng');
  function applySlider(d, t) {
    const s = t.dataset; if (s.set) return setPath(d, s.set, number(t));
    const i = +s.i; R.moveTo(d, part(), i, copyOf(i, R.spots(d, part(), i).length), +s.pos, number(t));
  }
  document.addEventListener('input', e => {
    const t = e.target; if (waiting) drawRightSoon(); // still editing
    if (isSlider(t) && t.value !== '') { const d = M.clone(cur()); applySlider(d, t); drawPreview(d); t.parentElement.querySelectorAll('input').forEach(x => { if (x !== t) x.value = number(t); }); }
    if (t.dataset.color) { const d = M.clone(cur()); setPath(d, t.dataset.color, t.value.toLowerCase()); drawPreview(d); } // shown while choosing; saved when the picker is closed
    if (t.id === 'psearch') drawPicker(); if (t.id === 'asearch') drawArms(); if (t.dataset.gen === 'seed') ui.gen.seed = t.value;
  });
  document.addEventListener('change', async e => {
    const t = e.target, s = t.dataset;
    if (isSlider(t)) { if (t.value === '') draw(); else { edit(d => applySlider(d, t)); } }
    else if (s.color) edit(d => setPath(d, s.color, t.value.toLowerCase()));
    else if (s.copy) { ui.copy[part() + '.' + s.copy] = t.value === '' ? null : +t.value; keepFocus(drawLeft); }
    else if (s.display) { display = S.display(Object.assign({}, display, { [s.display]: valueOf(t) }), display); S.saveDisplay(display); views[ui.view](); }
    else if (s.set) edit(d => setPath(d, s.set, valueOf(t)));
    else if (s.act === 'crest') acts.crest(t);
    else if ('guide' in s) readGuide(t.value); else if ('exgroup' in s) goGroup(t.value);
    else if (s.gen) ui.gen[s.gen] = t.value; else if (s.lock) ui.gen.locks[s.lock] = t.checked;
    else if (t.id === 'theme') { ui.theme = t.value; keepFocus(drawRight); }
    else if (t.id === 'name') { const d = M.clone(cur()); d.name = t.value.trim(); hist.set(d); draw(); }
    else if (t.id === 'fjson' && t.files[0]) { try { const xs = S.unpack(await S.readFile(t.files[0])), had = new Set(S.ids()), done = S.add(xs); if (done) S.copied(S.ids().filter(id => !had.has(id))); toast(done ? `${xs.length} ${xs.length === 1 ? 'design' : 'designs'} ${T('importeret.', 'imported.')}${xs.skipped ? ` ${xs.skipped} ${T('kunne ikke læses.', 'could not be read.')}` : ''}` : T('Browseren kunne ikke gemme de importerede designs. Behold filen.', 'The browser could not save the imported designs. Keep the file.')); drawLib(); toFolder(); } catch (x) { toast(x.message); } t.value = ''; }
    else if (t.id === 'fsvg' && t.files[0]) {
      const f = t.files[0]; if (f.size > 400000) toast(T('SVG-filen er for stor. Grænsen er 400 KB.', 'The SVG file is too large. The limit is 400 KB.'));
      else { const svg = H.sanitizeSvg(await S.readFile(f)); if (!svg) toast(T('Filen indeholder ingen former, som kan bruges.', 'The file contains no usable shapes.')); else { ui.tab = 'charges'; ui.sel = M.at(cur(), part()).charges.length; edit((d, c) => addCharge(c, M.charge('custom', newChargeTincture(d, c), { svg, label: f.name.replace(/\.svg$/i, '').slice(0, 60), keep: false }))); reveal(); } }
      t.value = '';
    }
  });
  /* ---------- Select and move on the shield ---------- */
  // The address is e.g. "coat.charges.0.2" (third copy of the first charge) or "quarter.ords.1". The division is "coat.field.0".
  // Show the element on the left, and let the sliders apply to the copy selected in the picture. Returns whether the element changed
  function choose(el) {
    const [key, kind, i, n] = el.split('.'), was = [ui.part, ui.tab, ui.sel].join(); ui.group = []; ui.part = key; ui.tab = kind; ui.sel = kind === 'field' ? null : +i;
    if (kind === 'charges') ui.copy[key + '.' + i] = n === undefined ? null : +n; return was !== [ui.part, ui.tab, ui.sel].join();
  }
  // Several at a time: ui.group holds the addresses of charges and movable ordinaries in the arms being edited. It is empty when only one thing is selected,
  // and then ui.sel and ui.copy apply. groupKey: the group is dropped when anything it refers to has been added, removed or replaced.
  const kindOf = el => el.split('.')[1], keyOf = el => el.split('.')[0], adding = e => e.shiftKey || e.ctrlKey || e.metaKey;
  function groupKey() { const c = M.at(cur(), part()); return JSON.stringify([part(), cur().shape, c.charges.map(x => [x.id, x.n, x.arr, x.place]), c.ords.map(o => [o.id, !!o.free])]); }
  const movables = key => [...new Set([...pv.querySelectorAll('.movable')].map(g => g.dataset.el))].filter(el => keyOf(el) === key && kindOf(el) !== 'field');
  // Everything that is framed on the shield and moves together
  function chosen() {
    if (ui.group.length) return ui.group; if (!isList() || ui.sel === null) return [];
    const x = M.at(cur(), part())[ui.tab][ui.sel], a = `${part()}.${ui.tab}.${ui.sel}`, one = ui.tab === 'charges' && x ? copyOf(ui.sel, x.n) : null;
    return movables(part()).filter(el => one === null ? el === a || el.startsWith(a + '.') : el === `${a}.${one}`);
  }
  function pickAll(key, els) {
    const same = els.length && kindOf(els[0]) === 'charges' && els[0].split('.').slice(0, 3).join('.');
    if (els.length === 1) return choose(els[0]);
    if (same && els.every(el => el.startsWith(same + '.')) && movables(key).filter(el => el.startsWith(same + '.')).length === els.length) return choose(same); // all copies of one charge: its settings can be shown
    ui.sel = null; ui.group = els; if (!els.length) return;
    ui.part = key; ui.tab = els.every(el => kindOf(el) === 'ords') ? 'ords' : 'charges'; ui.groupOf = groupKey();
  }
  // Redraw after a new selection. The focus follows, so the arrow keys work at once
  function showPicked() {
    draw(); reveal(); const els = chosen(), a = document.activeElement; if (!els.length || a && els.includes(a.dataset.el)) return;
    const g = pv.querySelector(`[data-el="${els[0]}"]`); if (g) g.focus({ preventScroll: true });
  }
  function toggle(el) { const key = keyOf(el), had = key === part() ? chosen() : []; pickAll(key, had.includes(el) ? had.filter(x => x !== el) : had.concat(el)); showPicked(); }
  // What moves when el is moved: the whole selection if el is part of it, otherwise only el, which is then selected
  function grab(el) { if (!chosen().includes(el)) choose(el); const els = chosen(); return els.includes(el) ? els : [el]; }
  function removeGroup() {
    const nos = kind => [...new Set(ui.group.filter(el => kindOf(el) === kind).map(el => +el.split('.')[2]))].sort((a, b) => b - a), cs = nos('charges'), os = nos('ords');
    ui.group = []; ui.copy = {}; ui.dele = {}; if (os.length) ui.stash = {}; edit((d, c) => { os.forEach(i => c.ords.splice(i, 1)); R.remove(d, part(), cs); });
  }
  // The Delete key does the same as the Remove button, wherever the focus is, except where Delete edits text.
  // A charge or ordinary on the shield that has the focus is selected first
  const typing = t => t.isContentEditable || t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' && !/^(range|checkbox|radio)$/.test(t.type);
  function deleteKey(e) {
    if (e.repeat || drag && drag.on || ui.view !== 'editor' || typing(e.target) || document.querySelector('dialog[open]')) return;
    const g = pv.contains(e.target) && e.target.closest('.movable'); if (g && kindOf(g.dataset.el) !== 'field') grab(g.dataset.el);
    if (!ui.group.length && (!isList() || ui.sel === null)) return;
    e.preventDefault(); drag = null; if (g) document.activeElement.blur(); // otherwise the focus lands on the next charge, and another Delete would remove that too
    if (ui.group.length) removeGroup(); else acts[ui.tab === 'ords' ? 'delord' : 'delcharge']({ dataset: { i: ui.sel } });
  }
  // The innermost thing under the mouse counts: a charge, an ordinary or a field. e: the click or key press
  function clickPreview(t, e) {
    if (dragged) { dragged = false; return; }
    const g = t.closest('[data-el], [data-sel], [data-field]'), s = g && g.dataset;
    if (adding(e)) { if (g && s.el && kindOf(s.el) !== 'field') toggle(s.el); return; }
    if (e.detail > 1 && g && s.el && kindOf(s.el) === 'charges') { choose(s.el.split('.').slice(0, 3).join('.')); return showPicked(); } // double-click: all copies
    if (t.closest('[data-crest]')) { ui.open.hjelm = true; return go('shield', null); }
    if (g && !s.field) { const moved = choose(s.el || s.sel); draw(); if (moved) reveal(); }
    else if (g && s.field !== part()) choosePart(s.field);
    else if (t.closest('svg') && t.nodeName !== 'svg') go('field', null); // the field itself
    else if (ui.sel !== null || ui.group.length) { ui.sel = null; ui.group = []; draw(); }
  }
  const element = (coat, kind, i) => kind === 'field' ? coat.field : coat[kind][+i];
  const nudge = (els, dx, dy) => edit(d => R.shift(d, els, dx, dy));

  let drag = null, dragged = false; // dragged: the next click belongs to a drag and must not select anything
  const pv = $('preview');
  function snapDrag(free) {
    const s = drag.grid.dataset, q = +s.q, w = +drag.g.dataset.fw, h = +drag.g.dataset.fh, L = w + h, cx = +s.x, cy = +s.y, p = [drag.p0[0] + drag.dx, drag.p0[1] + drag.dy]; let d = '';
    if (!free) {
      const r = R.snap(p, q, Math.min(9 / drag.k, q * 0.3), drag.pts), on = (v, i) => Math.abs(v / q - Math.round(v / q)) < 1e-6 || drag.pts.some(o => Math.abs(o[i] - v) < 1e-6), x = cx + r[0], y = cy + r[1];
      if (on(r[0], 0)) d += `M${x} 0V${h}`; if (on(r[1], 1)) d += `M0 ${y}H${w}`;
      if (Math.abs(r[0] - r[1]) < 1e-6) d += `M${cx - L} ${cy - L}L${cx + L} ${cy + L}`; if (Math.abs(r[0] + r[1]) < 1e-6) d += `M${cx - L} ${cy + L}L${cx + L} ${cy - L}`;
      drag.dx = r[0] - drag.p0[0]; drag.dy = r[1] - drag.p0[1];
    }
    drag.grid.querySelector('.snap').innerHTML = d ? `<path vector-effect="non-scaling-stroke" d="${d}"/>` : '';
  }
  pv.addEventListener('pointerdown', e => {
    // Ctrl moves freely, so when something is dragged only Shift adds it to the selection. Ctrl-click and a box drawn with Ctrl still add
    dragged = false; if (e.button !== 0 || drag) return; const more = e.shiftKey, m = e.target.closest('.movable'), g = m && !(more && kindOf(m.dataset.el) === 'field') ? m : null, add = g ? more : adding(e);
    if (e.pointerType === 'touch' && !(g && g.classList.contains('picked'))) return; // on touch screens a tap selects first, so the page can still be scrolled
    drag = { g, add, id: e.pointerId, x: e.clientX, y: e.clientY, k: g ? g.parentNode.getScreenCTM().a : 1, dx: 0, dy: 0, on: false, from: e.target };
  });
  // Dragging from an empty place draws a box. The charges with their centre inside it are selected, in the field where the drag began
  function startBox() {
    const f = drag.from.closest('[data-field]'), key = f && movables(f.dataset.field).length ? f.dataset.field : part();
    drag.on = true; drag.key = key; drag.keep = drag.add && key === part() ? chosen() : []; drag.now = null;
    drag.box = document.createElement('div'); drag.box.className = 'pickarea'; document.body.appendChild(drag.box); pv.setPointerCapture(drag.id);
  }
  function moveBox(e) {
    const l = Math.min(drag.x, e.clientX), t = Math.min(drag.y, e.clientY), r = Math.max(drag.x, e.clientX), b = Math.max(drag.y, e.clientY); Object.assign(drag.box.style, { left: l + 'px', top: t + 'px', width: r - l + 'px', height: b - t + 'px' });
    const hit = [...pv.querySelectorAll('.movable')].filter(g => { const q = g.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; return keyOf(g.dataset.el) === drag.key && kindOf(g.dataset.el) === 'charges' && x >= l && x <= r && y >= t && y <= b; }).map(g => g.dataset.el);
    const els = [...new Set(drag.keep.concat(hit))]; if (els.join() !== drag.now) { drag.now = els.join(); pickAll(drag.key, els); mark(); }
  }
  function cancelDrag() { if (!drag) return; if (drag.box) drag.box.remove(); dragged = drag.on; drag = null; draw(); }
  function startDrag() {
    const g = drag.g, el = g.dataset.el, [key, kind, i, n] = el.split('.'), was = [ui.part, ui.tab, ui.sel].join(), had = chosen();
    if (drag.add && key === part() && !had.includes(el)) pickAll(key, had.concat(el));
    const els = drag.els = grab(el); drag.gs = [...g.parentNode.children].filter(q => q === g || q.classList.contains('movable') && els.includes(q.dataset.el));
    drag.on = true; keepFocus(drawLeft); mark(); if (was !== [ui.part, ui.tab, ui.sel].join()) reveal();
    const own = M.at(cur(), key), x = element(own, kind, i); drag.p0 = [(x.dx || 0) + (kind === 'ords' ? R.homeX(cur(), key, x) : 0), x.dy || 0];
    const at = kind === 'charges' && R.position(cur(), key, +i, +n); if (at) drag.p0 = at.slice(0, 2);
    if (at && ui.sel !== null) { drag.i = i; drag.at = R.position(cur(), key, +i, els.length > 1 ? null : +n).slice(0, 2); } // what the sliders on the left show
    const gr = ui.grid && [...g.parentNode.children].find(q => q.classList.contains('grid'));
    if (gr) { // everything is calculated in the field's own units from the centre
      const px = p => [p[0] / 200 * g.dataset.fw, p[1] / 200 * g.dataset.fh]; drag.p0 = px(drag.p0); drag.grid = gr; drag.pts = [];
      if (at) { const off = x.pos[+n] || [0, 0]; drag.pts.push(px([at[0] - off[0] - x.dx, at[1] - off[1] - x.dy])); own.charges.forEach((_, j) => R.spots(cur(), key, j).forEach((s, m) => { if (!els.includes(`${key}.charges.${j}.${m}`)) drag.pts.push(px(s)); })); } // what moves along is nothing to snap to
    }
    pv.setPointerCapture(drag.id); drag.gs.forEach(q => q.classList.add('drag')); g.focus({ preventScroll: true });
  }
  pv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; if (!drag.on) { if (!(e.buttons & 1)) { drag = null; return; } if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return; if (drag.g) startDrag(); else startBox(); } if (drag.box) return moveBox(e);
    drag.dx = (e.clientX - drag.x) / drag.k; drag.dy = (e.clientY - drag.y) / drag.k; if (drag.grid) snapDrag(e.ctrlKey || e.metaKey); drag.gs.forEach(q => q.setAttribute('transform', `translate(${drag.dx} ${drag.dy})`));
    if (drag.at) { const s = drag.g.dataset, v = [drag.at[0] + drag.dx / s.fw * 200, drag.at[1] + drag.dy / s.fh * 200]; document.querySelectorAll(`#left [data-pos][data-i="${drag.i}"]`).forEach(x => { x.value = Math.round(v[+x.dataset.pos]); }); } });
  pv.addEventListener('pointerup', e => { if (!drag || e.pointerId !== drag.id) return; const q = drag; drag = null; if (!q.on) return; dragged = true; if (q.box) { q.box.remove(); return showPicked(); } const s = q.g.dataset; q.gs.forEach(x => x.classList.remove('drag')); if (q.grid) q.grid.querySelector('.snap').innerHTML = ''; if (q.dx || q.dy) nudge(q.els, q.dx / s.fw * 200, q.dy / s.fh * 200); else draw(); });
  pv.addEventListener('pointercancel', cancelDrag);
  pv.addEventListener('keydown', e => {
    const g = e.target.closest('.movable'), v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!g) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return clickPreview(g, e); }
    if (!v) return;
    e.preventDefault(); const k = e.shiftKey ? 10 : 1; nudge(grab(g.dataset.el), v[0] * k, v[1] * k);
  });

  /* ---------- Drag the ordinaries or charges in the list to change their layers ---------- */
  // While dragging, all items are folded so they are equally tall, and the others make room for the one being moved
  let sort = null, sorted = false; const left = $('left');
  function startSort() {
    const s = sort, box = s.list.getBoundingClientRect(); s.on = true; s.grab = Math.min(s.y - s.item.getBoundingClientRect().top, s.item.firstElementChild.offsetHeight); s.scroll = left.scrollTop;
    s.list.classList.add('sorting'); s.item.classList.add('lifted'); s.items = [...s.list.children]; s.from = s.to = s.items.indexOf(s.item);
    const top = s.list.getBoundingClientRect().top; s.tops = s.items.map(x => x.getBoundingClientRect().top - top); s.step = s.tops[1] - s.tops[0];
    s.list.style.minHeight = box.height + 'px'; // otherwise the panel would scroll when an open item is folded
    s.list.setPointerCapture(s.id);
  }
  function moveSort(y) {
    const s = sort, last = s.items.length - 1, at = Math.max(s.tops[0], Math.min(s.tops[last], y - s.grab - s.list.getBoundingClientRect().top)); s.to = Math.round((at - s.tops[0]) / s.step);
    s.items.forEach((x, k) => { const by = k === s.from ? at - s.tops[k] : k > s.from && k <= s.to ? -s.step : k < s.from && k >= s.to ? s.step : 0; x.style.transform = by ? `translateY(${by}px)` : ''; });
  }
  function endSort(keep) {
    const s = sort; sort = null; if (!s || !s.on) return; sorted = true; setTimeout(() => { sorted = false; });
    if (keep && s.to !== s.from && s.list.isConnected) edit((d, c) => R.moveLayer(c, s.i, s.from - s.to, ui.tab)); else draw(); // the list runs from top to bottom, the layers from bottom to top
    left.scrollTop = s.scroll; const b = $('valg-' + s.i); if (b) { b.focus({ preventScroll: true }); if (keep) b.scrollIntoView({ block: 'nearest' }); }
  }
  left.addEventListener('pointerdown', e => {
    const b = e.target.closest('.sorts .ihead'); if (!b || e.button !== 0 || sort) return;
    if (e.pointerType === 'touch' && !e.target.closest('.grip')) return; // the rest of the bar still scrolls the page
    sort = { id: e.pointerId, y: e.clientY, i: +b.dataset.i, item: b.parentElement, list: b.closest('.sorts'), on: false };
  });
  document.addEventListener('pointermove', e => {
    if (!sort || e.pointerId !== sort.id) return; if (!(e.buttons & 1) || !sort.list.isConnected) return endSort(false);
    if (!sort.on) { if (Math.abs(e.clientY - sort.y) < 5) return; startSort(); } moveSort(e.clientY);
  });
  document.addEventListener('pointerup', e => { if (sort && e.pointerId === sort.id) endSort(true); });
  document.addEventListener('pointercancel', e => { if (sort && e.pointerId === sort.id) endSort(false); });

  document.addEventListener('toggle', e => { const s = e.target.dataset && e.target.dataset.sec; if (s) ui.open[s] = e.target.open; }, true);
  document.addEventListener('keydown', e => {
    if (sort && sort.on) { e.preventDefault(); if (e.key === 'Escape') endSort(false); return; } // nothing else may change the list meanwhile
    const menu = e.key === 'Escape' && ['uicolour', 'controls'].map($).find(m => m.open); if (menu) { menu.open = false; return menu.querySelector('summary').focus(); }
    if (e.key === 'Escape' && $('export').open) return closeExport();
    if (e.key === 'Escape' && drag && drag.on) return cancelDrag();
    if (e.key === 'Escape' && ui.view === 'editor' && (ui.sel !== null || ui.group.length) && !document.querySelector('dialog[open]')) { ui.sel = null; ui.group = []; draw(); return; }
    if (e.key === 'Delete' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) return deleteKey(e);
    if (!(e.ctrlKey || e.metaKey) || ui.view !== 'editor' || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
    const k = e.key.toLowerCase(); if (k === 'z') { e.preventDefault(); e.shiftKey ? acts.redo() : acts.undo(); } else if (k === 'y') { e.preventDefault(); acts.redo(); }
    else if (k === 'a' && (e.target === document.body || pv.contains(e.target)) && !document.querySelector('dialog[open]')) { e.preventDefault(); pickAll(part(), movables(part()).filter(el => kindOf(el) === 'charges')); showPicked(); }
  });
  const first = S.isNew(); // must be read before the first redraw saves a draft
  drawDisplay(); drawTheme(); show('editor'); if (first) $('welcome').showModal();
  H.folder.init().then(r => { if (r) folderDone(r); else if (ui.view === 'library') drawLib(); }).catch(() => {});
})();
