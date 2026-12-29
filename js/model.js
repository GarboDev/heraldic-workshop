// The design object: creation, validation of foreign data, and undo history.
window.H = window.H || {};

H.model = (function () {
  const clone = o => JSON.parse(JSON.stringify(o));
  const pick = (v, table, fallback) => (typeof v === 'string' && Object.prototype.hasOwnProperty.call(table, v)) ? v : fallback;
  const tinct = (v, fallback) => typeof v === 'string' && H.isFree(v.toLowerCase()) ? v.toLowerCase() : pick(v, H.tinctures, fallback); // classic tincture or free colour
  const num = (v, lo, hi, def) => { const n = typeof v === 'number' && isFinite(v) ? v : def; return Math.min(hi, Math.max(lo, n)); };
  const text = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';

  // Charges that have been retired are replaced by the closest match when old designs are opened
  const OLD = { lion7: 'lionplain', lionp_s: 'lionplong', lionaxe: 'lion', lioncrowned: 'lion', liongelre: 'lion', warhammer: 'mace', crosscalatrava: 'crossflory', crossmaltese: 'crosspattee' };
  // Charges whose earlier drawing had a detail colour. In old designs it still goes to the claws and tongue
  const HAD_DETAIL = ['leopard'];
  const PLACES = ['field', 'ord', 'chief', 'bordure', 'over', 'mark'];
  const ARRS = ['auto', 'row', 'col', 'bend', 'bends', 'chevron', 'cross', 'saltire', 'circle', 'orle', 'orleout', 'semy'];

  function coat(t1, t2) {
    return { field: { div: 'plain', line: 'straight', t: [t1 || 'azure', t2 || 'or'], n: 6 }, ords: [], charges: [] };
  }
  function ord(id, t, extra) { return Object.assign({ id, t, t2: null, line: 'straight', n: 1, dx: 0, dy: 0, w: 1, free: false }, extra); } // free: movable; otherwise it stays in its normal position, and dx and dy are not used
  function charge(id, t, extra) {
    return Object.assign({ id, t, accent: 'auto', parts: {}, n: 1, place: 'field', arr: 'auto', scale: 1, flip: false, rot: 0, dx: 0, dy: 0, pos: [], z: null }, extra);
  }
  function design(extra) {
    return Object.assign({ v: 2, name: '', shape: 'heater', palette: 'klar', period: 'p3', region: 'nor', pole: true, shade: false,
      coat: coat(), quarter: null, crest: null, supporters: null, gen: null }, extra);
  }

  // Only parts the charge actually has, and only chosen colours. A single detail colour from older designs is spread over the parts.
  function normParts(x) {
    const D = H.charges[x.id], src = x.parts && typeof x.parts === 'object' ? x.parts : {}, r = {}; if (!D) return r;
    const old = !('parts' in x) && (D.inA.length || HAD_DETAIL.includes(x.id)) && tinct(x.accent);
    H.partKeys.forEach(k => { const t = D.parts[k] && (tinct(src[k]) || old && H.render.follows(D, k) && old); if (t) r[k] = t; });
    return r;
  }
  // An inescutcheon can have its own arms: inner = { coat, quarter, join }, where join says how the two coats share the shield.
  // The main shield only has join when it is impaled ('pale'); without it, two or more coats are quartered, as in older designs.
  // Every coat of arms in the design has a key: "coat", "quarter" or e.g. "coat/0/quarter" (the second coat in the shield ords[0]).
  const JOINS = { pale: 'Kløvet (side om side)', quarter: 'Firdelt' };
  function holder(d, key) {
    const p = key.split('/'); let h = d;
    for (let i = 0; h && i + 2 < p.length; i += 2) { const o = h[p[i]] && h[p[i]].ords[+p[i + 1]]; h = o && o.inner; }
    return h || null;
  }
  const at = (d, key) => { const h = holder(d, key); return h && h[key.split('/').pop()] || null; };
  // Quartering: the fields are counted clockwise from top left, so 1 and 3, and 2 and 4, are diagonally opposite. Field 3 (bottom right)
  // repeats field 1, and field 4 repeats field 2, unless they have their own arms. NB: "fourth" is field 3 and "third" is field 4; the names are part of saved designs.
  // These two only exist in the design once chosen, and are dormant while the shield is impaled.
  const slots = h => !h.quarter ? ['coat'] : h.join === 'pale' ? ['coat', 'quarter'] : ['coat', 'quarter', h.fourth ? 'fourth' : 'coat', h.third ? 'third' : 'quarter'];
  // point: arms in a small field in the base of the shield, between curved lines ("enté en point"). It exists only once chosen, and lies on top of the other fields.
  const fields = h => [...new Set(slots(h))].concat(h.point ? 'point' : []);
  const fieldNos = (h, key) => slots(h).map((k, i) => k === key.split('/').pop() ? i + 1 : 0).filter(Boolean); // the fields the arms appear in
  function single(h) { h.quarter = null; delete h.join; delete h.third; delete h.fourth; delete h.point; }
  const extra = (x, deep) => Object.fromEntries(['third', 'fourth', 'point'].filter(k => (x.quarter || k === 'point') && x[k]).map(k => [k, normCoat(x[k], deep)]));
  // over: an inescutcheon that belongs to one field but lies in the middle of the whole main shield, over all the fields. It only matters while the shield has more than one field.
  // overs lists them as { key: the field, i: the number of the ordinary, o }
  const spread = d => !!(d.quarter || d.point), overs = d => !spread(d) ? [] : fields(d).flatMap(key => d[key].ords.map((o, i) => ({ key, i, o })).filter(x => x.o.over));
  // For a short while such an inescutcheon was stored on its own as "heart". It becomes an ordinary in the first field with room for it
  function fromHeart(r, x) {
    const o = x && Array.isArray(x.ords) && x.ords[0], key = o && fields(r).find(k => r[k].ords.length < 4); if (!key) return r;
    r[key].ords.push(...normCoat({ ords: [Object.assign({}, o, { over: true })] }, true).ords); return r;
  }
  function keys(d, pre) {
    return fields(d).flatMap(k => [(pre || '') + k].concat(d[k].ords.flatMap((o, i) => o.inner ? keys(o.inner, `${pre || ''}${k}/${i}/`) : [])));
  }
  // Helm and crest: { id: the charge on the helm, t: its tincture, m: [outside, lining] of the mantling }. Only shields show it; for other shapes it is kept but not used.
  const crestOf = d => d.crest && H.shapes[d.shape].cat === 'shield' ? d.crest : null;
  function normCrest(x) {
    const id = x && typeof x === 'object' && pick(pick(x.id, OLD) ? OLD[x.id] : x.id, H.charges); if (!id) return null; const m = Array.isArray(x.m) ? x.m : [];
    return { id, t: tinct(x.t, 'or'), m: [tinct(m[0], 'gules'), tinct(m[1], 'argent')] };
  }
  const crestIds = d => Object.keys(H.regions[d.region].crests).filter(k => H.charges[k] && H.charges[k].from < H.periods[d.period].end);
  // A helm and crest in the colours of the arms. rnd: chosen at random; otherwise a charge from the shield if it suits a helm, or the most typical one of the region
  function crestFor(d, rnd) {
    const c = d.coat, two = H.divisions[c.field.div].two, ts = [c.field.t[0], ...(two ? c.field.t.slice(1) : []), ...c.ords.map(o => o.t), ...c.charges.map(x => x.t)], kind = t => H.tin(t).kind;
    const metal = ts.find(t => kind(t) === 'metal') || 'argent', colour = ts.find(t => kind(t) === 'colour') || 'gules', W = H.regions[d.region].crests, ids = crestIds(d), all = Object.values(H.regions).flatMap(r => Object.keys(r.crests));
    const own = c.charges.map(x => x.id).find(k => all.includes(k)), id = rnd ? H.generate.pick(rnd, ids, k => W[k]) : own || ids.sort((a, b) => W[b] - W[a])[0];
    return { id, t: metal, m: [colour, metal] };
  }
  // Copy without arms in the inescutcheon, for use inside an inescutcheon
  function plain(c) { const r = clone(c); r.ords.forEach(o => { delete o.inner; delete o.over; }); return r; }
  function normInner(o) {
    const x = o.id === 'escutcheon' && o.inner; if (!x || typeof x !== 'object' || !x.coat) return null;
    return { coat: normCoat(x.coat), quarter: x.quarter ? normCoat(x.quarter) : null, join: pick(x.join, JOINS, 'pale'), ...extra(x) };
  }
  // Older designs have no choice between "centred" and "movable". Anything that had been moved becomes movable and keeps its position.
  // On the cross flag (S = the shape) everything used to stand at crossX. The cross stays there; anything else that had not been moved is centred.
  const AT_CROSS = ['pale', 'bend', 'bends', 'chevron', 'saltire', 'pall', 'pile', 'escutcheon'];
  function place(o, S) {
    const dx = num(o.dx, -200, 200, 0), dy = num(o.dy, -200, 200, 0); if (typeof o.free === 'boolean') return { dx, dy, free: o.free };
    const moved = !!(dx || dy), hoist = S && S.crossX;
    return { dx: hoist && moved && AT_CROSS.includes(o.id) ? num(Math.round((dx + (S.crossX / S.w - 0.5) * 200) * 10) / 10, -200, 200, 0) : dx, dy, free: moved || !!hoist && o.id === 'cross' };
  }
  // deep: arms in the inescutcheon may be included (one level only)
  function normCoat(c, deep, S) {
    c = c && typeof c === 'object' ? c : {};
    const f = c.field || {}, t = Array.isArray(f.t) ? f.t : [];
    const div = pick(f.div, H.divisions, 'plain'), nr = H.divisions[div].n;
    const fx = num(f.dx, -100, 100, 0), fy = num(f.dy, -100, 100, 0);
    return {
      field: { div, line: pick(f.line, H.lines, 'straight'), t: [tinct(t[0], 'azure'), tinct(t[1], 'or'), ...(H.divisions[div].three ? [tinct(t[2], 'argent')] : [])],
        n: Math.round(nr ? num(f.n, nr[0], nr[1], nr[2]) : 6), ...(f.free === true || fx || fy ? { free: f.free === true, dx: fx, dy: fy } : {}) }, // only when the division is or has been movable
      ords: (Array.isArray(c.ords) ? c.ords : []).filter(o => o && pick(o.id, H.ordinaries)).slice(0, 4).map(o => { const at = place(o, S), inner = deep && normInner(o); return {
        id: o.id, t: tinct(o.t, 'or'), t2: H.ordinaries[o.id].two ? tinct(o.t2, null) : null, line: pick(o.line, H.lines, 'straight'),
        n: Math.round(num(o.n, 1, H.ordinaries[o.id].max, 1)), dx: at.dx, dy: at.dy, w: num(o.w, 0.4, 2, 1), free: at.free, // w: width relative to the normal width
        ...(o.id === 'label' && Math.round(num(o.pts, 2, 7, 3)) !== 3 ? { pts: Math.round(num(o.pts, 2, 7, 3)) } : {}), // pts: the points of a label, only when not the usual three
        ...(H.ordinaries[o.id].cotised && o.cot && pick(o.cot.style, H.cotises) ? { cot: { style: o.cot.style, t: tinct(o.cot.t, 'or') } } : {}), // cot: the cotises, only when chosen
        ...(patOf(o) && patOf(o) !== 'compony' ? { pat: patOf(o) } : {}), // pat: the pattern in t and t2, only when it is not compony
        ...(inner ? { inner } : {}), ...(deep && o.id === 'escutcheon' && o.over === true ? { over: true } : {}), ...(Number.isFinite(o.z) ? { z: Math.round(num(o.z, 0, 99, 0)) } : {}) }; }), // z: layer, only when chosen
      charges: (Array.isArray(c.charges) ? c.charges : []).map(x => x && pick(x.id, OLD) ? Object.assign({}, x, { id: OLD[x.id] }) : x).filter(x => x && (x.id === 'custom' || pick(x.id, H.charges))).slice(0, 6).map(x => {
        const r = { id: x.id, t: tinct(x.t, 'or'), accent: H.charges[x.id] && H.charges[x.id].details ? tinct(x.accent, 'auto') : 'auto', parts: normParts(x), n: Math.round(num(x.n, 1, 12, 1)),
          place: PLACES.includes(x.place) ? x.place : 'field', arr: ARRS.includes(x.arr) ? x.arr : 'auto',
          scale: num(x.scale, 0.1, 5, 1), flip: !!x.flip, rot: num(x.rot, -180, 180, 0), dx: num(x.dx, -300, 300, 0), dy: num(x.dy, -300, 300, 0),
          // Separate offset for each copy of the charge; null = not moved
          pos: (Array.isArray(x.pos) ? x.pos : []).slice(0, 12).map(p => Array.isArray(p) ? [num(p[0], -300, 300, 0), num(p[1], -300, 300, 0)] : null),
          z: Number.isFinite(x.z) ? Math.round(num(x.z, 0, 99, 0)) : null }; // layer; null = default position
        if (x.id === 'custom') {
          r.svg = H.sanitizeSvg(text(x.svg, 400000)); r.label = text(x.label, 60) || 'egen figur'; r.keep = !!x.keep;
          if (!r.svg) return null;
        }
        return r;
      }).filter(Boolean), ...(c.tight === true ? { tight: true } : {})
    };
  }
  // Before version 2 the charges in the lower quarters of quartered arms were smaller. Arms where something has been placed or resized by hand
  // are marked "tight" and keep that layout, so nothing the user has placed moves. The mark is removed when nothing is placed by hand any longer.
  function keepTight(d) {
    const hand = c => c.charges.some(x => x.dx || x.dy || x.scale !== 1 || x.pos.some(Boolean));
    const mark = h => { if (h.quarter && h.join !== 'pale') fields(h).forEach(k => { if (hand(h[k])) h[k].tight = true; }); fields(h).forEach(k => h[k].ords.forEach(o => { if (o.inner) mark(o.inner); })); };
    mark(d); return d;
  }
  // Turns arbitrary data (JSON import, browser storage) into a valid design.
  function normalize(d) { const r = valid(d); return d.v >= 2 ? r : keepTight(r); }
  function valid(d) {
    if (!d || typeof d !== 'object' || !d.coat) throw new Error(H.T('Filen indeholder ikke et heraldisk design.', 'The file does not contain a heraldic design.'));
    const g = d.gen && typeof d.gen === 'object' ? {
      seed: text(d.gen.seed, 80), period: pick(d.gen.period, H.periods, 'p3'), region: pick(d.gen.region, H.regions, 'nor'),
      theme: pick(d.gen.theme, H.themes, 'any'), complexity: Math.round(num(d.gen.complexity, 1, 3, 2)), kind: text(d.gen.kind, 20) } : null;
    return fromHeart({
      v: 2, name: text(d.name, 80), shape: pick(d.shape, H.shapes, 'heater'), palette: pick(d.palette, H.palettes, 'klar'),
      period: pick(d.period, H.periods, 'p3'), region: pick(d.region, H.regions, 'nor'), pole: d.pole !== false, shade: !!d.shade,
      coat: normCoat(d.coat, true, !d.quarter && H.shapes[pick(d.shape, H.shapes, 'heater')]), quarter: d.quarter ? normCoat(d.quarter, true) : null, crest: normCrest(d.crest), supporters: null, gen: g, ...(d.quarter && d.join === 'pale' ? { join: 'pale' } : {}), ...extra(d, true)
    }, d.heart);
  }

  function history(initial) {
    let past = [], now = clone(initial), future = [];
    return {
      get: () => now,
      set(d) { if (JSON.stringify(d) === JSON.stringify(now)) return; past.push(now); if (past.length > 100) past.shift(); now = clone(d); future = []; },
      undo() { if (past.length) { future.push(now); now = past.pop(); } return now; },
      redo() { if (future.length) { past.push(now); now = future.pop(); } return now; },
      canUndo: () => past.length > 0, canRedo: () => future.length > 0
    };
  }

  // The cotises of an ordinary, or null. Several narrow ordinaries have no room for them, so there they are kept but not shown
  const cot = o => H.ordinaries[o.id].cotised && o.n === 1 && o.cot || null;
  // The pattern of an ordinary in two tinctures, or null
  function patOf(o) { return !o.t2 || !H.ordinaries[o.id].two ? null : o.id !== 'bordure' && typeof o.pat === 'string' && Object.keys(H.patterns).includes(o.pat) ? o.pat : 'compony'; }
  // Changes every tincture of an ordinary with the function r
  function tintOrd(o, r) { o.t = r(o.t); o.t2 = r(o.t2); if (o.cot) o.cot.t = r(o.cot.t); }
  const centralOrd = c => c.ords.find(o => H.ordinaries[o.id].central);
  // The bordure a charge lies on, like the castles of Portugal, or null. Without a bordure the charge is placed as in the field
  const bordureOf = (x, c) => x.place === 'bordure' && c.ords.find(o => o.id === 'bordure' && !o.inner) || null;
  return { clone, coat, ord, charge, design, normalize, history, centralOrd, bordureOf, cot, patOf, tintOrd, holder, at, keys, fields, spread, overs, slots, fieldNos, single, plain, crestOf, crestFor, JOINS, PLACES, ARRS };
})();

