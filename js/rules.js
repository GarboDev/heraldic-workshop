// Heraldic rules. The only place the rules exist; suggestions and the generator ask here.
// sev: 3 = breach of a rule, 2 = warning, 1 = remark
// text: the full explanation. short: a plain version shown in its place; the full one is then behind the information icon.
window.H = window.H || {};

H.rules = (function () {
  const M = H.model, T = H.T, tr = H.tr, FIELD = () => T('feltet', 'the field');
  const COMMON = ['or', 'argent', 'gules', 'azure', 'sable', 'vert'];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const chName = c => c.id === 'custom' ? H.ownLabel(c) : H.noun(H.charges[c.id], 1);
  const ordName = o => o.pts ? T('turnerkrave', 'label') : H.noun(H.ordinaries[o.id], 1); // the English name of the label counts three points
  const fieldT = c => H.divisions[c.field.div].three ? [c.field.t[0], c.field.t[1], c.field.t[2] || 'argent'] : H.divisions[c.field.div].two ? c.field.t.slice(0, 2) : [c.field.t[0]];

  // The relation between a tincture and what it lies on: null | same | vanish | metal | colour
  function clash(top, unders) {
    if (unders.length === 1 && unders[0] === top) return 'same';
    if (unders.length > 1 && unders.includes(top)) return 'vanish';
    const k = H.tin(top).kind;
    if (k === 'fur' || k === 'free' || unders.some(u => H.tin(u).kind === 'fur')) return null; // furs are neutral
    if (unders.some(u => H.tin(u).kind === 'free')) return null; // for free colours only the contrast is checked
    return unders.every(u => H.tin(u).kind === k) ? k : null; // a divided field with both metal and colour is neutral
  }
  function under(ch, coat, host) {
    if (host && !host.keep) return { t: [host.t], name: T('figuren ', 'the ') + chName(host) };
    const main = M.centralOrd(coat), chief = coat.ords.find(o => o.id === 'chief');
    if (ch.place === 'ord' && main) return { t: [main.t].concat(main.t2 || []), name: T('', 'the ') + ordName(main) };
    if (ch.place === 'chief' && chief) return { t: [chief.t].concat(chief.t2 || []), name: T('skjoldhovedet', 'the chief') };
    const edge = M.bordureOf(ch, coat); if (edge) return { t: [edge.t].concat(edge.t2 || []), name: T('', 'the ') + ordName(edge) };
    const chains = ch.place === 'over' && ch.n === 1 && coat.ords.find(o => o.id === 'chains'); if (chains) return { t: [chains.t], name: T('kæderne', 'the chains') }; // like the emerald of Navarre, in the middle where the arms meet
    return { t: fieldT(coat), name: FIELD() };
  }

  // All parts with a starting year, so anachronisms can be found together.
  function dated(d) {
    const pre = H.periods[d.period].pre, r = [];
    const put = (name, def, part, key, i) => r.push({ name, from: def.from, to: def.to || 9999, part, key, i });
    put(tr(H.shapes[d.shape].da), H.shapes[d.shape], 'shape');
    const crest = M.crestOf(d); if (crest) { put(T('Hjelm med hjelmtegn', 'Helm and crest'), H.charges.helm, 'crest'); put(T('Hjelmtegnet ', 'The crest ') + H.noun(H.charges[crest.id], 1), H.charges[crest.id], 'crest'); }
    coatsOf(d).forEach(({ key, c }) => {
      put(tr(H.divisions[c.field.div].da), H.divisions[c.field.div], 'div', key);
      if (H.divisions[c.field.div].lines) put(T('Delelinjen', 'The line') + ' "' + tr(H.lines[c.field.line].da) + '"', H.lines[c.field.line], 'fline', key);
      c.ords.forEach((o, i) => { put(cap(ordName(o)), H.ordinaries[o.id], 'ord', key, i); if (H.ordinaries[o.id].lines) put(T('Delelinjen', 'The line') + ' "' + tr(H.lines[o.line].da) + '"', H.lines[o.line], 'oline', key, i); if (M.cot(o)) put(T('Ledsagende lister', 'Cotising'), H.cotises[o.cot.style], 'cot', key, i); });
      c.charges.forEach((x, i) => { if (x.id !== 'custom') put(cap(chName(x)), H.charges[x.id], 'charge', key, i); });
      const seen = new Set();
      const tin = (t, set) => { if (!H.isFree(t) && !seen.has(t) && (!pre || H.tin(t).kind === 'fur')) { seen.add(t); r.push({ name: T('Tinkturen ', 'The tincture ') + H.tn(t), from: H.tin(t).from, to: 9999, part: 'tinct', key, t }); } };
      fieldT(c).forEach(tin); c.ords.flatMap(ordTints).forEach(tin); c.charges.forEach(x => tin(x.t));
    });
    return r;
  }
  // All coats of arms in the design, including those in inescutcheons. They are judged separately.
  const coatsOf = d => M.keys(d).filter(k => !k.includes('/') || !H.shapes[d.shape].bare).map(key => ({ key, c: M.at(d, key), name: partName(d, key) }));
  function partName(d, key) {
    const h = M.holder(d, key), nos = M.fieldNos(h, key), side = key.split('/').pop() === 'point' ? T('feltet i skjoldfoden', 'field in the base') : !h.quarter ? '' : h.join === 'pale' ? (nos[0] === 1 ? T('venstre halvdel', 'left half') : T('højre halvdel', 'right half')) : T('felt ', nos.length > 1 ? 'quarters ' : 'quarter ') + nos.join(T(' og ', ' and '));
    return key.includes('/') ? `${T('Hjerteskjoldet', 'Inescutcheon')}${side && ', ' + side}: ` : side && cap(side) + ': ';
  }
  // The colours of an ordinary. A shield with its own arms has no colour of its own.
  const ordTints = o => o.inner ? [] : [o.t].concat(o.t2 || [], M.cot(o) ? o.cot.t : []);
  function fits(def, period) { const p = H.periods[period]; return def.from < p.end && (def.to || 9999) > p.start; }

  // Replaces a tincture everywhere in a coat of arms
  function retint(c, from, to) {
    const r = v => v === from ? to : v; c.field.t = c.field.t.map(r); c.ords.forEach(o => M.tintOrd(o, r));
    c.charges.forEach(q => { q.t = r(q.t); q.accent = r(q.accent); Object.keys(q.parts || {}).forEach(k => { q.parts[k] = r(q.parts[k]); }); });
  }
  function change(d, fn) { const n = M.clone(d); fn(n); return n; }
  // Best replacement: fewest breaches, preferably a tincture already in use or typical of the region.
  function bestTincture(d, set, avoid) {
    const reg = H.regions[d.region].t, used = new Set(coatsOf(d).flatMap(({ c }) => [...fieldT(c), ...c.ords.flatMap(ordTints), ...c.charges.map(x => x.t)]));
    let best = null;
    COMMON.filter(t => t !== avoid).forEach(t => {
      const n = change(d, x => set(x, t)), s = score(n) - (reg[t] || 0) * 0.02 - (used.has(t) ? 0.05 : 0);
      if (!best || s < best.s) best = { s, t, n };
    });
    return best;
  }

  function check(d, opts) {
    const quick = opts && opts.quick, out = [], P = H.periods[d.period], S = H.shapes[d.shape];
    const add = (code, sev, title, text, fixes, short) => out.push({ code, sev, title, text, short, fixes: quick || !fixes ? [] : fixes().filter(Boolean) });
    const recolour = (label, set, avoid) => { const b = bestTincture(d, set, avoid); return b && score(b.n) < score(d) ? { label: `${label} ${H.tn(b.t)}`, design: b.n } : null; };

    if (P.pre) add('pre', 1, T('Fri rekonstruktion', 'Free reconstruction'), tr(P.note), null, T('Ingen faste regler endnu', 'No fixed rules yet'));

    coatsOf(d).forEach(({ key, c, name }) => {
      const ft = fieldT(c), main = M.centralOrd(c);
      if (S.bare) return; // a free-standing charge has no field to conflict with
      if (ft.length === 2 && ft[0] === ft[1]) add('field-same', 3, name + T('Inddelingen kan ikke ses', 'The division cannot be seen'), T('Begge dele af feltet er', 'Both parts of the field are') + ` ${H.tn(ft[0])}.`, () => [recolour(T('Skift anden del til', 'Change the second part to'), (n, t) => { M.at(n, key).field.t[1] = t; }, ft[0])]);
      // Three parts: only neighbours must differ. In a tierced per pall field all three touch each other
      const same = ft.length === 3 && [[0, 1], [1, 2], ...(c.field.div === 'tierpall' ? [[0, 2]] : [])].find(([a, b]) => ft[a] === ft[b]);
      if (same) add('field-same', 3, name + T('Inddelingen kan ikke ses', 'The division cannot be seen'), T('To dele af feltet ved siden af hinanden er', 'Two neighbouring parts of the field are') + ` ${H.tn(ft[same[0]])}.`, () => [recolour(same[1] === 1 ? T('Skift anden del til', 'Change the second part to') : T('Skift tredje del til', 'Change the third part to'), (n, t) => { M.at(n, key).field.t[same[1]] = t; }, ft[same[1]])]);

      const verdict = (code, k, top, unders, what, where, soft, set) => {
        const What = T(cap(what), 'The ' + what), ruleTitle = k === 'metal' ? T('Metal på metal', 'Metal on metal') : T('Farve på farve', 'Colour on colour'), base = unders.map(u => H.tn(u, 'af')).join(T(' og ', ' and '));
        const fixes = () => [recolour(T(`Skift ${what} til`, `Change the ${what} to`), (n, t) => set(M.at(n, key), t), top), where === FIELD() ? recolour(T('Skift feltet til', 'Change the field to'), (n, t) => { M.at(n, key).field.t[0] = t; }, unders[0]) : null];
        const pair = T(`${What} på ${where}`, `${cap(what)} on ${where.replace(/^the /, '')}`), both = pair + (k === 'metal' ? T(': begge guld eller sølv', ': both gold or silver') : T(': begge farver', ': both colours'));
        if (k === 'same') add(code + '-same', 3, name + What + T(' forsvinder', ' disappears'), T(`${What} og ${where} har samme tinktur`, `${What} and ${where} have the same tincture`) + ` (${H.tn(top)}).`, fixes, pair + T(': samme farve', ': same colour'));
        else if (k === 'vanish') add(code + '-vanish', 2, name + What + T(' forsvinder delvist', ' partly disappears'), cap(H.tn(top)) + T(' findes også i det delte felt, så en del af motivet kan ikke skelnes.', ' is also in the divided field, so part of the design cannot be made out.'), fixes, T('Samme farve som en del af feltet', 'Same colour as part of the field'));
        else if (k && soft) add(code + '-lax', 1, name + ruleTitle, T(`${What} er ${H.tn(top)} på ${where} af ${base}. For denne type blev reglen ofte håndhævet mildere.`, `${What} is ${H.tn(top)} on ${where} (${base}). For this type the rule was often applied more leniently.`), fixes, both + T(' (ofte accepteret)', ' (often accepted)'));
        else if (k && P.pre) return; // the rule did not exist yet
        else if (k) add(code + '-rule', 3, name + ruleTitle, T(`${What} er ${H.tn(top)} og ligger på ${where} af ${base}. Farvereglen kræver metal på farve eller farve på metal, så våbnet kan genkendes på afstand.`, `${What} is ${H.tn(top)} and lies on ${where} (${base}). The rule of tincture requires metal on colour or colour on metal, so that the arms can be recognised from a distance.`), fixes, both);
        else if (Math.min(...unders.map(u => H.contrast(H.hex(top, d.palette), H.hex(u, d.palette)))) < 1.6) add(code + '-weak', unders.length > 1 ? 1 : 2, name + T('Svag læsbarhed', 'Poor legibility'), T(`${What} (${H.tn(top)}) står svagt mod ${where} af ${base}.`, `${What} (${H.tn(top)}) stands out poorly against ${where} (${base}).`), fixes, pair + T(': for ens farver', ': colours too similar'));
      };
      if (c.field.div === 'fretty' && ft[0] !== ft[1]) verdict('fret', clash(ft[1], [ft[0]]), ft[1], [ft[0]], T('gitterværket', 'fretwork'), FIELD(), false, (n, t) => { n.field.t[1] = t; });
      c.ords.forEach((o, i) => {
        if (o.inner || o.over && M.spread(d)) return; // complete arms are exempt from the rule of tincture, as with quartering, and an inescutcheon over all does not lie on this field alone
        if (o.t2) {
          const edge = o.id === 'bordure', gone = !edge && ft.length === 1 && [o.t2, o.t].find(t => t === ft[0]);
          if (o.t === o.t2) add('ord-same', 3, name + (edge ? T('Borten er ensfarvet', 'The bordure is a single colour') : T('Mønstret kan ikke ses', 'The pattern cannot be seen')), edge ? T('De to tinkturer i borten er ens.', 'The two tinctures in the bordure are the same.') : T('De to tinkturer er ens.', 'The two tinctures are the same.') + ` (${cap(ordName(o))})`, () => [recolour(T('Skift den ene til', 'Change one of them to'), (n, t) => { M.at(n, key).ords[i].t2 = t; }, o.t)]);
          else if (gone) add('ord-vanish', 2, name + cap(ordName(o)) + T(': en del forsvinder', ': part of it disappears'), cap(H.tn(gone)) + T(' er også feltets farve, så stykkerne ser ud som huller.', ' is also the colour of the field, so the pieces look like gaps.'), () => [recolour(T('Skift den ene til', 'Change one of them to'), (n, t) => { M.at(n, key).ords[i][gone === o.t2 ? 't2' : 't'] = t; }, gone)], T('Samme farve som feltet', 'Same colour as the field'));
        } else verdict('ord', clash(o.t, ft), o.t, ft, ordName(o), FIELD(), H.ordinaries[o.id].lax, (n, t) => { n.ords[i].t = t; });
        if (M.cot(o)) verdict('cot', clash(o.cot.t, ft), o.cot.t, ft, T('ledsagende lister', 'cotising'), FIELD(), false, (n, t) => { n.ords[i].cot.t = t; });
      });
      const on = H.render.hosts(d, key), role = H.render.roles(d, key); // crowns and weapons in the paws belong to the animal and are exempt from the rule of tincture
      c.charges.forEach((x, i) => {
        const u = under(x, c, c.charges[on[i]]), k = clash(x.t, u.t);
        if (x.keep && x.id === 'custom' || role[i]) return;
        const mount = x.t === 'vert' && ['trimount', 'sixmount'].includes(x.id); // a green mount is the ground, and is judged as mildly as a base
        verdict('charge', x.place === 'mark' && k !== 'same' ? null : k, x.t, u.t, chName(x), u.name, x.place === 'mark' || mount, (n, t) => { n.charges[i].t = t; });
        if (x.place === 'ord' && main && main.n > 1) add('ord-room', 2, name + T('Ingen plads til figurerne', 'No room for the charges'), T(`Figurer kan kun stå på en enkelt ${ordName(main)}, ikke på flere smalle.`, `Charges can only be placed on a single ${ordName(main)}, not on several narrow ones.`), () => [{ label: T('Brug kun én', 'Use only one'), design: change(d, n => { M.centralOrd(M.at(n, key)).n = 1; }) }], T('Kun plads på en enkelt, bred', 'Only fits on a single, wide one'));
        if (x.n > 9 && x.arr !== 'semy' && !M.bordureOf(x, c)) add('many', 1, name + T('Mange små figurer', 'Many small charges'), x.n + T(' figurer bliver små og svære at tælle på afstand.', ' charges become small and hard to count from a distance.'), () => [{ label: T('Strø dem over feltet', 'Strew them over the field'), design: change(d, n => { M.at(n, key).charges[i].arr = 'semy'; }) }], T('Svære at se på afstand', 'Hard to see from a distance'));
      });

      const free = [...new Set([...fieldT(c), ...c.ords.flatMap(ordTints), ...c.charges.flatMap(x => [x.t, x.accent, ...Object.values(x.parts || {})])])].filter(H.isFree);
      if (free.length) add('free', 1, name + T('Frie farver', 'Free colours'), cap(free.map(t => H.tn(t)).join(', ')) + T(' hører ikke til de klassiske tinkturer. Farvereglen gælder derfor ikke her, men motivet skal stadig kunne skelnes.', free.length > 1 ? ' are not among the classic tinctures. The rule of tincture therefore does not apply here, but the design must still be easy to make out.' : ' is not one of the classic tinctures. The rule of tincture therefore does not apply here, but the design must still be easy to make out.'), () => free.slice(0, 3).map(t => { const k = H.nearest(t); return { label: `${T('Skift', 'Change')} ${H.tn(t)} ${T('til', 'to')} ${H.tn(k)}`, design: change(d, n => retint(M.at(n, key), t, k)) }; }), T('Uden for de klassiske farver', 'Outside the classic colours'));
      const tin = new Set([...ft, ...c.ords.flatMap(ordTints), ...c.charges.filter((x, i) => !role[i]).map(x => x.t)]);
      if (tin.size > 4) add('tinctures', 2, name + T('Mange tinkturer', 'Many tinctures'), T(`Våbnet bruger ${tin.size} tinkturer. To eller tre er det typiske og det tydeligste.`, `The arms use ${tin.size} tinctures. Two or three are typical and the clearest.`), null, T('Bedst med 2-3 farver', 'Best with 2-3 colours'));
      if (c.ords.filter(o => H.ordinaries[o.id].central).length > 1) add('central', 1, name + T('Flere heroldsbilleder i midten', 'Several ordinaries in the middle'), T('De ligger oven på hinanden og gør våbnet tungt at læse.', 'They lie on top of each other and make the arms hard to read.'), () => [{ label: T('Behold kun det første', 'Keep only the first'), design: change(d, n => { const f = M.centralOrd(M.at(n, key)); M.at(n, key).ords = M.at(n, key).ords.filter(o => !H.ordinaries[o.id].central || o === f); }) }], T('Ligger oven på hinanden', 'They overlap'));
      const kinds = new Set(c.charges.map((x, i) => x.place === 'mark' || role[i] ? '' : x.id === 'custom' ? x.id + i : x.id).filter(Boolean)).size, max = P.maxCharges || 2;
      if (kinds > max) add('kinds', kinds > max + 1 ? 2 : 1, name + T('Mange slags figurer', 'Many kinds of charges'), T(`${kinds} slags figurer er meget for ${P.short}. Dengang var ${max} ${max === 1 ? 'slags' : 'forskellige'} mere typisk.`, `${kinds} kinds of charges is a lot for ${P.short}. In that period ${max} ${max === 1 ? 'kind was' : 'different kinds were'} more typical.`), null, T(`Typisk for perioden: ${max}`, `Typical for the period: ${max}`));
    });

    // Time and place
    dated(d).forEach(x => {
      if (x.from >= P.end) add('early', 2, x.name + T(' er for ny', ': too recent'), T(`Kendes tidligst omkring ${x.from}, men designet er sat til ${P.short}.`, `First known around ${x.from}, but the design is set to ${P.short}.`), () => [laterPeriod(d), swap(d, x)], T(`Fra omkring ${x.from}`, `From around ${x.from}`));
      else if (x.to <= P.start) add('late', 1, x.name + T(' er gammeldags', ': old-fashioned'), T('Var mest i brug før', 'Mostly used before') + ` ${x.to}.`, () => [swap(d, x)], T('Mest før ', 'Mostly before ') + x.to);
    });
    if (d.quarter && P.pre) add('early', 2, d.join === 'pale' ? T('To våben side om side er for nyt', 'Impaled arms: too recent') : T('Firdelte våben er for nye', 'Quartered arms: too recent'), T('At samle to våben i ét skjold bliver først skik i 1200-tallet.', 'Combining two coats of arms on one shield only became customary in the 13th century.'), () => [laterPeriod(d), { label: T('Brug kun ét våben', 'Use only one coat of arms'), design: change(d, M.single) }], T('Fra 1200-tallet', 'From the 13th century'));
    if (S.regions && !S.regions.includes(d.region)) add('region', 1, tr(S.da) + T(' er sjælden her', ': rare here'), T('Formen forbindes mest med', 'The shape is mostly associated with') + ` ${S.regions.map(r => tr(H.regions[r].da)).join(', ')}.`, () => [swap(d, { part: 'shape', name: tr(S.da) })], T('Mest ', 'Mostly ') + S.regions.map(r => tr(H.regions[r].da)).join(', '));
    coatsOf(d).forEach(({ c, name }) => c.ords.forEach(o => { const r = H.ordinaries[o.id].regions; if (r && !r.includes(d.region)) add('region', 1, name + cap(ordName(o)) + T(' er sjælden her', ': rare here'), T('Forbindes især med Skotland og England.', 'Mainly associated with Scotland and England.'), null, T('Mest Skotland og England', 'Mostly Scotland and England')); }));
    return out.sort((a, b) => b.sev - a.sev);
  }

  function laterPeriod(d) {
    const from = Math.max(...dated(d).map(x => x.from), d.quarter ? 1230 : 0), p = Object.keys(H.periods).find(k => H.periods[k].end > from);
    return p && p !== d.period ? { label: T('Skift periode til ', 'Change period to ') + H.periods[p].short, design: change(d, n => { n.period = p; }) } : null;
  }
  function swap(d, x) {
    if (x.part === 'shape') {
      const cat = H.shapes[d.shape].cat, ok = k => fits(H.shapes[k], d.period) && k !== d.shape, ks = Object.keys(H.shapes).filter(k => ok(k) && H.shapes[k].cat === cat);
      const k = ks.find(k => (H.shapes[k].regions || []).includes(d.region)) || ks.find(k => !H.shapes[k].regions);
      return k ? { label: T('Skift til ', 'Change to ') + tr(H.shapes[k].da).toLowerCase(), design: change(d, n => { n.shape = k; }) } : null;
    }
    if (x.part === 'crest') return { label: T('Fjern hjelm og hjelmtegn', 'Remove the helm and crest'), design: change(d, n => { n.crest = null; }) };
    if (x.part === 'div') return { label: T('Brug ensfarvet felt', 'Use a plain field'), design: change(d, n => { M.at(n, x.key).field.div = 'plain'; }) };
    if (x.part === 'fline') return { label: T('Brug lige linje', 'Use a straight line'), design: change(d, n => { M.at(n, x.key).field.line = 'straight'; }) };
    if (x.part === 'oline') return { label: T('Brug lige linje', 'Use a straight line'), design: change(d, n => { M.at(n, x.key).ords[x.i].line = 'straight'; }) };
    if (x.part === 'cot') return { label: T('Fjern listerne', 'Remove the cotises'), design: change(d, n => { delete M.at(n, x.key).ords[x.i].cot; }) };
    if (x.part === 'ord') return { label: T('Fjern', 'Remove'), design: change(d, n => { M.at(n, x.key).ords.splice(x.i, 1); }) };
    if (x.part === 'charge') return { label: T('Fjern', 'Remove'), design: change(d, n => { H.render.remove(n, x.key, [x.i]); }) };
    if (x.part === 'tinct') {
      const put = (n, t) => { const c = M.at(n, x.key), r = v => v === x.t ? t : v; c.field.t = c.field.t.map(r); c.ords.forEach(o => M.tintOrd(o, r)); c.charges.forEach(q => { q.t = r(q.t); }); };
      const b = bestTincture(d, put, x.t); return b ? { label: T('Skift til ', 'Change to ') + H.tn(b.t), design: b.n } : null;
    }
    return null;
  }

  const W = { 1: 1, 2: 10, 3: 100 };
  const score = d => check(d, { quick: true }).reduce((s, r) => s + (r.code === 'pre' ? 0 : W[r.sev]), 0);
  return { check, score, clash, fits, fieldT, COMMON };
})();
