// Blazoning: a heraldic description of the design in Danish and English.
window.H = window.H || {};

H.blazon = (function () {
  const M = H.model;
  const NUM = { da: ['', '', 'to', 'tre', 'fire', 'fem', 'seks', 'syv', 'otte', 'ni', 'ti', 'elleve', 'tolv'], en: ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'] };
  const an = w => (/^(?!uni|ewe)[aeiou]|^hour/i.test(w) ? 'an ' : 'a ') + w;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const tin = (t, l) => H.tin(t)[l === 'da' ? 'af' : 'en'];
  const af = (t, l) => (l === 'da' ? 'af ' : '') + tin(t, l);

  let onto = new Map(); // charge -> the charges that belong to it: { x, role }
  function chargeText(c, l, coat, plain) {
    const all = onto.get(c); let s = chargeBase(c, l, coat, plain); if (!all) return s;
    const da = l === 'da', each = c.n > 1, of = r => all.filter(a => a.role === r).map(a => a.x), say = xs => list(xs.map(x => chargeText(each ? Object.assign({}, x, { n: 1 }) : x, l, coat, true)), l);
    of('crown').forEach(x => { s += da ? `, med ${each ? 'kroner' : 'krone'} ${af(x.t, l)}` : ', crowned ' + tin(x.t, l); });
    if (of('hold').length) s += (da ? (each ? ', hver holdende ' : ', holdende ') : (each ? ', each holding ' : ', holding ')) + say(of('hold'));
    const xs = of(null); if (!xs.length) return s;
    const t = say(xs);
    return s + (l === 'da' ? (each ? ', hver belagt med ' : ' belagt med ') : (each ? ' each' : '') + ' charged with ') + t;
  }
  // Finds stacked charges and returns the arms without them
  function unstack(d, key) {
    const c = M.at(d, key), on = H.render.hosts(d, key), role = H.render.roles(d, key), hid = new Set();
    on.forEach((j, i) => { const x = c.charges[i], h = c.charges[j]; if (!h || h.n > 1 && x.n !== h.n) return; hid.add(x); onto.set(h, (onto.get(h) || []).concat({ x, role: role[i] })); });
    return hid.size ? Object.assign({}, c, { charges: c.charges.filter(x => !hid.has(x)) }) : c;
  }
  // Only colours the user has chosen are mentioned. Parts with the same colour are grouped.
  function partText(c, l, D) {
    const by = [], add = (w, t) => { const g = by.find(x => x.t === t && !/^the /.test(x.w[0]) && !/^the /.test(w)); if (g) g.w.push(w); else by.push({ t, w: [w] }); };
    if (D.details && c.accent !== 'auto') add(l === 'da' ? D.blz.da.replace(/^med | af$/g, '') : D.blz.en, c.accent);
    H.partKeys.slice(2).concat('teeth', 'eye').forEach(k => { if (D.parts[k] && c.parts[k]) add(H.partName(c.id, k)[l === 'da' ? 0 : 1], c.parts[k]); });
    return by.length ? (l === 'da' ? ' med ' : ', ') + by.map(g => list(g.w, l) + ' ' + af(g.t, l)).join(', ') : '';
  }
  function chargeBase(c, l, coat, plain) {
    const custom = c.id === 'custom', own = custom && H.ownLabel(c, l), D = custom ? { da: ['', own, own], en: [own, own] } : H.charges[c.id];
    const semy = c.arr === 'semy' && c.place !== 'mark', n = c.place === 'mark' ? 1 : c.n;
    let s = semy ? (l === 'da' ? D.da[2] : D.en[1]) : n === 1 ? (l === 'da' ? (D.da[0] + ' ' + D.da[1]).trim() : an(D.en[0])) : NUM[l][n] + ' ' + (l === 'da' ? D.da[2] : D.en[1]);
    const pos = !plain && n > 1 && !semy ? { col: { da: ' over hinanden', en: ' in pale' }, row: { da: ' ved siden af hinanden', en: ' in fess' }, bend: { da: ' på skrå', en: ' in bend' },
      bends: { da: ' på skrå fra venstre', en: ' in bend sinister' }, chevron: { da: ' stillet som en sparre', en: ' in chevron' }, cross: { da: ' stillet i kors', en: ' in cross' }, saltire: { da: ' stillet i andreaskors', en: ' in saltire' }, circle: { da: ' stillet i kreds', en: ' in annulo' }, orle: { da: ' langs kanten', en: ' in orle' }, orleout: { da: ' langs kanten med toppen udad', en: ' in orle, tops outwards,' } }[c.arr] : null;
    if (l === 'en') { if (pos) s += pos.en; if (c.flip && !custom && (D.cat === 'dyr' || D.cat === 'fabel')) s += ' contourné'; s += ' ' + tin(c.t, l); }
    else { if (c.flip && !custom && (D.cat === 'dyr' || D.cat === 'fabel')) s += n === 1 && !semy ? ' vendt mod venstre' : ' vendte mod venstre'; s += ' ' + af(c.t, l); if (pos) s += pos.da; }
    if (!custom) s += partText(c, l, D);
    return s;
  }
  // Arms in an inescutcheon are put in parentheses so they are not mixed up with the rest
  let whole = null; // the design being described
  const nos = (h, k, l) => k === 'point' ? l === 'da' ? 'i en buet spids i skjoldfoden' : 'enté en point' : M.fieldNos(h, k).join(l === 'da' ? ' og ' : ' and ');
  function innerText(o, l, at) {
    const say = k => coatText(unstack(whole, at + k), l, at + k), da = l === 'da', O = H.ordinaries[o.id], q = o.inner.join === 'quarter';
    const body = !o.inner.quarter ? say('coat') : (da ? (q ? 'firdelt, ' : 'kløvet, ') : q ? 'quarterly, ' : 'impaled, ') + M.fields(o.inner).map(k => `${nos(o.inner, k, l)}: ${say(k)}`).join('; ');
    return `${da ? O.da[0] + ' ' + O.da[1] : an(O.en[0])} (${body})`;
  }
  // The cotises. Those of a pale are called endorses in English
  function cotText(o, l) {
    const c = M.cot(o); if (!c) return ''; const potent = c.style === 'potent';
    return l === 'da' ? ` ledsaget af to ${potent ? 'krykkeformede' : 'smalle'} lister ${af(c.t, l)}` : ` ${o.id === 'pale' ? 'endorsed' : 'cotised'} ${potent ? H.cotises.potent.en + ' ' : ''}${tin(c.t, l)}`;
  }
  const ordText = (o, l, at) => ordOnly(o, l, at) + cotText(o, l);
  function ordOnly(o, l, at) {
    if (o.inner && at) return innerText(o, l, at);
    const O = H.ordinaries[o.id], line = O.lines && o.line !== 'straight' ? H.lines[o.line][l] : '', pat = H.patterns[M.patOf(o)], two = pat ? { da: `${o.n > 1 ? pat.das : pat.da} af ${tin(o.t, l)} og ${tin(o.t2, l)}`, en: `${pat.en} ${tin(o.t, l)} and ${tin(o.t2, l)}` }[l] : af(o.t, l);
    if (o.pts && o.pts !== 3) return l === 'da' ? `en turnerkrave med ${NUM.da[o.pts]} flige ${two}` : `a label of ${NUM.en[o.pts]} points ${two}`;
    if (l === 'da') return (o.n > 1 ? NUM.da[o.n] + (line ? ` ${line.replace(/(et|ede)$/, 'ede')}` : '') + ' ' + O.da[2] : O.da[0] + (line ? ' ' + line : '') + ' ' + O.da[1]) + ' ' + two;
    return (o.n > 1 ? NUM.en[o.n] + ' ' + O.en[1] : an(O.en[0])) + (line ? ' ' + line : '') + ' ' + two;
  }
  function list(xs, l) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + (l === 'da' ? ' og ' : ' and ') + xs[xs.length - 1]; }

  // Single charges that are alike are counted together: four furisons turned each their own way are still "four furisons"
  function together(xs) {
    const like = x => JSON.stringify([x.id, x.t, x.accent, x.parts, x.flip]), one = x => x.n === 1 && x.id !== 'custom' && !onto.has(x), r = [];
    xs.forEach(x => { const i = one(x) ? r.findIndex(y => y.one && y.n < 12 && like(y) === like(x)) : -1; if (i < 0) r.push(one(x) ? Object.assign({}, x, { one: true }) : x); else r[i] = Object.assign({}, r[i], { n: r[i].n + 1, arr: 'auto' }); });
    return r;
  }

  function coatText(c, l, key) {
    const F = c.field, D = H.divisions[F.div], da = l === 'da', parts = [];
    let head, striped = null;
    if (F.div === 'plain' || F.div === 'fretty') head = da ? 'I ' + H.tin(F.t[0]).felt : tin(F.t[0], l);
    else if (D.n && F.n % 2) { // an odd number of stripes is blazoned as pales or bars
      const id = { paly: 'pale', barry: 'fess', bendy: 'bend' }[F.div], k = (F.n - 1) / 2, O = H.ordinaries[id];
      head = da ? 'I ' + H.tin(F.t[0]).felt : tin(F.t[0], l);
      striped = k === 1 ? ordText(M.ord(id, F.t[1]), l) : `${NUM[l][k]} ${da ? O.da[2] : O.en[1]} ${af(F.t[1], l)}`;
    } else {
      const line = D.lines && F.line !== 'straight' ? ' ' + H.lines[F.line][l] : '';
      if (D.three) { const ts = H.rules.fieldT(c).map(t => tin(t, l)); head = da ? `${D.bda}${line} af ${list(ts, l)}` : `${D.en}${line} ${list(ts, l)}`; }
      else head = da ? `${D.bda}${line}${D.n ? ' i ' + NUM.da[F.n] : ''} af ${tin(F.t[0], l)} og ${tin(F.t[1], l)}` : `${D.en}${D.n ? ' of ' + NUM.en[F.n] : ''}${line} ${tin(F.t[0], l)} and ${tin(F.t[1], l)}`;
    }
    const semy = c.charges.filter(x => x.arr === 'semy' && x.place !== 'mark'), rest = c.charges.filter(x => !semy.includes(x)), main = M.centralOrd(c), chief = c.ords.find(o => o.id === 'chief');
    if (semy.length) head += (da ? ' overstrøet med ' : ', semy of ') + list(semy.map(x => chargeText(x, l, c)), l);
    if (striped) parts.push(striped);
    if (F.div === 'fretty') parts.push(da ? 'gitterværk ' + af(F.t[1], l) : 'fretty ' + tin(F.t[1], l));
    const at = p => rest.filter(x => x.place === p), T = xs => list(together(xs).map(x => chargeText(x, l, c)), l);
    let field = at('field'), onOrd = at('ord'), onChief = at('chief'), over = at('over'); const onEdge = at('bordure').filter(x => M.bordureOf(x, c)); field = field.concat(at('bordure').filter(x => !onEdge.includes(x)));
    if (!main) { field = field.concat(onOrd); onOrd = []; }
    if (!chief) { field = field.concat(onChief); onChief = []; }
    if (!main && !field.length && !c.ords.some(o => o.id === 'chains')) { field = over; over = []; }
    if (main) {
      const solo = field.length === 1 && field[0].n === 1; let s = da ? ordOnly(main, l) : ordText(main, l);
      if (da) {
        if (onOrd.length) s += ' belagt med ' + T(onOrd); const cot = cotText(main, l); if (cot) s += (onOrd.length ? ',' : '') + cot; // last, so the charges are not read as lying on the cotises
        if (field.length) s += (solo ? cot ? ' og af ' : ', ledsaget af ' : onOrd.length || cot ? ', mellem ' : ' mellem ') + T(field);
      } else {
        if (field.length) s += (solo ? ' accompanied by ' : ' between ') + T(field);
        if (onOrd.length) s = 'on ' + s + (field.length ? ', ' : ' ') + T(onOrd);
      }
      parts.push(s);
    } else together(field).forEach(x => parts.push(chargeText(x, l, c)));
    c.ords.filter(o => o !== main && o !== chief && o.id !== 'label' && !(o.over && M.spread(whole) && !key.includes('/'))).forEach(o => { const s = ordText(o, l, `${key}/${c.ords.indexOf(o)}/`), on = o.id === 'bordure' && !o.inner && onEdge.length ? T(onEdge.map(x => Object.assign({}, x, { arr: 'auto' }))) : ''; parts.push(!on ? s : da ? s + ' belagt med ' + on : 'on ' + s + ' ' + on); });
    if (chief) parts.push(onChief.length ? (da ? `${ordText(chief, l)} belagt med ${T(onChief)}` : `on ${ordText(chief, l)} ${T(onChief)}`) : ordText(chief, l));
    c.ords.filter(o => o.id === 'label').forEach(o => parts.push(ordText(o, l)));
    over.forEach(x => parts.push((da ? 'over det hele ' : 'over all ') + chargeText(x, l, c)));
    at('mark').forEach(x => parts.push(chargeText(x, l, c) + (da ? ' som brisure' : ' for difference')));
    if (!parts.length) return cap(head);
    return cap(head) + (da && F.div === 'plain' && !semy.length ? ' ' : ', ') + parts.join(', ');
  }
  // The helm and what is on it come after the shield. The torse is named with the metal first, as is customary
  function crestText(d, l) {
    const c = M.crestOf(d); if (!c) return ''; onto = new Map(); const what = chargeText(M.charge(c.id, c.t), l, d.coat, true), [out, lining] = c.m;
    return l === 'da' ? ` Hjelmtegn: på en vulst af ${tin(lining, l)} og ${tin(out, l)} ${what}. Hjelmklæde af ${tin(out, l)}, foret med ${tin(lining, l)}.` : ` Crest: on a torse ${tin(lining, l)} and ${tin(out, l)}, ${what}. Mantling ${tin(out, l)} doubled ${tin(lining, l)}.`;
  }
  const text = (d, l) => shieldText(d, l) + crestText(d, l);
  function shieldText(d, l) {
    onto = new Map(); whole = d; d = Object.assign({}, d, Object.fromEntries(M.fields(d).map(k => [k, unstack(d, k)])));
    if (H.shapes[d.shape].bare) { const s = d.coat.charges.filter(c => c.arr !== 'semy').map(c => chargeText(c, l, d.coat)); return s.length ? cap(list(s, l)) + '.' : (l === 'da' ? 'Ingen figur valgt.' : 'No charge.'); }
    const on = list(M.overs(whole).map(({ key, i, o }) => ordText(o, l, `${key}/${i}/`)), l), over = !on ? '' : l === 'da' ? ` Over det hele ${on}.` : `; over all ${on}`;
    if (!d.quarter) { const main = coatText(d.coat, l, 'coat'), base = d.point && `: ${coatText(d.point, l, 'point')}`; return l === 'da' ? main + '.' + (base ? ` ${cap(nos(d, 'point', l))}${base}.` : '') + over : main + (base ? '; ' + nos(d, 'point', l) + base : '') + over + '.'; }
    const pale = d.join === 'pale', xs = M.fields(d).map(k => `${l === 'da' ? cap(nos(d, k, l)) : nos(d, k, l)}: ${coatText(d[k], l, k)}`); return l === 'da' ? `${pale ? 'Kløvet' : 'Firdelt'}. ${xs.join('. ')}.${over}` : `${pale ? 'Impaled' : 'Quarterly'}, ${xs.join('; ')}${over}.`;
  }
  return { da: d => text(d, 'da'), en: d => text(d, 'en'), now: d => text(d, H.lang.get()) }; // now: in the selected language
})();
