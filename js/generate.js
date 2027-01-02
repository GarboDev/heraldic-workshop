// Random but repeatable generator. The same seed and settings give the same design.
window.H = window.H || {};

H.generate = (function () {
  const M = H.model, kind = t => H.tin(t).tone || H.tin(t).kind; // free colours count as metal or colour depending on lightness
  function rngFrom(text) { // xmur3 + mulberry32
    let h = 1779033703 ^ text.length;
    for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); let a = (h ^= h >>> 16) >>> 0;
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function pick(rnd, keys, weight) {
    const w = keys.map(k => Math.max(0, weight ? weight(k) : 1)), sum = w.reduce((a, b) => a + b, 0);
    let r = rnd() * sum; for (let i = 0; i < keys.length; i++) { r -= w[i]; if (r < 0) return keys[i]; } return keys[keys.length - 1];
  }

  // o: {seed, period, region, theme, complexity 1-3, kind, locks: {shape, field, colours, ords, charges}, base}
  function one(o) {
    const rnd = rngFrom([o.seed, o.period, o.region, o.theme, o.complexity, o.kind].join('|')), d = best(rnd, o);
    if (o.base && o.locks && o.locks.field) keepLayout(rnd, o, d);
    // With locked parts the result also depends on the base design and cannot be recreated from the seed alone.
    if (o.base && Object.values(o.locks || {}).some(Boolean)) return d;
    d.gen = { seed: o.seed, period: o.period, region: o.region, theme: o.theme, complexity: o.complexity, kind: o.kind };
    return d;
  }
  // The attempt with the fewest breaches. extra: further penalty points for a design
  function best(rnd, o, extra) {
    let top = null;
    for (let i = 0; i < 80; i++) {
      const d = attempt(rnd, o), s = H.rules.check(d, { quick: true }).reduce((n, r) => n + (r.sev === 3 ? 100 : r.sev === 2 ? 10 : 0), extra ? extra(d) : 0);
      if (!top || s < top.s) top = { s, d };
      if (s === 0) break;
    }
    return top.d;
  }
  // A locked division also keeps the division into several arms: every field of the base design gets new arms, with its own division and other locked parts.
  // Each field is chosen on its own, so a breach in one does not discard the others.
  function keepLayout(rnd, o, d) {
    const L = o.locks, base = o.base, keys = M.fields(base), done = [d.coat]; if (keys.length < 2) return;
    if (base.quarter && base.join) d.join = base.join;
    ['quarter', 'third', 'fourth', 'point'].filter(k => keys.includes(k)).forEach(k => {
      const from = M.design({ shape: d.shape, palette: base.palette, coat: base[k] }), repeats = x => L.colours ? 0 : done.some(c => c.field.t[0] === x.coat.field.t[0]) ? 1 : 0; // preferably not the same field colour twice
      d[k] = best(rnd, Object.assign({}, o, { complexity: 1, locks: Object.assign({}, L, { shape: true }), base: from }), repeats).coat; done.push(d[k]);
    });
    if (L.charges) { keys.forEach(k => { if (base[k].tight) d[k].tight = true; }); keys.forEach(k => H.render.refit(base, k, d, k)); } // tight: see keepTight in model.js
  }

  const beast = id => ['dyr', 'fabel'].includes(H.charges[id].cat);
  function attempt(rnd, o) {
    const P = H.periods[o.period], reg = H.regions[o.region], L = o.locks || {}, base = o.base, lvl = o.complexity, chance = p => rnd() < p;
    const fit = table => Object.keys(table).filter(k => H.rules.fits(table[k], o.period) && (!table[k].regions || table[k].regions.includes(o.region)));
    const metal = () => pick(rnd, ['or', 'argent'], t => reg.t[t]), colours = ['gules', 'azure', 'sable', 'vert', 'purpure'].filter(t => !P.pre || t !== 'purpure'), colour = not => pick(rnd, colours.filter(t => t !== not), t => reg.t[t] || 0);
    const d = M.design({ period: o.period, region: o.region, palette: base ? base.palette : 'klar', pole: base ? base.pole : true, shade: base ? base.shade : false });
    d.shape = L.shape && base ? base.shape : pick(rnd, fit(H.shapes).filter(k => k !== 'badge' && (o.kind === 'any' || H.shapes[k].cat === o.kind)), k => H.shapes[k].regions ? 1.6 : 1);

    let m = metal(), c = colour(), used = [];
    if (L.colours && base) { // reuse the first two contrasting tinctures
      used = [...H.rules.fieldT(base.coat), ...base.coat.ords.map(x => x.t), ...base.coat.charges.map(x => x.t)];
      m = used.find(t => kind(t) === 'metal') || m; c = used.find(t => kind(t) === 'colour') || c;
    }
    let onMetal = chance(reg.metal === undefined ? 0.42 : reg.metal), F = onMetal ? m : c, G = onMetal ? c : m; // F = field, G = whatever lies on it
    if (L.colours && base) { onMetal = kind(base.coat.field.t[0]) === 'metal'; F = onMetal ? m : c; G = onMetal ? c : m; }
    const third = () => onMetal ? colour(G) : (G === 'or' ? 'argent' : 'or');
    const coat = d.coat = M.coat(F, G);

    const other = () => onMetal ? (F === 'or' ? 'argent' : 'or') : colour(F); // the second tincture of an ordinary in two
    const plan = pick(rnd, ['charge', 'ord', 'both', 'div'], k => ({ charge: 5, ord: lvl === 1 ? 2.5 : 1.5, both: lvl === 1 ? 0 : 3 * lvl, div: P.pre ? 0.4 : 1.6 })[k] * (reg.plan && reg.plan[k] !== undefined ? reg.plan[k] : 1));
    const usual = kind => k => H.usage(kind, k, o.region), furs = Object.keys(reg.furs || {}).filter(t => t !== 'chance' && H.rules.fits(H.tinctures[t], o.period));

    // Field
    if (L.field && base) {
      const D = H.divisions[base.coat.field.div]; coat.field = M.clone(base.coat.field);
      if (!L.colours) { // two colours or a colour and a metal, and in three parts sometimes the first tincture again
        coat.field.t = [F, G]; if (D.three) coat.field.t.push(coat.field.div !== 'tierpall' && chance(0.5) ? F : third());
        else if (!onMetal && plan !== 'div' && /^(per|quarterly)/.test(coat.field.div) && chance(0.5)) coat.field.t[1] = colour(F);
      }
      // What lies on a divided field needs a tincture that is not in the field, otherwise part of it disappears
      const ft = H.rules.fieldT(coat), left = ts => ts.filter(t => !ft.includes(t));
      if (ft.length > 1 && ft.includes(G)) {
        const own = left(used).find(t => !H.rules.clash(t, ft)), ts = left(onMetal ? colours : ['or', 'argent']);
        G = own || pick(rnd, ts.length ? ts : left(colours), t => reg.t[t] || 0);
      }
    }
    else if (plan === 'div' || chance(0.07 * (lvl - 1) * (reg.plan && reg.plan.div !== undefined ? reg.plan.div : 1))) {
      const id = pick(rnd, fit(H.divisions).filter(k => k !== 'plain' && (plan === 'div' || !H.divisions[k].three && k !== 'fretty')), usual('divs')), D = H.divisions[id];
      coat.field.div = id; if (D.n) coat.field.n = pick(rnd, [6, 8, 10], n => 11 - n);
      if (plan !== 'div') coat.field.t = [F, onMetal ? (F === 'or' ? 'argent' : 'or') : colour(F)];
      if (D.three) coat.field.t = [F, G, third()];
      if (D.lines && lvl > 1 && chance(0.2)) coat.field.line = pick(rnd, fit(H.lines), usual('lines'));
      if (!D.n && !D.three && !['vairy', 'fretty'].includes(id) && !L.colours && !P.pre && o.region === 'fra' && chance(0.1)) coat.field.t = ['vair', 'gules'];
    } else if (!P.pre && !L.colours && furs.length && chance(reg.furs.chance)) { const fur = pick(rnd, furs, t => reg.furs[t]); coat.field.t = [fur, 'or']; G = fur === 'kursch' ? metal() : colour(H.tinctures[fur].spot); }

    // Ordinaries
    if (L.ords && base) coat.ords = M.clone(base.coat.ords).map(x => L.colours ? x : Object.assign(x, { t: G }, x.t2 && { t2: x.id === 'bordure' ? F : other() }, x.cot && { cot: { style: x.cot.style, t: G } }));
    else {
      const placed = L.charges && base && base.coat.charges.some(c => c.dx || c.dy || c.pos.some(Boolean)); // a layout made by hand has no room for a new ordinary through the middle
      if (!placed && (plan === 'ord' || plan === 'both')) {
        const id = pick(rnd, fit(H.ordinaries).filter(k => H.ordinaries[k].central && (d.shape !== 'crossflag' || ['cross', 'fess', 'saltire'].includes(k))), k => H.usage('ords', k, o.region) * (d.shape === 'crossflag' && k === 'cross' ? 6 : 1) * (o.theme === 'tro' && (k === 'cross' || k === 'saltire') ? 3 : 1)), O = H.ordinaries[id];
        const x = M.ord(id, G); if (O.max > 1 && plan === 'ord' && chance(0.3)) x.n = 2 + Math.floor(rnd() * (O.max - 1));
        if (O.lines && lvl > 1 && chance(0.16 * lvl)) x.line = pick(rnd, fit(H.lines), usual('lines'));
        else if (O.two && plan === 'ord' && x.n < 3 && !P.pre && chance(0.07)) { x.t2 = other(); const pat = pick(rnd, fit(H.patterns), () => 1); if (pat && pat !== 'compony') x.pat = pat; } coat.ords.push(x);
      }
      if (!P.pre && chance([0, 0.05, 0.16, 0.42][lvl] * (reg.edge === undefined ? 1 : reg.edge))) {
        const id = pick(rnd, fit(H.ordinaries).filter(k => !H.ordinaries[k].central && !['label', 'escutcheon'].includes(k)), usual('ords')), x = M.ord(id, chance(0.6) ? G : third());
        if (id === 'bordure' && chance(0.25)) { x.t = G; x.t2 = F; } else if (id === 'bordure' && lvl > 1 && chance(0.2)) x.line = pick(rnd, fit(H.lines), usual('lines')); coat.ords.push(x);
      } else if (reg.mount && plan === 'charge' && F !== 'vert' && !L.colours && H.rules.fits(H.ordinaries.base, o.period) && chance(reg.mount)) coat.ords.push(M.ord('base', 'vert'));
    }

    // Charges
    const main = M.centralOrd(coat), avail = fit(H.charges).filter(k => k !== 'jerusalem'), wt = k => { const D = H.charges[k]; return D.weight * (D.reg[o.region] || 1) * (o.theme === 'any' ? 1 : D.th.includes(o.theme) ? 1 : 0.0001); };
    if (L.charges && base) { coat.charges = M.clone(base.coat.charges); H.render.refit(base, 'coat', d, 'coat'); 
      if (!L.colours) { // a charge that lies on another one must stand out from it
        const on = H.render.hosts(d, 'coat'), role = H.render.roles(d, 'coat'), tint = i => on[i] >= 0 && !role[i] ? (tint(on[i]) === G ? F : G) : coat.charges[i].place === 'ord' && main ? F : G, ts = coat.charges.map((_, i) => tint(i));
        coat.charges.forEach((x, i) => { x.t = ts[i]; x.accent = 'auto'; x.parts = {}; });
      }
    }
    else if (plan === 'charge' || plan === 'both' || (plan === 'div' && chance(0.2))) {
      const id = pick(rnd, avail, wt), D = H.charges[id], big = beast(id), x = M.charge(id, plan === 'div' ? third() : G);
      if (main) { x.n = main.id === 'cross' || main.id === 'saltire' ? 4 : ['pale', 'bend', 'bends', 'pile'].includes(main.id) ? 2 : 3; if (main.id !== 'fess' || !big) { if (main.n === 1 && chance(0.35)) { x.place = 'ord'; x.n = main.id === 'cross' || main.id === 'saltire' ? pick(rnd, [1, 5]) : 3; x.t = F; } } }
      else {
        x.n = pick(rnd, [1, 2, 3, 6], n => ({ 1: big ? 8 : 2.5, 2: big ? 0.7 : 0.5, 3: big ? 2 : 5, 6: big ? 0 : 0.8 * (lvl - 1) })[n]);
        if (!big && lvl > 1 && !P.pre && chance(0.08)) x.arr = 'semy';
        if (H.shapes[d.shape].cat === 'emblem') { x.n = 1; x.arr = 'auto'; }
      }
      coat.charges.push(x);
      if (lvl === 3 && !P.pre && P.maxCharges > 1 && chance(0.45)) {
        const id2 = pick(rnd, avail.filter(k => k !== id && !beast(k)), wt);
        if (coat.ords.some(q => q.id === 'chief')) coat.charges.push(M.charge(id2, kind(coat.ords.find(q => q.id === 'chief').t) === 'metal' ? colour() : metal(), { place: 'chief', n: 3 }));
        else if (main && main.n === 1 && x.place === 'field') coat.charges.push(M.charge(id2, F, { place: 'ord', n: ['cross', 'saltire'].includes(main.id) ? 1 : 3 }));
      }
    }
    if (!coat.ords.length && !coat.charges.length && coat.field.div === 'plain') coat.charges.push(M.charge(pick(rnd, avail, wt), G));

    // Quartering with a second coat of arms
    if (lvl === 3 && !(L.field || L.ords || L.charges) && P.start >= 1250 && H.shapes[d.shape].cat === 'shield' && chance((P.start >= 1400 ? 0.3 : 0.08) * (reg.quarter === undefined ? 1 : reg.quarter)))
      d.quarter = attempt(rnd, Object.assign({}, o, { complexity: 1, locks: {}, base: null })).coat;
    if (lvl === 3 && P.start >= 1250 && H.shapes[d.shape].cat === 'shield' && chance(0.25)) d.crest = M.crestFor(d, rnd);
    return d;
  }

  const many = (o, n) => Array.from({ length: n }, (_, i) => one(Object.assign({}, o, { seed: `${o.seed}-${i + 1}` })));

  return { one, many, rngFrom, pick, attempt };
})();
