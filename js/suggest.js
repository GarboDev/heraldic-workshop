// Suggestions for the current design: colours, symbols and ordinaries, ranked using the rules.
window.H = window.H || {};

H.suggest = function (design, opts) {
  opts = opts || {};
  const M = H.model, R = H.rules, T = H.T, tr = H.tr, key = opts.part && M.at(design, opts.part) ? opts.part : 'coat', theme = opts.theme || 'any';
  const base = R.score(design), reg = H.regions[design.region], cur = M.at(design, key);
  const own = JSON.stringify(design);
  const variant = fn => { const n = M.clone(design); fn(M.at(n, key), n); return n; };
  // Each design is scored once, before sorting: there are hundreds, and the rules are far too slow to run for every comparison
  const keep = (list, n) => list.filter(x => JSON.stringify(x.design) !== own).map(x => ({ x, s: R.score(x.design) })).filter(q => q.s <= base)
    .sort((a, b) => (a.s - b.s) || b.x.w - a.x.w).slice(0, n).map(q => q.x);
  const note = def => ({ hist: tr(def.hist || '') });

  // Colours: one metal and one colour, both ways round
  const on = H.render.hosts(design, key), role = H.render.roles(design, key), colours = [], metals = ['or', 'argent'], cols = ['gules', 'azure', 'sable', 'vert'];
  metals.forEach(m => cols.forEach(c => [[c, m], [m, c]].forEach(([f, g]) => {
    const w = reg.t[m] * reg.t[c] * (f === c ? 1.15 : 1);
    colours.push({ w, title: `${H.tn(g)} ${T('på', 'on')} ${H.tn(f)}`, ...note(H.tinctures[c]),
      design: variant(x => {
        const main = M.centralOrd(x), two = H.divisions[x.field.div].two;
        x.field.t = [f, g]; if (two && (x.charges.length || main)) x.field.t = [f, metals.includes(f) ? metals.find(q => q !== f) : cols.find(q => q !== f)];
        if (H.divisions[x.field.div].three) x.field.t = [f, g, metals.includes(f) ? metals.find(q => q !== f) : cols.find(q => q !== f)];
        x.ords.forEach(o => { o.t = g; if (o.t2) o.t2 = o.id === 'bordure' ? f : metals.includes(f) ? metals.find(q => q !== f) : cols.find(q => q !== f); if (o.cot) o.cot.t = g; });
        const base = q => q.place === 'ord' && main || q.place === 'chief' && x.ords.some(o => o.id === 'chief') || M.bordureOf(q, x) ? f : g, tone = i => on[i] < 0 ? base(x.charges[i]) : tone(on[i]) === f ? g : f; // a stacked charge must stand out from the one beneath
        x.charges.forEach((q, i) => { if (role[i]) return; q.t = tone(i); q.accent = 'auto'; q.parts = {}; });
      }) });
  })));

  // Symbols: replaces the first charge, or adds one
  const symbols = Object.keys(H.charges).filter(id => {
    const D = H.charges[id]; return !D.twin && !cur.charges.some(c => c.id !== 'custom' && H.charges[c.id].en[0] === D.en[0]) && R.fits(D, design.period) && (theme === 'any' || D.th.includes(theme)) && !cur.charges.some(c => c.id === id);
  }).map(id => {
    const D = H.charges[id], first = cur.charges.find(c => c.place !== 'mark');
    const design2 = variant(x => {
      const i = first ? cur.charges.indexOf(first) : -1;
      if (i >= 0) Object.assign(x.charges[i], { id, accent: 'auto', parts: {} }), delete x.charges[i].svg, delete x.charges[i].label, delete x.charges[i].keep;
      else { const main = M.centralOrd(x); x.charges.push(M.charge(id, 'or', { n: main ? 3 : 1 })); const q = x.charges[x.charges.length - 1];
        q.t = R.COMMON.slice().sort((a, b) => (reg.t[b] || 0) - (reg.t[a] || 0)).find(t => !R.clash(t, R.fieldT(x))) || 'or'; }
    });
    return { w: D.weight * (D.reg[design.region] || 1), title: tr(D.lab), ...note(D), design: design2 };
  });

  // Ordinaries: replaces the central one, or adds one
  const ords = Object.keys(H.ordinaries).filter(id => R.fits(H.ordinaries[id], design.period) && !cur.ords.some(o => o.id === id) && id !== 'label' && (!H.ordinaries[id].regions || H.ordinaries[id].regions.includes(design.region))).map(id => {
    const O = H.ordinaries[id];
    return { w: H.usage('ords', id, design.region), title: H.noun(O, 1), hist: O.central ? T('Går gennem skjoldets midte og er let at kende på afstand.', 'Runs through the middle of the shield and is easy to recognise from a distance.') : T('Ligger ved kanten og ændrer kun lidt på resten af våbnet.', 'Lies along the edge and changes little in the rest of the arms.'),
      design: variant(x => {
        const i = O.central ? x.ords.findIndex(o => H.ordinaries[o.id].central) : -1, two = x.charges.find(c => c.place === 'field');
        const t = i >= 0 ? x.ords[i].t : (two && two.t) || R.COMMON.slice().sort((a, b) => (reg.t[b] || 0) - (reg.t[a] || 0)).find(q => !R.clash(q, R.fieldT(x))) || 'argent';
        if (i >= 0) x.ords[i] = M.ord(id, t); else x.ords.push(M.ord(id, t));
        if (O.central) x.charges.forEach(c => { if (c.place === 'field' && c.n === 1) c.n = Math.min(4, 3); });
      }) };
  });

  return [
    { id: 'farver', title: tr('Farver'), items: keep(colours, 6) },
    { id: 'symboler', title: T('Symboler', 'Symbols'), items: keep(symbols, 8) },
    { id: 'heroldsbilleder', title: tr('Heroldsbilleder'), items: keep(ords, 4) }
  ];
};
