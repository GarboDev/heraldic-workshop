// Family series: a small family tree where each member changes the arms they inherited.
// The same design and seed give the same series. Returns [{ design, how }], where how explains the change.
window.H = window.H || {};

H.family = (function () {
  const M = H.model, R = H.rules, { rngFrom, pick, attempt } = H.generate;
  const T = H.T, tr = H.tr, num = n => T(['', 'en', 'to', 'tre', 'fire', 'fem', 'seks'], ['', 'one', 'two', 'three', 'four', 'five', 'six'])[n], cap = s => s[0].toUpperCase() + s.slice(1), an = w => (/^(?!uni|ewe)[aeiou]|^hour/i.test(w) ? 'An ' : 'A ') + w;
  const SMALL = ['mullet', 'crescent', 'annulet', 'roundel', 'lozenge', 'billet', 'martlet_s', 'escallop_s', 'lily_s', 'rose_s', 'cinquefoil_s', 'crosscrosslet', 'estoile', 'clover'];
  const STREWN = ['billet', 'crosscrosslet', 'lily_s', 'mullet', 'roundel', 'goutte', 'heart', 'lozenge'];
  const RINGS = ['bordure', 'orle', 'tressure', 'tressureflory'];

  // Weights: how often each move is used for close relatives, collateral lines and distant branches. They are multiplied by `kin` for the region in periods.js
  const NEAR = { bordure: 3, compony: 2, chief: 3, mark: 2.5, canton: 1.5, base: 0.7, orle: 1, onOrd: 3, line: 2, strewn: 1.5, figureColour: 1.5, fieldColour: 1.5, crest: 1 };
  const BRANCH = { parted: 3, between: 3, strewn: 2.5, invert: 2, number: 2, onOrd: 2, chief: 1, fieldColour: 1, paternal: 2 };
  const FAR = { otherFigure: 4, otherOrd: 4, maternal: 2, number: 1, invert: 1, between: 1 };
  // [name, who is inherited from, move]. A name that cannot be made is skipped.
  const TREE = [
    ['ældste søn', null, { label: 1 }], ['anden søn', null, NEAR], ['anden søns arving', 'anden søn', { label: 2, line: 1, onOrd: 1, canton: 1, strewn: 1 }],
    ['tredje søn', null, NEAR], ['datterens linje', null, { marriage: 1 }], ['sidelinje', null, BRANCH],
    ['sidelinjens yngre gren', 'sidelinje', NEAR], ['fjern gren', null, FAR]
  ];

  function family(base, count, seed) {
    const rnd = rngFrom('slægt|' + (seed || '')), chance = p => rnd() < p, P = H.periods[base.period], land = H.regions[base.region], kin = P.pre ? {} : land.kin, likes = k => kin[k] === undefined ? 1 : kin[k], reg = land.t, shape = H.shapes[base.shape];
    const kind = t => H.tin(t).tone || H.tin(t).kind, beast = id => id !== 'custom' && ['dyr', 'fabel'].includes(H.charges[id].cat);
    const ok = (table, ids) => ids.filter(k => R.fits(table[k], base.period) && (!table[k].regions || table[k].regions.includes(base.region)));
    // kind: weighted by how common they are in the region
    const any = (xs, kind) => xs.length ? pick(rnd, xs, kind && (k => H.usage(kind, k, base.region) + 0.02)) : null, tone = xs => xs.length ? pick(rnd, xs, t => (reg[t] || 0) + 0.3) : null;
    const has = (c, ...ids) => c.ords.some(o => ids.includes(o.id)), on = t => T('af ', '') + H.tn(t, 'af');
    const clear = (...unders) => tone(R.COMMON.filter(t => unders.every(u => !u.includes(t) && !R.clash(t, u))));
    // Colour for a new piece on the field, preferably one the ordinaries do not have, so they do not run together
    const fresh = (c, over) => { const xs = R.COMMON.filter(t => !R.fieldT(c).includes(t) && !R.clash(t, R.fieldT(c))), no = c.ords.flatMap(o => [o.t, o.t2]).concat(over ? c.charges.map(x => x.t) : []); return tone(xs.filter(t => !no.includes(t))); };
    const alike = (t, not) => tone(R.COMMON.filter(x => x !== t && !not.includes(x) && (kind(t) === 'fur' || kind(x) === kind(t))));
    const small = (ids, c) => { const xs = ok(H.charges, ids).filter(k => !c.charges.some(x => x.id === k)); return xs.length ? pick(rnd, xs, k => H.charges[k].reg[base.region] || 1) : null; };
    const many = id => H.noun(H.charges[id], 2), single = id => H.noun(H.charges[id], 1), ordName = o => H.noun(H.ordinaries[o.id], 1);
    // Crowns and stacked or moved charges have been placed by hand and must not be rearranged
    const placed = c => c.charges.some(x => x.place === 'over' || x.z !== null || x.dx || x.dy || x.pos.length || x.scale !== 1 || x.arr !== 'auto');
    const tints = c => [...c.ords.filter(o => !o.inner).map(o => o.t), ...c.charges.map(x => x.t)];
    const lone = c => c.charges.filter(x => x.place === 'field').length === 1 && !placed(c) ? c.charges.find(x => x.place === 'field') : null;
    const room = (id, x) => { x.n = ['cross', 'saltire'].includes(id) ? 4 : ['fess', 'chevron', 'pall'].includes(id) ? 3 : 2; };
    // The positions of the charges as [left, top, right, bottom], measured from -100 to 100, and how much of b is covered by a
    const boxes = (d, i) => H.render.spots(d, 'coat', i).map(p => [p[0] - p[2] / 2, p[1] - p[3] / 2, p[0] + p[2] / 2, p[1] + p[3] / 2]);
    const cover = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])) / ((b[2] - b[0]) * (b[3] - b[1]));
    // The left half of the shield, when the arms are impaled
    const half = d => d.quarter && d.join === 'pale' ? H.render.halfFrame(shape, false) : null;
    // An area of the field, given as fractions of width and height, in the same units as boxes
    const zone = (d, l, t, r, b) => { const { w, h, area: A } = half(d) || shape, m = d.quarter && !half(d) ? [0.5, 0.5] : [(A[0] + A[2] / 2) / w, (A[1] + A[3] / 2) / h]; return [l - m[0], t - m[1], r - m[0], b - m[1]].map(v => v * 200); };
    // Can the piece go there without hiding the charges or pushing them over the edge?
    function clean(id, d, from) {
      const q = half(d), tall = (q ? q.u : Math.min(shape.w, shape.h)) / shape.h, y = (d.quarter && !q ? 0.06 : shape.area[1] * 0.7 / shape.h) + 0.03 * tall, top = zone(d, 0.2, y, 0.8, y + 0.15 * tall);
      if (id === 'mark') { const m = boxes(d, d.coat.charges.length - 1)[0]; return from.coat.charges.every((x, i) => boxes(d, i).every(b => cover(b, m) < 0.15)); }
      if (id === 'label' && placed(from.coat) && from.coat.charges.some((x, i) => boxes(d, i).some(b => cover(top, b) > 0.15))) return false;
      if (id === 'canton') return from.coat.charges.every((x, i) => boxes(d, i).every(b => cover(zone(d, 0, 0, 0.32, 0.32 * tall), b) < 0.08));
      if (!['label', 'chief', 'bordure', 'compony', 'orle', 'base'].includes(id) || from.coat.charges.reduce((s, x) => s + x.n, 0) < 3 || !placed(from.coat)) return true;
      return from.coat.charges.every((x, i) => boxes(from, i).every(b => Math.max(-b[0], b[2]) < 80));
    }
    function retint(c, map) {
      const r = t => map[t] || t; c.field.t = c.field.t.map(r); c.ords.forEach(o => M.tintOrd(o, r));
      c.charges.forEach(x => { x.t = r(x.t); x.accent = r(x.accent); Object.keys(x.parts || {}).forEach(k => { x.parts[k] = r(x.parts[k]); }); });
    }

    // Each move changes d and returns the explanation, or null when it does not suit the arms.
    const steps = {
      label(d, c) { const t = fresh(c); if (has(c, 'label', 'canton') || !t) return null; c.ords.push(M.ord('label', t)); return T(`Turnerkrave ${on(t)}. Arvingen bar den, så længe faderen levede.`, `Label ${on(t)}. The heir bore it during his father's lifetime.`); },
      bordure(d, c) { const t = fresh(c); if (has(c, ...RINGS) || !t) return null; c.ords.push(M.ord('bordure', t)); return T(`Bort ${on(t)}, et almindeligt kendetegn for yngre linjer.`, `Bordure ${on(t)}, a common mark of younger lines.`); },
      compony(d, c) { const t = fresh(c), t2 = t && tone(R.COMMON.filter(x => kind(x) !== kind(t))); if (has(c, ...RINGS) || !t) return null; c.ords.push(M.ord('bordure', t, { t2 })); return T(`Stykket bort ${on(t)} og ${H.tn(t2, 'af')}.`, `Bordure compony ${on(t)} and ${H.tn(t2)}.`); },
      orle(d, c) { const t = fresh(c); if (has(c, ...RINGS) || !t) return null; c.ords.push(M.ord('orle', t)); return `${T('Indre bort', 'Orle')} ${on(t)}.`; },
      canton(d, c) { const t = fresh(c, true); if (has(c, 'canton', 'chief', 'label') || !t) return null; c.ords.push(M.ord('canton', t)); return T(`Kanton ${on(t)} i hjørnet.`, `Canton ${on(t)} in the corner.`); },
      base(d, c) { const t = fresh(c); if (has(c, 'base') || !t) return null; c.ords.push(M.ord('base', t)); return `${T('Skjoldfod', 'Base')} ${on(t)}.`; },
      chief(d, c) {
        const t = fresh(c), id = small(SMALL, c); if (has(c, 'chief', 'canton') || !t) return null; c.ords.push(M.ord('chief', t));
        const t2 = clear([t]); if (!id || !t2 || !chance(0.6)) return `${T('Skjoldhoved', 'Chief')} ${on(t)}.`;
        c.charges.push(M.charge(id, t2, { place: 'chief', n: 3 })); return T(`Skjoldhoved ${on(t)} med tre ${many(id)} ${on(t2)}.`, `Chief ${on(t)} with three ${many(id)} ${on(t2)}.`);
      },
      mark(d, c) {
        const main = M.centralOrd(c), id = small(['crescent', 'mullet', 'martlet_s', 'annulet', 'lily_s'], c), t = clear(R.fieldT(c), ...(main ? [[main.t]] : []));
        if (P.start < 1250 || c.charges.some(x => x.place === 'mark') || !id || !t) return null; c.charges.push(M.charge(id, t, { place: 'mark' })); return T(`Lille ${single(id)} ${on(t)} som kendetegn.`, `Small ${single(id)} ${on(t)} as a mark of difference.`);
      },
      onOrd(d, c) {
        const main = M.centralOrd(c), id = small(SMALL, c); if (!main || main.n > 1 || main.t2 || (main.w || 1) < 0.8 || !id || c.charges.some(x => x.place === 'ord')) return null;
        const t = clear([main.t]); if (!t) return null; const n = main.id === 'cross' || main.id === 'saltire' ? 5 : main.id === 'pall' ? 4 : 3;
        c.charges.push(M.charge(id, t, { place: 'ord', n })); return `${cap(num(n))} ${many(id)} ${on(t)} ${T('lagt på heroldsbilledet.', 'placed on the ordinary.')}`;
      },
      line(d, c) {
        const o = any(c.ords.filter(x => H.ordinaries[x.id].lines && x.line === 'straight')), D = H.divisions[c.field.div], id = any(ok(H.lines, Object.keys(H.lines)).filter(k => k !== 'straight'), 'lines'); if (!id) return null;
        if (o) { o.line = id; return T(`Samme våben, men heroldsbilledets kant er nu ${H.lines[id].da}.`, `The same arms, but the edge of the ordinary is now ${tr(H.lines[id].da)}.`); }
        if (!D.lines || c.field.line !== 'straight') return null; c.field.line = id; return T(`Samme inddeling, men med ${H.lines[id].da} delelinje.`, `The same division, but with the line ${tr(H.lines[id].da)}.`);
      },
      strewn(d, c) {
        const id = small(STREWN, c), t = fresh(c, true); if (!id || !t || c.field.div !== 'plain' || c.charges.some(x => x.arr === 'semy' || x.z !== null) || c.charges.reduce((s, x) => s + x.n, 0) > 3 || !tints(c).length) return null;
        c.charges.push(M.charge(id, t, { arr: 'semy' })); return T('Feltet er overstrøet med', 'The field is strewn with') + ` ${many(id)} ${on(t)}.`;
      },
      fieldColour(d, c) { const old = c.field.t[0], t = alike(old, [...tints(c), ...c.field.t]); if (!t) return null; c.field.t[0] = t; return T(`Samme motiv, men feltet er skiftet fra ${H.tn(old)} til ${H.tn(t)}.`, `The same design, but the field has changed from ${H.tn(old)} to ${H.tn(t)}.`); },
      figureColour(d, c) {
        const old = any([...new Set(tints(c))]), t = old && alike(old, [...tints(c), ...R.fieldT(c)]); if (!t) return null;
        c.ords.concat(c.charges).forEach(x => { if (x.t === old) x.t = t; if (x.t2 === old) x.t2 = t; if (x.cot && x.cot.t === old) x.cot.t = t; }); return T(`Samme motiv, men ${H.tn(old)} er skiftet til ${H.tn(t)}.`, `The same design, but ${H.tn(old)} has changed to ${H.tn(t)}.`);
      },
      invert(d, c) { const a = c.field.t[0], b = tints(c)[0]; if (!b || a === b || c.field.div !== 'plain') return null; retint(c, { [a]: b, [b]: a }); return T(`Farverne er byttet om, så ${H.tn(a)} og ${H.tn(b)} har skiftet plads.`, `The colours are reversed, so ${H.tn(a)} and ${H.tn(b)} have changed places.`); },
      parted(d, c) {
        const a = c.field.t[0], t = alike(a, tints(c)), div = any(ok(H.divisions, ['perpale', 'perfess', 'perbend', 'quarterly', 'persalt', 'perchev']), 'divs'); if (c.field.div !== 'plain' || !div || !t || kind(a) === 'fur') return null;
        c.field.div = div; c.field.t = [a, t]; if (chance(0.25)) c.field.line = any(ok(H.lines, Object.keys(H.lines)), 'lines'); return T(`Feltet er delt i ${H.tn(a)} og ${H.tn(t)}.`, `The field is divided into ${H.tn(a)} and ${H.tn(t)}.`);
      },
      between(d, c) {
        const x = lone(c), t = clear(R.fieldT(c)), id = any(ok(H.ordinaries, base.shape === 'crossflag' ? ['cross', 'fess', 'saltire'] : ['fess', 'chevron', 'bend', 'pale', 'cross', 'saltire']), 'ords');
        if (M.centralOrd(c) || c.charges.length && !x || !t || !id) return null; const o = M.ord(id, t); c.ords.push(o); if (x) room(id, x); return T(`${H.ordinaries[id].da[0] === 'et' ? 'Et' : 'En'} ${ordName(o)} ${on(t)} er lagt til${x ? ', og figurerne er flyttet omkring' : ''}.`, `${an(ordName(o))} ${on(t)} has been added${x ? ', with the charges moved around it' : ''}.`);
      },
      number(d, c) {
        const main = M.centralOrd(c), x = lone(c);
        if (main) { const O = H.ordinaries[main.id], n = any([1, 2, 3].filter(k => k <= O.max && k !== main.n)); if (!n || c.charges.length) return null; main.n = n; return n === 1 ? T(`Kun ${O.da[0]} ${O.da[1]}.`, `Only one ${O.en[0]}.`) : `${cap(num(n))} ${H.noun(O, 2)} ${T('i stedet for det oprindelige antal.', 'instead of the original number.')}`; }
        const n = x && x.id !== 'custom' && any((beast(x.id) ? [1, 2, 3] : [1, 2, 3, 5, 6]).filter(k => k !== x.n)); if (!n) return null; x.n = n; return n === 1 ? T(`Kun ${(H.charges[x.id].da[0] + ' ' + H.charges[x.id].da[1]).trim()}.`, `Only one ${single(x.id)}.`) : `${T('Antallet er ændret til', 'The number has changed to')} ${num(n)} ${many(x.id)}.`;
      },
      otherFigure(d, c) {
        const x = c.charges[0]; if (!x || placed(c) || x.id === 'custom') return null; const old = H.charges[x.id];
        // Lilies, crosses and crowns have their own categories in the charge picker, but here they still count with plants, stars and objects; otherwise a lily would almost only be swapped for another lily
        const kin = o => ['planter', 'enkle', 'genstande'].includes(o.cat) ? o.cat : o.group;
        const near = k => kin(H.charges[k]) === kin(old) ? 5 : H.charges[k].th.some(t => old.th.includes(t)) ? 1 : 0, w = k => near(k) * H.charges[k].weight * (H.charges[k].reg[base.region] || 1);
        const xs = ok(H.charges, Object.keys(H.charges)).filter(k => k !== 'jerusalem' && H.charges[k].da[1] !== old.da[1] && w(k) > 0.05); if (!xs.length) return null;
        const id = pick(rnd, xs, w); c.charges[0] = M.charge(id, x.t, { n: beast(id) ? Math.min(3, x.n) : x.n, place: x.place }); return T(`Familiens farver, men med ${H.noun(H.charges[id], c.charges[0].n)} i stedet for ${H.noun(old, x.n)}.`, `The family colours, but with ${H.noun(H.charges[id], c.charges[0].n)} instead of ${H.noun(old, x.n)}.`);
      },
      otherOrd(d, c) {
        const main = M.centralOrd(c), x = lone(c); if (!main || c.charges.length > 1 || c.charges.length && !x) return null;
        const id = any(ok(H.ordinaries, base.shape === 'crossflag' ? ['cross', 'fess', 'saltire'] : ['fess', 'chevron', 'bend', 'pale', 'cross', 'saltire']).filter(k => k !== main.id), 'ords'); if (!id) return null;
        const old = ordName(main); main.id = id; if (!H.ordinaries[id].cotised) delete main.cot; if (!H.ordinaries[id].two) { main.t2 = null; delete main.pat; } main.n = Math.min(main.n, H.ordinaries[id].max); main.dx = main.dy = 0; main.free = false; if (x) room(id, x); return T(`Familiens farver, men med ${ordName(main)} i stedet for ${old}.`, `The family colours, but with a ${ordName(main)} instead of a ${old}.`);
      },
      crest(d) {
        if (shape.cat !== 'shield' || P.start < 1250) return null; const n = M.crestFor(d, rnd), old = d.crest; if (old && old.id === n.id) return null;
        if (old) n.m = old.m; d.crest = n; return T(`Skjoldet er uændret, men grenen har sit eget hjelmtegn: ${single(n.id)}.`, `The shield is unchanged, but the branch has its own crest: ${single(n.id)}.`);
      },
      marriage(d, c) { if (P.start < 1250) return null; M.single(d); d.quarter = attempt(rnd, { period: base.period, region: base.region, theme: 'any', complexity: 1, kind: 'shield', locks: {} }).coat; return d.quarter.field.t[0] === c.field.t[0] ? null : T('Moderen var arving, så hendes slægts våben står nu i felt 2 og 4.', "The mother was an heiress, so her family's arms are now in quarters 2 and 4."); },
      paternal(d) { if (!d.quarter) return null; const one = d.fourth, pale = d.join === 'pale'; M.single(d); return pale ? T('Fører kun våbnet fra venstre halvdel.', 'Bears only the arms from the left half.') : one ? T('Fører kun våbnet fra felt 1.', 'Bears only the arms from quarter 1.') : T('Fører kun våbnet fra felt 1 og 3.', 'Bears only the arms from quarters 1 and 3.'); },
      maternal(d) { if (!d.quarter) return null; const one = d.third, pale = d.join === 'pale'; d.coat = d.quarter; M.single(d); return pale ? T('Fører kun våbnet fra højre halvdel.', 'Bears only the arms from the right half.') : one ? T('Fører kun våbnet fra felt 2.', 'Bears only the arms from quarter 2.') : T('Fører kun våbnet fra felt 2 og 4.', 'Bears only the arms from quarters 2 and 4.'); }
    };
    const BARE = ['figureColour', 'number', 'otherFigure']; // a free-standing charge has neither field nor ordinaries

    const look = d => H.render.svg(d).replace(/h\d+-/g, ''), bad = d => R.check(d, { quick: true }).filter(r => r.sev >= 2).length;
    const full = c => c.ords.length > 4 || c.charges.length > 6;
    const title = base.name || T('Slægten', 'The family'), out = [{ design: Object.assign(M.clone(base), { name: `${title}, ${T('hovedlinje', 'main line')}`.slice(0, 80) }), how: T('Slægtens oprindelige våben.', 'The original arms of the family.') + (P.pre ? '' : ' ' + tr(land.custom)) }];
    const seen = new Set([look(base)]), used = new Set(), made = {}, limit = bad(base);

    function vary(from, table, again) {
      let ids = Object.keys(table).filter(k => likes(k) > 0 && (again || k === 'label' || !used.has(k) || likes(k) >= 3) && (!shape.bare || BARE.includes(k))); // what is typical of the region may be used several times
      while (ids.length) {
        const id = pick(rnd, ids, k => table[k] * likes(k)); ids = ids.filter(k => k !== id);
        for (let i = 0; i < (id === 'marriage' ? 20 : 8); i++) {
          const d = M.clone(from), how = steps[id](d, d.coat); if (!how) continue;
          if (full(d.coat) || !fitsAll(d, from) || bad(d) > limit) continue;
          const l = look(d); if (seen.has(l) || !shape.bare && !clean(id, d, from)) continue;
          seen.add(l); used.add(id); return { design: d, how, id };
        }
      }
      return null;
    }
    // Added ordinaries must exist in the period, and crowns etc. must stay on the animal
    function fitsAll(d, from) {
      const old = from.coat.ords.map(o => o.id); if (d.coat.ords.some(o => !old.includes(o.id) && !ok(H.ordinaries, [o.id]).length)) return false;
      if (!placed(from.coat) || d.coat.charges.length < from.coat.charges.length || d.quarter && !from.quarter) return true;
      return H.render.roles(from, 'coat').every((r, i) => H.render.roles(d, 'coat')[i] === r);
    }
    const ALL = Object.assign({}, FAR, BRANCH, NEAR);
    for (const [name, parent, table] of TREE) {
      if (out.length > count) break;
      const from = parent ? made[parent] : base; if (!from) continue;
      const r = vary(from, table) || vary(from, ALL) || vary(from, ALL, true); if (!r) continue;
      r.design.name = `${title}, ${tr(table.marriage && r.id !== 'marriage' ? 'fjerde søn' : name)}`.slice(0, 80); r.design.gen = null; made[name] = r.design;
      if (parent) r.how = T(`Bygger på våbnet for ${parent === 'sidelinje' ? 'sidelinjen' : parent}. ${r.how}`, `Based on the arms of the ${tr(parent)}. ${r.how}`);
      out.push({ design: r.design, how: r.how });
    }
    return out;
  }
  return family;
})();