// Sanitises imported SVG: only simple drawing elements and harmless attributes get through.
H.sanitizeSvg = function (src) {
  if (!src) return '';
  const doc = new DOMParser().parseFromString(src, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) return '';
  const tags = ['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line'];
  const attrs = ['d', 'points', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'transform',
    'fill', 'fill-rule', 'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap', 'opacity', 'fill-opacity'];
  const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  let shapes = 0;
  function walk(el) {
    const tag = el.nodeName.toLowerCase();
    if (!tags.includes(tag)) return '';
    const a = {};
    for (const at of Array.from(el.attributes)) {
      const n = at.name.toLowerCase();
      if (attrs.includes(n)) a[n] = at.value;
      if (n === 'style') at.value.split(';').forEach(s => { const i = s.indexOf(':'), k = s.slice(0, i).trim(); if (/^(fill|stroke|stroke-width|fill-rule|opacity)$/.test(k)) a[k] = s.slice(i + 1).trim(); });
    }
    const out = Object.keys(a).filter(k => /^[\w\s.,#()%+\-]*$/.test(a[k]) && !/url|script/i.test(a[k])).map(k => ` ${k}="${esc(a[k])}"`).join('');
    const kids = Array.from(el.children).map(walk).join('');
    if (tag === 'svg' || tag === 'g') return kids ? `<g${tag === 'g' ? out : ''}>${kids}</g>` : '';
    shapes++;
    return `<${tag}${out}/>`;
  }
  const inner = Array.from(root.children).map(walk).join('');
  if (!shapes) return '';
  let vb = (root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  if (vb.length !== 4 || vb.some(n => !isFinite(n)) || vb[2] <= 0 || vb[3] <= 0)
    vb = [0, 0, parseFloat(root.getAttribute('width')) || 100, parseFloat(root.getAttribute('height')) || 100];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}">${inner}</svg>`;
};
