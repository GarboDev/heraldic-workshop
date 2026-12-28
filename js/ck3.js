// TEST: writes a design as text for the coat of arms designer in Crusader Kings III ("Paste from Clipboard").
// The game only knows its own emblems, so our charges are replaced by the nearest ones in js/data/ck3-emblems.js.
// With the mod "Patrum Scuta - Emblem overhaul" there are more to choose from, in js/data/ck3-emblems-ps.js; whatever it lacks is still taken from the game.
// How the game draws an emblem (from its shader coat_of_arms_textured_emblem.fxh): the texture is mirrored if the scale is negative, turned, scaled and
// then moved so its centre lies at `position`. 0-1 is the whole arms. Because it is turned before it is scaled, only evenly scaled emblems can be turned.
window.H = window.H || {};

H.ck3 = (function () {
  // The shield in the game: a square, where the lower corners are cut off by the frame. Measured from house_frame_03_mask.dds
  const SHIELD = { cat: 'shield', w: 200, h: 200, area: [28, 16, 144, 140], d: 'M10 0H190V110C190 150 150 180 100 198C50 180 10 150 10 110Z' };
  // The game's own names, so the arms match the rest of the game and the colours are marked in its palette
  const NAMES = { or: 'yellow', argent: 'white', gules: 'red', azure: 'blue', sable: 'black', vert: 'green', purpure: 'purple', sanguine: 'red_dark', tenne: 'orange', brown: 'rgb { 138 90 52 }' };
  const colour = t => { const d = H.tin(t); return d.kind === 'free' ? `rgb { ${[1, 3, 5].map(i => parseInt(t.slice(i, i + 2), 16)).join(' ')} }` : NAMES[d.base || t]; };
  const PARTS = { eye: 'eyes', teeth: 'teeth', horn: 'horns', claws: 'claws', beak: 'beak', tongue: 'tongue', legs: 'legs', hoof: 'hooves', comb: 'comb', collar: 'collar', crown: 'crown', axe: 'axe', ring: 'ring' };
  // The game has ermine and vair. Counter-vair and potent become vair, and Kürsch plain brown; write() reports it
  const isFur = t => H.tin(t).kind === 'fur' && t !== 'kursch', isVair = t => isFur(t) && H.tin(t).spot === 'azure';

  // Striped emblems with a line. [middle of the first stripe in the second colour, height of two stripes, how many pairs one copy covers], measured in the textures
  const WAVES = { barry_undy: [0.285, 0.3, 3], paly_undy: [0.293, 0.27, 3], barry_indented: [0.418, 0.359, 2] };
  const BENDLET = 0.145; // the height of the band in ce_bendlet

  // Returns the text and what could not be shown exactly, as names in the chosen language: missing (left out), rough (replaced or simplified),
  // colours (details that get another colour) and game (what the game always decides itself)
  // ps: also use the emblems from Patrum Scuta
  function write(design, ps) {
    const EMBLEMS = ps ? Object.assign({}, H.ck3Emblems, H.ck3PsEmblems) : H.ck3Emblems, CHARGES = ps ? Object.assign({}, H.ck3Charges, H.ck3PsCharges) : H.ck3Charges;
    let pattern = null; // [name, first and second colour], when the whole field is one of the mod's patterns
    const from = H.shapes[design.shape], S = Object.assign({}, SHIELD, from.crossX ? { crossX: from.crossX / from.w * 200 } : {}), out = [], missing = new Set(), rough = new Set(), colours = new Set();
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1), name = c => c.id === 'custom' ? H.ownLabel(c) : H.tr(H.charges[c.id].lab);

    // One emblem. x, y: the centre, sx, sy: the scale, rot: degrees clockwise
    // All three colours are always given, because the game would otherwise choose the missing ones itself
    const put = (tex, cols, x, y, sx, sy, rot) => out.push({ tex, cols: [0, 1, 2].map(i => colour(cols[i] || cols[0])), x, y, sx, sy, rot: ((Math.round(rot || 0) % 360) + 360) % 360 });
    const visible = tex => EMBLEMS[tex].slice(1, 5).map(v => v / 1000);
    // The visible part of the emblem fills the rectangle r = [left, top, right, bottom]
    const fill = (tex, cols, r) => { const b = visible(tex), sx = (r[2] - r[0]) / (b[2] - b[0]), sy = (r[3] - r[1]) / (b[3] - b[1]); put(tex, cols, (r[0] + r[2]) / 2 - ((b[0] + b[2]) / 2 - 0.5) * sx, (r[1] + r[3]) / 2 - ((b[1] + b[3]) / 2 - 0.5) * sy, sx, sy); };

    // A diagonal band across the whole arms through x, y, with the right thickness (want, measured vertically) and angle: copies of the thin bend that overlap.
    // dir: 1 falls to the right, -1 to the left. part: 1 only below x, y, -1 only above, otherwise both
    function slash(t, x, y, want, dir, part) {
      const s = want / BENDLET, step = s * 0.8, first = part ? s / 2 - want / 4 : 0, last = Math.ceil(3 / step);
      for (let i = part ? 0 : -last; i <= last; i++) { const m = (part || 1) * (first + i * step), px = x + dir * m, py = y + m; if (Math.min(px, py) > -s / 2 && Math.max(px, py) < 1 + s / 2) put('bendlet', [t], px, py, dir * s, s); }
    }
    // Two bands that meet in x, y, pointing up (part 1) or down (part -1). A square on its corner makes the point sharp
    const angle = (t, x, y, want, part) => { slash(t, x, y, want, 1, part); slash(t, x, y, want, -1, part); const b = visible('block_02'), k = want / Math.SQRT2 / (b[2] - b[0]); put('block_02', [t], x, y, k, k, 45); };

    H.render.plan(design, S).forEach(e => {
      const { at, fr } = e, X = v => (at.x + v * at.k) / 200, Y = v => (at.y + v * at.k) / 200, L = v => v * at.k / 200;
      const B = [X(0), Y(0), X(fr.w), Y(fr.h)], bw = B[2] - B[0], bh = B[3] - B[1], whole = bw > 0.999 && bh > 0.999, nested = at.k !== 1; // nested: inside an inescutcheon
      // A rectangle, cut off at the edge of the field
      const rect = (t, x0, y0, x1, y1) => { const r = [Math.max(x0, B[0]), Math.max(y0, B[1]), Math.min(x1, B[2]), Math.min(y1, B[3])]; if (r[2] - r[0] > 0.002 && r[3] - r[1] > 0.002) fill('block_02', [t], r); };
      const all = (tex, cols, flip) => put(tex, cols, (B[0] + B[2]) / 2, (B[1] + B[3]) / 2, flip ? -bw : bw, bh); // the texture covers the whole field
      if (e.kind === 'field') return field(e.field);
      if (e.kind === 'ord') return ord(e.ord);
      return charge(e.charge);

      function field(F) {
        const [a, b] = F.t, lines = F.line !== 'straight' && H.divisions[F.div].lines, say = () => rough.add(H.tr(H.divisions[F.div].da));
        // Nothing can be cut to the outline of the inescutcheon, so it only gets the first tincture. It has been drawn as an ordinary
        if (nested) { if (isFur(a)) rough.add(cap(H.tn(a))); if (F.div !== 'plain') say(); return; }
        const under = t => { if (!isFur(t)) return; if (isVair(t)) all('vairy', ['azure', 'argent']); else all('ermine_pattern', [H.tin(t).spot]); };
        if (!whole) all('block_02', [a]); // the whole arms have the first tincture as their pattern
        if (F.div === 'plain') return under(a);
        const c = H.divisions[F.div].three && (F.t[2] || 'argent');
        [a, b, c].forEach(t => { if (t && isFur(t)) rough.add(cap(H.tn(t))); });
        const two = (tex, flip, turn) => all(tex, turn ? [b, a] : [a, b], flip), dx = F.free ? L((F.dx || 0) / 200 * fr.w) : 0, dy = F.free ? L((F.dy || 0) / 200 * fr.h) : 0, cx = X(fr.cx) + dx, cy = Y(fr.cy) + dy, zig = ['indented', 'dancetty'].includes(F.line), moved = !!(dx || dy);
        const stripes = up => { const d = up ? dx / bw : dy / bh, more = d ? 2 * F.n : 0; for (let i = 1 - more; i < F.n + more; i += 2) { const p = i / F.n + d, q = (i + 1) / F.n + d; if (up) rect(b, B[0] + bw * p, B[1], B[0] + bw * q, B[3]); else rect(b, B[0], B[1] + bh * p, B[2], B[1] + bh * q); } };
        // An emblem that covers the whole field can only be moved where nothing else can be hit: in arms with one coat. It is enlarged so it still reaches the edges
        const big = (tex, cols, flip) => { if (!moved) return all(tex, cols, flip); if (whole) return put(tex, cols, cx, cy, flip ? -3 : 3, 3); say(); all(tex, cols, flip); };
        // Stripes with a line, in the right number and place. Copies on top of each other, where the stripes of one continue in the next
        const waves = (tex, up) => {
          if (!whole) { if (moved || F.n !== 6) say(); return two(tex); }
          const [mid, pair, pairs] = WAVES[tex], s = 2 / F.n / pair, d = (up ? dx : dy) % (2 / F.n), step = pairs * 2 / F.n;
          for (let at = 1.5 / F.n + d + (0.5 - mid) * s - (d > 0 ? step : 0); at - s / 2 < 1; at += step) if (at + s / 2 > 0) put(tex, [a, b], up ? at : 0.5, up ? 0.5 : at, up ? s : 1, up ? 1 : s);
        };
        if (ps && lines && !moved && !(F.div === 'barry' && zig && F.n !== 6)) {
          const line = zig ? 'indented' : F.line, name = { perfess_wavy: 'per_fess_undy', perfess_nebuly: 'per_fess_undy', perfess_embattled: 'per_fess_embattled', perfess_indented: 'per_fess_indented', perpale_indented: 'per_pale_indented', perbend_indented: 'per_bend_indented', barry_nebuly: 'barry_nebuly', barry_indented: 'barry_dancetty' }[F.div + '_' + line];
          // Some of them have the first colour at the bottom
          if (whole && name) { pattern = ['pattern_' + name].concat(/embattled|barry/.test(name) ? [b, a] : [a, b]); if (F.div + line === 'perfesswavy' || F.div === 'barry' && F.n !== 6) say(); return; }
          if (F.div === 'quarterly' && (line === 'wavy' || zig)) return two('ps_special_canvas_quarterly_' + (zig ? 'indented' : 'undy'));
          if (F.div === 'persalt' && zig) return two('ps_special_canvas_per_saltire_indented', false, true);
        }
        if (lines && !(F.div === 'perfess' && zig || ['barry', 'paly'].includes(F.div) && F.line === 'wavy' || F.div === 'barry' && zig)) say();
        switch (F.div) {
          case 'perpale': return rect(b, cx, 0, 1, 1);
          case 'perfess': if (!(zig && lines)) return rect(b, 0, cy, 1, 1); if (!dy) return two('per_fess_indented'); if (!whole) { say(); return two('per_fess_indented'); } put('per_fess_indented', [a, b], 0.5, cy, 1, 1); return rect(b, 0, cy + 0.45, 1, 1);
          case 'tierfess': [[b, 1], [c, 2]].forEach(([t, i]) => rect(t, 0, B[1] + bh * i / 3 + dy, 1, 1)); return;
          case 'tierpale': [[b, 1], [c, 2]].forEach(([t, i]) => rect(t, B[0] + bw * i / 3 + dx, 0, 1, 1)); return;
          case 'tierpall': { rect(b, 0, 0, cx, 1); rect(c, cx, 0, 1, 1); let half = cy - B[1]; const room = Math.min(cx - B[0], B[2] - cx); if (!whole && half > room) { say(); half = room; } if (half > 0.02) fill('ordinary_pile_03', [a], [cx - half, B[1], cx + half, cy]); return; }
          case 'perbend': return moved ? big('triangle_mask', [b]) : two('per_bend');
          case 'perbends': return big('triangle_mask', [b], true);
          case 'perchev': { if (dx && !whole) say(); const top = cy - L(fr.u * 0.1), half = (B[3] - top) / 0.9, tex = ps ? 'ps_ord_pile' : 'ordinary_pile_inverted'; return whole ? fill(tex, [b], [cx - half, top, cx + half, B[3]]) : fill(tex, [b], [B[0], top, B[2], B[3]]); }
          case 'quarterly': rect(b, cx, 0, 1, cy); return rect(b, 0, cy, cx, 1);
          case 'persalt': return big('per_saltire', [a, b]);
          case 'gyronny': return big('gyronny_08', [a, b], true);
          case 'paly': return lines && F.line === 'wavy' ? waves('paly_undy', true) : stripes(true);
          case 'barry': return lines && F.line === 'wavy' ? waves('barry_undy') : lines && zig ? waves('barry_indented') : stripes(false);
          case 'bendy':
            if (whole && (moved || ![4, 6, 8, 10].includes(F.n))) { const st = 2 / F.n; for (let i = 1 - 2 * F.n; i < 3 * F.n; i += 2) { const c = 1 - st * (i + 0.5) + dx - dy; if (Math.abs(c) < 1 + st / 2) slash(b, 0.5 + c / 2, 0.5 - c / 2, st, 1); } return; }
            if (moved || ![4, 6, 8, 10].includes(F.n)) say();
            return two(F.n < 5 ? 'bendy_04' : F.n < 7 ? 'bendy_06' : F.n < 9 ? 'bendy_08' : 'bendy_10', false, true); // the game counts from the other corner
          case 'chequy':
            if (!moved || !whole) { if (moved) say(); return two('checkers_06'); }
            [0, 1].forEach(i => [0, 1].forEach(j => put('checkers_06', [a, b], 0.5 + dx - (dx > 0 ? i : -i), 0.5 + dy - (dy > 0 ? j : -j), 1, 1))); return; // the pattern goes on evenly from one copy to the next
          case 'lozengy': if (moved) say(); return two('lozengy');
          case 'lozbend': if (moved) say(); return two('lozengy_bend');
        }
      }

      function ord(o) {
        const D = H.ordinaries[o.id], t = o.t, cx = X(e.cx), cy = Y(e.cy), th = L(e.t), u = L(fr.u), dx = L(e.dx), dy = L(e.dy), line = D.lines ? o.line : 'straight', say = () => rough.add(H.tr(cap(D.da[1])));
        const bands = Array.from({ length: o.n }, (_, i) => (i - (o.n - 1) / 2) * th * 1.9), mid = whole ? [cx, cy] : [(B[0] + B[2]) / 2, (B[1] + B[3]) / 2];
        const zig = ['indented', 'dancetty'].includes(line), fur = isFur(t) && (isVair(t) ? 'vair' : 'ermine'), cols = fur ? fur === 'vair' ? ['azure', 'argent'] : [H.tin(t).spot, t] : [t];
        const far = whole && Math.max(Math.abs(cx - 0.5), Math.abs(cy - 0.5)) > 0.1; // a patterned cross would no longer reach the edges
        const wide = (o.w || 1) !== 1, moved = !!(dx || dy), slanted = ['bend', 'bends', 'chevron', 'saltire', 'pall'].includes(o.id);
        if (slanted && whole && (moved || wide && line === 'straight' && !(ps && fur && o.id[0] === 'b' && o.n === 1))) return own();
        if (slanted && !nested && (moved || wide && (!whole || line !== 'straight' || o.w < 1))) say(); // the emblems have a fixed thickness and place
        if (wide && (o.id === 'bordure' && whole || ['orle', 'tressure'].includes(o.id))) say(); // these emblems have a fixed thickness too
        if (ps && modOrd()) return;
        if (fur) rough.add(cap(H.tn(t)));
        // With its own thickness or place, the ordinary is put together from thin bends. It loses its line
        function own() {
          if (fur) rough.add(cap(H.tn(t))); if (line !== 'straight') say();
          const v = th * (o.id === 'saltire' ? 0.84 : 1) / 0.695;
          if (o.id === 'saltire') { slash(t, cx, cy, v, 1); return slash(t, cx, cy, v, -1); }
          if (o.id === 'pall') { angle(t, cx, cy, th * 1.273, -1); return rect(t, cx - th * 0.45, cy, cx + th * 0.45, 1); }
          if (o.id === 'chevron') return bands.forEach(q => angle(t, cx, cy - u * 0.24 + q * 1.05 + th * 0.65, th * 1.3, 1));
          bands.forEach(q => slash(t, cx, cy + q / 0.695, v, o.id === 'bend' ? 1 : -1));
        }
        let plain = line === 'straight'; const done = () => { if (!plain) say(); };
        if (nested && !['fess', 'pale', 'cross', 'chief', 'canton', 'label'].includes(o.id)) return say();
        // A diagonal band keeps reaching the edges when it is enlarged, so it can get the right thickness. have: its height in the middle of the texture. In a smaller field it would run into the next one
        const slant = (tex, have, want, flip) => { const s = whole ? Math.max(1, want / have) : 1; put(tex, [t], mid[0], mid[1], (flip ? -1 : 1) * bw * s, bh * s); };
        // The mod's own ordinaries: patterned lines, furs, and chevrons and saltires without a fold in the middle. Returns true if one was drawn
        function modOrd() {
          const drawn = modShape(); if (drawn && zig && ['fess', 'pale', 'bend', 'bends'].includes(o.id)) say(); return drawn; // the mod's are zigzag bands, where ours have teeth on both sides
        }
        function modShape() {
          const has = name => EMBLEMS['ps_' + name] && 'ps_' + name, count = ['', 'two_', 'three_', 'four_'][o.n - 1], ext = th * ((o.n - 1) * 1.9 + 1);
          if (nested) return false;
          if (o.id === 'fess' || o.id === 'pale' && !fur) {
            const end = { wavy: 'undy', engrailed: 'engrailed', indented: 'dancetty', dancetty: 'dancetty', nebuly: 'nebuly', embattled: o.n === 1 ? 'embattled_counter' : o.n === 2 ? 'embattled' : 'crenelated' }[line];
            const tex = fur ? line === 'straight' && has(`special_fur_${o.n === 1 ? 'fess' : 'bars_' + count.slice(0, -1)}_${fur}`) : end && has(o.n === 1 ? 'ord_fess_' + end : 'ord_bars_' + count + end); if (!tex) return false;
            const b = visible(tex), k = ext * (fur ? 1 : 1.2) / (b[3] - b[1]), off = ((b[1] + b[3]) / 2 - 0.5) * k; // the emblem gets the thickness of our bands, with a little extra for the pattern
            if (o.id === 'fess') put(tex, cols, (B[0] + B[2]) / 2, cy - off, bw, k); else put(tex, cols, cx + off, (B[1] + B[3]) / 2, k, bh, 90);
            return true;
          }
          if (o.id === 'bend' || o.id === 'bends') {
            const flip = o.id === 'bends', want = th / 0.695, end = { wavy: 'undy', engrailed: 'engrailed', indented: 'dancetty', dancetty: 'dancetty', nebuly: 'nebuly', embattled: 'embattled_counter' }[line];
            const tex = fur ? line === 'straight' && o.n === 1 && has('special_fur_bend_' + fur) : end && has(o.n === 1 ? 'ord_bend_' + end : 'ord_bends_' + count + end); if (!tex) return false;
            const s = fur && whole ? Math.max(1, want / 0.24) : 1; put(tex, cols, mid[0], mid[1], (flip ? -1 : 1) * bw * s, bh * s); return true;
          }
          if (o.id === 'chief') { const y = B[1] + bh * 0.28 + dy, tex = fur ? line === 'straight' && has('special_fur_chief_' + fur) : has('ord_chief_' + (zig ? 'indented' : line)); if (!tex) return false; fill(tex, cols, [B[0], B[1], B[2], fur ? y : y + 0.05 * bh]); return true; }
          if (o.id === 'bordure' && fur === 'vair' && whole) { all('ps_ord_bordure_vair', cols); return true; }
          if (fur) return false;
          if (o.id === 'cross') { const tex = line !== 'straight' && has('ord_cross_' + (zig ? 'indented' : line)); if (!tex || far) return false; if (wide || moved && !whole) say(); put(tex, cols, whole ? cx : mid[0], whole ? cy : mid[1], whole ? 1.2 : bw, whole ? 1.2 : bh); return true; }
          if (o.id === 'saltire') { if (line !== 'straight' && line !== 'engrailed') say(); put(line === 'engrailed' ? 'ps_ord_saltire_engrailed' : 'ps_ord_saltire', cols, mid[0], mid[1], bw, bh); return true; }
          if (o.id === 'chevron') { const tex = ['ps_ord_chevron', 'ps_ord_chevrons_two', 'ps_ord_chevrons_three'][o.n - 1], b = visible(tex), top = cy - u * 0.24 + (o.n === 1 ? 0 : bands[0]); if (line !== 'straight') say(); put(tex, cols, whole ? cx : mid[0], top + (0.5 - b[1]) * bh, bw, bh); return true; }
          return false;
        }
        switch (o.id) {
          case 'fess':
            if (o.n === 1 && line === 'engrailed') { plain = true; put('fess_engrailed', [t], (B[0] + B[2]) / 2, cy, bw, th / 0.25); }
            else if (o.n === 1 && ['indented', 'dancetty'].includes(line)) { plain = !wide; put('fess_dancetty', [t], (B[0] + B[2]) / 2, cy + 0.075 * bh, bw, bh); }
            else if (o.n === 2 && line === 'embattled') { plain = !wide; put('bars_embattled_02', [t], (B[0] + B[2]) / 2, cy, bw, bh * 0.85); }
            else bands.forEach(y => rect(t, 0, cy + y - th / 2, 1, cy + y + th / 2)); return done();
          case 'pale': bands.forEach(x => rect(t, cx + x - th / 2, 0, cx + x + th / 2, 1)); return done();
          case 'cross': { if (line === 'engrailed' && whole && !far) { plain = true; if (wide) say(); put('cross_engrailed', [t], cx, cy, 1.2, 1.2); return; } const k = th * 0.46; rect(t, cx - k, 0, cx + k, 1); rect(t, 0, cy - k, 1, cy + k); return done(); }
          case 'bend': case 'bends': { const flip = o.id === 'bends', want = th / 0.695;
            if (o.n > 1) slant('bends_0' + o.n, 1, 1, flip);
            else if (line === 'engrailed' || line === 'embattled') { plain = true; slant('bend_' + line, line === 'engrailed' ? 0.35 : 0.27, want, flip); }
            else if (whole) slant(...(want < 0.23 ? ['bendlet', 0.15] : want < 0.43 ? ['bend_thin', 0.23] : ['mena_bend', 0.43]), want, flip); else slant(want / bh < 0.19 ? 'bendlet' : want / bh < 0.33 ? 'bend_thin' : 'mena_bend', 1, 1, flip);
            return done(); }
          case 'chevron': { // [emblem, where its topmost point lies]
            const [tex, tip] = [['ordinary_chevron_5', 0.21], ['ordinary_chevron_2', 0.13], ['ordinary_chevron_3', 0.05]][o.n - 1], s = whole ? Math.max(1, o.n === 1 ? th * 1.3 / 0.29 : 1) : 1, top = cy - u * 0.24 + (o.n === 1 ? 0 : bands[0]); put(tex, [t], whole ? cx : mid[0], top + (0.5 - tip) * bh * s, bw * s, bh * s); return done(); }
          case 'saltire': slant('ordinary_saltire_5', 0.29, th * 0.84 / 0.695); return done();
          case 'pall': put('ordinary_pall_5', [t], mid[0], mid[1], bw * (whole ? 1.15 : 1), bh * (whole ? 1.15 : 1)); return done();
          case 'pile': { if (!whole && dy) say(); const k = 0.84 + (whole ? dy : 0), half = bw * 0.3 * k / 0.84; if (k > 0.02) fill('ordinary_pile_03', [t], [cx - half, B[1], cx + half, B[1] + bh * k]); return done(); }
          case 'chief': { const y = B[1] + bh * 0.28 + dy; if (['indented', 'dancetty'].includes(line)) { plain = true; fill('chief_indented_alpha', [t], [B[0], B[1], B[2], y + 0.05 * bh]); } else rect(t, 0, 0, 1, y); return done(); }
          case 'base': rect(t, 0, B[1] + bh * 0.78 + dy, 1, 1); return done();
          case 'canton': rect(t, 0, 0, B[0] + bw * 0.32 + dx, B[1] + u * 0.32 + dy); return;
          case 'bordure':
            if (whole) put(o.t2 ? 'border_shield_compony' : 'border_shield', o.t2 ? [o.t2, t] : [t], 0.5, 0.5, 1.1, 1.1);
            else { const k = u * 0.1 * (o.w || 1); rect(t, 0, 0, 1, B[1] + k); rect(t, 0, B[3] - k, 1, 1); rect(t, 0, 0, B[0] + k, 1); rect(t, B[2] - k, 0, 1, 1); if (o.t2) say(); } return;
          case 'orle': all('orle', [t]); if (whole) { const q = out[out.length - 1]; q.sx = q.sy = 1.15; } return;
          case 'tressure': say(); // falls through: the game only has the one with lilies
          case 'tressureflory': all('double_tressure', [t]); if (whole) { const q = out[out.length - 1]; q.sx = q.sy = 1.1; } return;
          case 'escutcheon': { const k = th / 0.24 / u * L(fr.u * 0.34) / 200, w = 200 * k, h = 240 * k; fill('escutcheon', [o.inner ? o.inner.coat.field.t[0] : t], [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]); if (o.inner && o.inner.quarter) say(); return; }
          case 'label': { const a = X(fr.area[0] + fr.area[2] * 0.06) + dx, y = Y(fr.labelY) + dy; fill('label_03', [t], [a, y, a + L(fr.area[2] * 0.88), y + u * 0.15]); return; }
        }
      }

      function charge(c) {
        const hit = CHARGES[c.id]; if (!hit) { missing.add(name(c)); return; }
        const [first, over] = hit.replace('~', '').split('+'), [tex, turned] = first.split('@'), extra = +turned || 0, n = EMBLEMS[tex][0], swap = EMBLEMS[tex][5], mod = tex.startsWith('ps_'), b = visible(tex), D = H.charges[c.id], w = L(e.w), h = L(e.h), x = X(e.x), y = Y(e.y), r = Math.max(w, h) / 2;
        if (c.arr === 'semy' && (whole ? x + r < 0 || y + r < 0 || x - r > 1 || y - r > 1 : x - r < B[0] || y - r < B[1] || x + r > B[2] || y + r > B[3])) return;
        if (hit[0] === '~') rough.add(name(c)); if (isFur(c.t)) rough.add(cap(H.tn(c.t)));
        // The second colour is usually claws and tongue, and the third eyes and tusks. If the parts have several colours, the most used one gets the place
        const inks = ['claws', 'beak', 'legs', 'tongue', 'crown', 'axe', 'ring', 'horn', 'hoof', 'comb'].filter(k => D.parts[k]).map(k => [k, H.render.partOf(c, e.coat, k)]), used = t => t === c.t ? 0 : inks.filter(x => x[1] === t).length;
        const has = inks.length && inks.reduce((m, x) => used(x[1]) > used(m[1]) ? x : m)[0], detail = has ? H.render.partOf(c, e.coat, has) : D.details ? H.render.accentOf(c, e.coat) : c.t;
        const light = ['eye', 'teeth'].find(k => D.parts[k]), cols = n < 2 ? [c.t] : [c.t, detail, light ? H.render.partOf(c, e.coat, light) : mod ? detail : c.t]; if (swap) cols.splice(0, 2, detail, c.t);
        if (tex === 'star_05_pierced') cols[1] = e.coat.field.t[0]; // the hole
        if (tex === 'ps_small_charge_star_mullet_5pt' || tex === 'ps_charge_mill_stone') cols[2] = e.coat.field.t[0];
        // The emblem gets the size of our charge. If the proportions differ, it may be a little larger than the box, so it does not become tiny
        const side = extra % 180 === 90, bw = b[side ? 3 : 2] - b[side ? 1 : 0], bh = b[side ? 2 : 3] - b[side ? 0 : 1], p = w / bw, q = h / bh, s = Math.min(Math.sqrt(p * q), Math.min(p, q) * 1.3), rot = e.rot + (c.flip ? -extra : extra), a = rot * Math.PI / 180, ox = ((b[0] + b[2]) / 2 - 0.5) * s * (c.flip ? -1 : 1), oy = ((b[1] + b[3]) / 2 - 0.5) * s;
        // Details whose colour is not among the ones the emblem can show. White eyes and teeth are only mentioned if they were chosen
        const shown = cols.slice(0, n), lost = H.partKeys.filter(k => D.parts[k] && (!['eye', 'teeth'].includes(k) || c.parts && c.parts[k]) && !shown.includes(H.render.partOf(c, e.coat, k))).map(k => H.T(H.partName(c.id, k)[0], PARTS[k]));
        if (D.details && !over && !shown.includes(H.render.accentOf(c, e.coat))) lost.push(H.T('detaljer', 'details'));
        if (lost.length) colours.add(`${name(c)} (${lost.join(', ')})`);
        const draw = (tex, cols) => put(tex, cols, x - (ox * Math.cos(a) - oy * Math.sin(a)), y - (ox * Math.sin(a) + oy * Math.cos(a)), c.flip ? -s : s, s, rot);
        draw(tex, cols); if (over) draw(over, [H.render.accentOf(c, e.coat)]);
      }
    });

    const base = (design.quarter ? H.model.at(design, 'coat') : design.coat).field.t[0], num = v => v.toFixed(6), groups = [];
    // Copies of the same emblem in the same colours share a block, as in the game's own text. A higher depth is further back
    out.forEach((o, i) => { const key = o.tex + o.cols.join(), g = groups[groups.length - 1], at = Object.assign({ depth: out.length - 1 - i + 0.01 }, o); if (g && g.key === key) g.list.push(at); else groups.push({ key, tex: o.tex, cols: o.cols, list: [at] }); });
    const text = `coa_rd_dynasty_1={\n\tcustom=yes\n\tpattern="${pattern ? 'ps_' + pattern[0] : 'pattern_solid'}.dds"\n\tcolor1=${colour(pattern ? pattern[1] : base)}\n${pattern ? `\tcolor2=${colour(pattern[2])}\n` : ''}` + groups.map(g => `\tcolored_emblem={\n${g.cols.map((c, i) => `\t\tcolor${i + 1}=${c}\n`).join('')}\t\ttexture="${g.tex.startsWith('ps_') ? '' : 'ce_'}${g.tex}.dds"\n` +
      g.list.map(o => `\t\tinstance={\n\t\t\tposition={ ${num(o.x)} ${num(o.y)} }\n\t\t\tscale={ ${num(o.sx)} ${num(o.sy)} }\n\t\t\tdepth=${num(o.depth)}\n${o.rot ? `\t\t\trotation=${o.rot}\n` : ''}\t\t}\n`).join('') + '\t}\n').join('') + '}\n';
    ['countervair', 'potent', 'kursch'].forEach(t => { if (H.model.keys(design).some(k => JSON.stringify(H.model.at(design, k)).includes(`"${t}"`))) rough.add(cap(H.tn(t))); });
    const game = [H.model.crestOf(design) && H.T('hjelm og hjelmtegn', 'helm and crest'), design.shape === 'badge' && H.T('felt bag figuren', 'field behind the charge'),
      (design.shape !== 'heater' || design.palette !== 'klar' || design.shade) && H.T('form og farvetoner', 'shape and shades')].filter(Boolean);
    return { text, missing: [...missing], rough: [...rough].filter(x => !missing.has(x)), colours: [...colours], game };
  }
  return { write };
})();
