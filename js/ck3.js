// TEST: writes a design as text for the coat of arms designer in Crusader Kings III ("Paste from Clipboard").
// The game only knows its own emblems, so our charges are replaced by the nearest ones in js/data/ck3-emblems.js.
// With the mods "Patrum Scuta - Emblem overhaul" and "Cat's Coat of Arms" there are more to choose from, in js/data/ck3-emblems-ps.js and ck3-emblems-cat.js; whatever they lack is still taken from the game.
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

  // The game repeats a texture at its edges, so an emblem with ink along one side only gets a faint line along the opposite side. Emblems are therefore never pieced together from
  // parts with such an edge. A whole field is drawn with plain bands and blocks, which look the same at both ends and can be turned freely. In a part of the arms, where nothing
  // may reach outside, the emblems cover exactly that part, so their edges lie on its border.
  const BANDS = ['block_01', 'block_03', 'block_04', 'block_05']; // plain bands from side to side, the thickest first
  const BENDS = [['bendlet', 0.14], ['bend_thin', 0.227], ['ps_ord_bend', 0.367], ['mena_bend', 0.43], ['ps_ord_bend_enlarged', 0.56]]; // plain bends from corner to corner, and their height
  // Patterned bands from side to side: [emblem, average thickness, middle], measured in the textures. The first one the chosen mods have is used
  const UNDY = [['ps_ord_fess_undy', 0.278, 0.453], ['cat_waves_one', 0.094, 0.547]], TEETH = [['ps_ord_fess_dancetty', 0.211, 0.469], ['fess_dancetty', 0.193, 0.496]], SCALLOPS = [['ps_ord_fess_engrailed', 0.282, 0.469], ['fess_engrailed', 0.215, 0.496]];
  const LINES = { embattled: [['ps_ord_fess_embattled_counter', 0.322, 0.469]], wavy: UNDY, nebuly: UNDY, linden: UNDY, engrailed: SCALLOPS, invected: SCALLOPS, indented: TEETH, dancetty: TEETH, sapine: TEETH };
  // The same along the bend: [emblem, height of the band]
  const SLANTS = { wavy: [['ps_ord_bend_undy', 0.25]], nebuly: [['ps_ord_bend_undy', 0.25]], linden: [['ps_ord_bend_undy', 0.25]], engrailed: [['ps_ord_bend_engrailed', 0.34], ['bend_engrailed', 0.35]], indented: [['ps_ord_bend_dancetty', 0.25]], dancetty: [['ps_ord_bend_dancetty', 0.25]], sapine: [['ps_ord_bend_dancetty', 0.25]],
    embattled: [['ps_ord_bend_embattled_counter', 0.34], ['bend_embattled', 0.27]], raguly: [['ps_ord_bend_embattled_counter', 0.34], ['bend_embattled', 0.27]] };
  // Whole emblems for ordinaries in two tinctures: [emblem, rows, height, colours swapped, middle]. The first one the chosen mods have with the right number of rows is used, otherwise the first one there is
  const LEVEL = [['ps_ord_fess_checky_of_3_variant', 3, 0.305, true, 0.4725], ['fess_checky', 2, 0.25, true, 0.5]], SLOPING = [['ps_ord_bend_compony', 1, 0.37], ['ps_ord_bend_checky_of_3', 3, 0.46], ['bend_checky', 2, 0.375]], CHECKED = { chevron: 'ps_ord_chevron_checky', cross: 'ps_ord_cross_checky', saltire: 'ps_ord_saltire_checky' };
  const SQUARE = ['embattled', 'potenty', 'grady']; // lines of right angles only, drawn with blocks
  const LIKE = { nebuly: 'wavy', linden: 'wavy', sapine: 'dancetty', raguly: 'embattled' }; // the nearest line, for those the game does not have. It is reported
  const MOST = 40; // blocks in one line of right angles
  // Our charge: the emblem to use. With both mods, the one from Cat's is taken if it is marked as better ("*"), if Patrum Scuta has none, or if only Patrum Scuta's is a rough match ("~")
  function charges(ps, cat) {
    const all = Object.assign({}, H.ck3Charges, ps && H.ck3PsCharges), rough = v => /^\*?~/.test(v);
    if (cat) Object.entries(H.ck3CatCharges).forEach(([id, v]) => { const mine = ps && H.ck3PsCharges[id]; if (!mine || v.includes('*') || rough(mine) && !rough(v)) all[id] = v; });
    return all;
  }
  // Emblems whose second and third colour cover something else than our details. f: a hole, which gets the first tincture of the field, m: the same colour as the charge, -: as usual
  const FIXED = { star_05_pierced: 'f-', ps_small_charge_star_mullet_5pt: '-f', ps_charge_mill_stone: '-f', cat_air_circle: 'fm', cat_bathory_teeth_wappan: 'f-', cat_castle8: 'f-', cat_windmill2: 'mm', cat_crown_pearl: 'mm', cat_ostrich1: 'mm', cat_hippocampus_seahorse2: 'mm',
    cat_goat3_wappen: 'm-', cat_pelican_louisiana_wappen: 'm-', cat_boar2_wappen: '-m', cat_cockatrice_wappen: '-m', cat_phoenix1_wappen: '-m' };

  /* ---------- Shapes of right angles only, as rectangles ---------- */
  // Divides the polygons (evenodd) into rectangles [x0, y0, x1, y1]. Returns null if an edge slants
  function blocks(rings) {
    const E = [], xs = []; let bad = false, open = [];
    rings.forEach(r => r.forEach((p, i) => { const q = r[(i + 1) % r.length], dx = Math.abs(p[0] - q[0]), dy = Math.abs(p[1] - q[1]); if (Math.min(dx, dy) > 1e-4) bad = true; xs.push(p[0]); if (dx > 1e-4) E.push([Math.min(p[0], q[0]), Math.max(p[0], q[0]), p[1]]); }));
    if (bad) return null; const X = xs.sort((a, b) => a - b).filter((x, i) => !i || x - xs[i - 1] > 1e-4), out = [];
    for (let i = 1; i < X.length; i++) {
      const mid = (X[i - 1] + X[i]) / 2, y = E.filter(e => e[0] < mid && e[1] > mid).map(e => e[2]).sort((a, b) => a - b), now = [];
      for (let j = 0; j + 1 < y.length; j += 2) { if (y[j + 1] - y[j] < 1e-4) continue; const same = open.find(b => Math.abs(b[1] - y[j]) < 1e-4 && Math.abs(b[3] - y[j + 1]) < 1e-4); if (same) { same[2] = X[i]; now.push(same); } else { const b = [X[i - 1], y[j], X[i], y[j + 1]]; out.push(b); now.push(b); } }
      open = now;
    }
    return out;
  }

  // Returns the text and what could not be shown exactly, as names in the chosen language: missing (left out), rough (replaced or simplified),
  // colours (details that get another colour) and game (what the game always decides itself)
  // mods: which mods may be used: "" none, "ps" Patrum Scuta, "cat" Cat's Coat of Arms, "ps+cat" both
  function write(design, mods) {
    const use = (mods || '').split('+'), ps = use.includes('ps'), cat = use.includes('cat'), EMBLEMS = Object.assign({}, H.ck3Emblems, ps && H.ck3PsEmblems, cat && H.ck3CatEmblems), CHARGES = charges(ps, cat);
    let pattern = null; // [name, first and second colour], when the whole field is one of the mod's patterns
    const from = H.shapes[design.shape], S = Object.assign({}, SHIELD, from.crossX ? { crossX: from.crossX / from.w * 200 } : {}), out = [], missing = new Set(), rough = new Set(), colours = new Set();
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1), name = c => c.id === 'custom' ? H.ownLabel(c) : H.tr(H.charges[c.id].lab);

    // One emblem. x, y: the centre, sx, sy: the scale, rot: degrees clockwise
    // All three colours are always given, because the game would otherwise choose the missing ones itself
    const put = (tex, cols, x, y, sx, sy, rot) => out.push({ tex, cols: [0, 1, 2].map(i => colour(cols[i] || cols[0])), x, y, sx, sy, rot: ((Math.round(rot || 0) % 360) + 360) % 360 });
    const visible = tex => EMBLEMS[tex].slice(1, 5).map(v => v / 1000);
    // The visible part of the emblem fills the rectangle r = [left, top, right, bottom]
    const fill = (tex, cols, r) => { const b = visible(tex), sx = (r[2] - r[0]) / (b[2] - b[0]), sy = (r[3] - r[1]) / (b[3] - b[1]); put(tex, cols, (r[0] + r[2]) / 2 - ((b[0] + b[2]) / 2 - 0.5) * sx, (r[1] + r[3]) / 2 - ((b[1] + b[3]) / 2 - 0.5) * sy, sx, sy); };

    const inside = {}; // the outlines of the inescutcheons, by their scale
    const plan = H.render.plan(H.render.reshape(design, design.shape, S), S);
    plan.forEach((e, index) => {
      const { at, fr } = e, X = v => (at.x + v * at.k) / 200, Y = v => (at.y + v * at.k) / 200, L = v => v * at.k / 200;
      const B = [X(0), Y(0), X(fr.w), Y(fr.h)], bw = B[2] - B[0], bh = B[3] - B[1], mx = (B[0] + B[2]) / 2, my = (B[1] + B[3]) / 2, whole = bw > 0.999 && bh > 0.999, nested = at.k !== 1; // nested: inside an inescutcheon
      const shield = nested && inside[at.k.toFixed(6)];
      // The width of the inescutcheon at the height y, as [left, right]
      const across = y => { const x = []; shield.forEach((p, i) => { const q = shield[(i + 1) % shield.length]; if ((p[1] > y) !== (q[1] > y)) x.push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); }); return x.length ? [Math.min(...x), Math.max(...x)] : [0, 0]; };
      // A rectangle, cut off at the edge of the field. In an inescutcheon it is stepped along the curve
      const rect = (t, x0, y0, x1, y1) => {
        const r = [Math.max(x0, B[0]), Math.max(y0, B[1]), Math.min(x1, B[2]), Math.min(y1, B[3])]; if (r[2] - r[0] < 0.002 || r[3] - r[1] < 0.002) return;
        if (!shield) return fill('block_02', [t], r);
        const step = bh / 40; let y = r[1]; const fits = y => { const [a, b] = across(y); return a <= r[0] + 0.001 && b >= r[2] - 0.001; };
        while (y + step < r[3] && fits(y + step)) y += step; if (y + step >= r[3] && fits(r[3] - 0.001)) y = r[3];
        if (y > r[1]) fill('block_02', [t], [r[0], r[1], r[2], y]);
        for (; y < r[3] - 0.001; y += step) { const end = Math.min(r[3], y + step), [a, b] = across((y + end) / 2), p = Math.max(a, r[0]), q = Math.min(b, r[2]); if (q - p > 0.002) fill('block_02', [t], [p, r[1], q, end]); } // each one begins at the top, so there are no joints
      };
      // The outline from the program, if it only has right angles. Neighbours overlap a little, so there are no cracks
      const exact = (what, max) => {
        const all = H.render.outline(what).map(({ t, r }) => [t, blocks(r.map(q => q.map(([x, y]) => [Math.min(B[2], Math.max(B[0], X(x))), Math.min(B[3], Math.max(B[1], Y(y)))])))]);
        if (all.some(x => !x[1]) || all.reduce((n, x) => n + x[1].length, 0) > (max || Infinity)) return false;
        all.forEach(([t, list]) => list.forEach(r => { const next = x => list.some(q => q !== r && (Math.abs(q[0] - x) < 1e-4 || Math.abs(q[2] - x) < 1e-4) && q[1] < r[3] && q[3] > r[1]); rect(t, r[0] - (next(r[0]) ? 0.002 : 0), r[1], r[2] + (next(r[2]) ? 0.002 : 0), r[3]); })); return true;
      };
      const all = (tex, cols, flip) => put(tex, cols, mx, my, flip ? -bw : bw, bh); // the texture covers the whole field
      const rad = Math.PI / 180, height = tex => { const b = visible(tex); return b[3] - b[1]; };

      /* ----- For a whole field: these reach outside it, where the frame hides them ----- */
      // A plain band through x, y, deg degrees from level
      const bar = (t, x, y, deg, th) => {
        // A ready bend is sharper, if it does not have to be enlarged as much
        const tilt = Math.tan(Math.abs(deg) * rad), s = Math.sign(deg), v = th * Math.SQRT2, off = (s * (x - 0.5) - (y - 0.5) / tilt) / 2, ready = BENDS.filter(b => EMBLEMS[b[0]] && v / b[1] >= 1 + 2 * Math.abs(off)).pop(); if (ready && v / ready[1] < 2) { const z = v / ready[1]; return put(ready[0], [t], 0.5 + s * off, 0.5 - off * tilt, s * z, z * tilt); }
        const c = Math.cos(deg * rad), d = Math.sin(deg * rad), k = (0.5 - x) * c + (0.5 - y) * d, px = x + k * c, py = y + k * d, tex = BANDS.find(b => th / height(b) >= 1.5) || 'block_05', z = th / height(tex), n = Math.ceil(0.75 / z - 0.5); for (let i = -n; i <= n; i++) put(tex, [t], px + i * z * 0.9 * c, py + i * z * 0.9 * d, z, z, deg);
      };
      // Everything on one side of the line through x, y that falls by slope to the right. side: 1 below it, -1 above it. A negative slope rises to the right
      const slab = (t, x, y, slope, side) => { const z = 4, k = z / 2 / Math.SQRT2 * side; put('block_02', [t], x - k * Math.sign(slope), y + k * Math.abs(slope), z, z * Math.abs(slope), 45); };
      // Everything between two such lines that meet in x, y. dir: where it opens
      const wedge = (t, x, y, slope, dir) => { const z = 4, k = z / Math.SQRT2; put('block_02', [t], x + (dir === 'left' ? -k : dir === 'right' ? k : 0), y + (dir === 'up' ? -k : dir === 'down' ? k : 0) * slope, z, z * slope, 45); };
      // Two bands that meet in x, y, their outer point, and open downwards, or upwards if up is set. v: their height. The bands are turned 45 degrees and then flattened, so they meet exactly in the point
      const vee = (t, x, y, v, slope, up, pat) => {
        const th = v / Math.SQRT2 / slope, need = Math.max(x, 1 - x) * Math.SQRT2 * 1.03, tex = pat ? pat[0] : BANDS.find(b => th / height(b) >= need) || 'block_05', z = th / (pat ? pat[1] : height(tex)); if (pat && z < need) return false;
        const off = pat ? (0.5 - pat[2]) * z : 0, s = up ? -1 : 1; [1, -1].forEach(d => { for (let i = 0; i === 0 || i * z * 0.9 < need; i++) { const a = z / 2 + i * z * 0.9, b = th / 2 + off; put(tex, [t], x + d * (a - b) / Math.SQRT2, y + s * (a + b) / Math.SQRT2 * slope, z, z * slope, d * s * 45); } }); return true;
      };

      /* ----- Patterned lines ----- */
      const find = (table, line) => (table[line] || []).find(x => EMBLEMS[x[0]]);
      // A level or upright patterned band across the field, with its middle at pos. size: the scale across the band
      const wavy = (t, [tex, , mid], pos, size, up) => { const o = (0.5 - mid) * size; if (up) put(tex, [t], pos - o, my, size, bh, 90); else put(tex, [t], mx, pos + o, bw, size); };
      const part = (t, a, b, up) => up ? rect(t, a, 0, b, 1) : rect(t, 0, a, 1, b);
      // Everything after pos (side 1) or before it (side -1), with a patterned edge there. other: the colour on the other side, if it is known. Returns false if there is no emblem for the line
      const edge = (t, other, line, pos, side, up) => {
        const p = find(LINES, line); if (!p) return false; const size = L(fr.u) * (p[1] < 0.15 ? 0.9 : 0.42), half = p[1] * size / 2;
        if (line === 'invected' && other) { part(t, side > 0 ? pos : 0, side > 0 ? 1 : pos, up); wavy(other, p, pos - side * half, size, up); return true; }
        part(t, side > 0 ? pos + half : 0, side > 0 ? 1 : pos - half, up); wavy(t, p, pos + side * half, size, up); return true;
      };
      // A band with a line. Returns false if there is no emblem for it
      const stripe = (t, line, x, y, deg, th) => {
        if (deg % 90 === 0) { const p = find(LINES, line); if (!p) return false; wavy(t, p, deg ? x : y, th / p[1], !!deg); return true; }
        const p = whole && find(SLANTS, line), v = th / 0.695; if (!p) return false;
        const s = Math.sign(deg), c = (s * (x - 0.5) - (y - 0.5)) / 2, z = Math.max(1 + 2 * Math.abs(c), v / p[1]); if (z * p[1] > v * 1.4) return false;
        put(p[0], [t], 0.5 + s * c, 0.5 - c, s * z, z); return true;
      };
      // The small field in the base has curved sides, which the game cannot draw. It becomes one large block with straight sides instead, and its ordinaries are left out
      if (fr.point) {
        const name = H.T('Felt i skjoldfoden', 'Field in the base'), { x, slope } = fr.point; if (nested) { missing.add(name); return; }
        if (e.kind === 'field') { rough.add(name); return wedge(e.field.t[0], X(x), Y(0), slope, 'down'); }
        if (e.kind === 'ord') { missing.add(cap(H.noun(H.ordinaries[e.ord.id], 1))); return; }
        if (e.charge.arr === 'semy' && Y(e.y - e.h / 2) < Y(0) + slope * (Math.abs(X(e.x) - X(x)) + L(e.w / 2))) return;
      }
      if (e.kind === 'field') return field(e.field);
      if (e.kind === 'ord') return ord(e.ord);
      return charge(e.charge);

      function field(F) {
        const [a, b] = F.t, D = H.divisions[F.div], say = () => rough.add(H.tr(D.da));
        if (nested) { if (isFur(a)) rough.add(cap(H.tn(a))); if (fr.w < 199) rect(a, ...B); } // the inescutcheon itself has been drawn as an ordinary
        else {
          if (!whole) all('block_02', [a]); // the whole arms have the first tincture as their pattern
          if (F.div === 'plain' && isFur(a)) { if (isVair(a)) all('vairy', ['azure', 'argent']); else all('ermine_pattern', [H.tin(a).spot]); }
        }
        if (F.div === 'plain') return;
        if (F.div === 'vairy' || F.div === 'fretty') { if (nested) return say(); if (F.div === 'fretty' || F.free && (F.dx || F.dy)) say(); return all(F.div === 'vairy' ? 'vairy' : 'fret_01', F.div === 'vairy' ? [b, a] : [b]); } // the game has only a single large fret
        F.t.slice(0, D.three ? 3 : 2).forEach(t => { if (t && isFur(t)) rough.add(cap(H.tn(t))); });
        const dx = F.free ? L((F.dx || 0) / 200 * fr.w) : 0, dy = F.free ? L((F.dy || 0) / 200 * fr.h) : 0, cx = X(fr.cx) + dx, cy = Y(fr.cy) + dy, u = L(fr.u), moved = !!(dx || dy), c = F.t[2] || 'argent';
        let line = D.lines ? F.line : 'straight'; const as = line => Object.assign({}, e, { field: Object.assign({}, F, { line }) });
        // Lines of right angles, and straight lines of division
        if (SQUARE.includes(line) || line === 'raguly') { if (exact(as(LIKE[line] || line), MOST)) { if (LIKE[line]) say(); return; } }
        else if (line !== 'straight') {
          const near = LIKE[line], q = (list, up) => { if (nested || !find(LINES, line)) return false; list.forEach(([t, other, pos]) => edge(t, other, line, pos, 1, up)); if (near) say(); return true; };
          if (F.div === 'perfess' && q([[b, a, cy]])) return;
          if (F.div === 'perpale' && q([[b, a, cx]], true)) return;
          if (F.div === 'tierfess' && q([1, 2].map(i => [[b, a], [c, b]][i - 1].concat(B[1] + bh * i / 3 + dy)))) return;
          if (F.div === 'tierpale' && q([1, 2].map(i => [[b, a], [c, b]][i - 1].concat(B[0] + bw * i / 3 + dx)), true)) return;
          if ((F.div === 'barry' || F.div === 'paly') && !nested && find(LINES, line)) {
            const up = F.div === 'paly', from = up ? B[0] : B[1], size = (up ? bw : bh) / F.n, d = up ? dx : dy, more = d ? 2 * F.n : 0, end = up ? B[2] : B[3];
            for (let i = 1 - more; i < F.n + more; i += 2) { const p = from + d + size * i; if (p < from - 0.001 || p > end - 0.001) continue; if (p + size > end - 0.001) edge(b, a, line, p, 1, up); else stripe(b, line, up ? p + size / 2 : 0, up ? 0 : p + size / 2, up ? 90 : 0, size); }
            if (near || line === 'invected') say(); return;
          }
          if (ps && !nested && !moved && F.div === 'quarterly' && find(LINES, line) && line !== 'engrailed' && line !== 'invected') { all('ps_special_canvas_quarterly_' + (find(LINES, line)[0].includes('undy') ? 'undy' : 'indented'), [a, b]); if (near) say(); return; }
          if (whole && F.div === 'perchev' && LINES[line] === SCALLOPS) { const p = find(LINES, line), top = cy - u * 0.1, v = 0.2, ok = vee(b, cx, top, v, 0.9, false, p); if (ok) { wedge(b, cx, top + v * 0.6, 0.9, 'down'); if (near || line === 'invected') say(); return; } }
        }
        if (line !== 'straight') say();
        if ((nested || F.div !== 'chequy') && exact(as('straight'))) return;
        if (nested) return say();
        // A pattern that repeats every step across, and every step * high down. Copies lie exactly a number of steps apart, so they are alike where they overlap
        const tiled = (tex, cols, step, high) => { const x = ((dx % step) + step) % step, y = ((dy / high % step) + step) % step, more = v => v > 0.001 ? [v - step, v - step + 1 - step] : [0]; more(x).forEach(p => more(y).forEach(q => put(tex, cols, 0.5 + p, (0.5 + q) * high, 1, high))); };
        if (whole) switch (F.div) {
          case 'tierpall': rect(b, 0, 0, cx, 1); rect(c, cx, 0, 1, 1); return wedge(a, cx, cy, 1, 'up');
          case 'perbend': return slab(b, cx, cy, 1.05, 1);
          case 'perbends': return slab(b, cx, cy, -1.05, 1);
          case 'perchev': return wedge(b, cx, cy - u * 0.1, 0.9, 'down');
          case 'persalt': wedge(b, cx, cy, 1.05, 'left'); return wedge(b, cx, cy, 1.05, 'right');
          case 'gyronny': { const z = 2 * Math.max(cx, 1 - cx, cy, 1 - cy); return put('gyronny_08', [a, b], cx, cy, -z, z); }
          case 'bendy': { const st = 2 / F.n, more = moved ? 2 * F.n : 0; for (let i = 1 - more; i < F.n + more; i += 2) { const k = (1 - st * (i + 0.5) + dx - dy) / 2; if (Math.abs(k) < 0.5 + st) bar(b, 0.5 + k, 0.5 - k, 45, st / Math.SQRT2); } return; }
          case 'chequy': return tiled('checkers_06', [b, a], 1 / 3, 1);
          case 'lozengy': return tiled('checkers_diagonal_6x6', [b, a], 1 / 6, 1.4);
          case 'lozbend': { const z = 6 / 5.2, r = -40 * rad; [-2, 3].forEach(i => [-1, 1].forEach(j => { const p = i / 6 * z, q = (j / 3 + 1 / 6) * z; put('checkers_diagonal_6x3', [b, a], 0.5 + dx + p * Math.cos(r) - q * Math.sin(r), 0.5 + dy + p * Math.sin(r) + q * Math.cos(r), z, z, -40); })); return; }
        }
        if (moved || Math.abs(Math.log(bh / bw)) > 0.4) say(); // in a narrow part of the arms the slant is another
        switch (F.div) {
          case 'tierpall': { const r = Math.min(cx - B[0], B[2] - cx, cy - B[1]); rect(b, 0, 0, cx, 1); rect(c, cx, 0, 1, 1); put('pile_mask', [a], cx, B[1] + r / 0.984 / 2, r / 0.25, r / 0.984, 180); const low = B[1] + r - 0.004; rect(b, 0, low, cx, 1); return rect(c, cx, low, 1, 1); }
          case 'perbend': return all('triangle_mask', [b]);
          case 'perbends': return all('triangle_mask', [b], true);
          case 'perchev': { const top = cy - u * 0.1, h = Math.min(bw * 0.45, B[3] - top) / 0.984, low = top + h * 0.984; if (h < 0.02) return; put('pile_mask', [b], mx, low - h / 2, bw / 0.5, h); if (!isFur(a)) rect(a, 0, low - h - 0.004, 1, low - h + 0.004); return rect(b, 0, low - 0.004, 1, 1); }
          case 'persalt': return all('per_saltire', [a, b]);
          case 'gyronny': return all('gyronny_08', [a, b], true);
          case 'bendy': if (F.n > 10 || F.n % 2) say(); return all(F.n < 5 ? 'bendy_04' : F.n < 7 ? 'bendy_06' : F.n < 9 ? 'bendy_08' : 'bendy_10', [a, b]);
          case 'chequy': return all('checkers_06', [b, a]);
          case 'lozengy': return all('lozengy', [b, a]);
          case 'lozbend': return all('lozengy_bend', [b, a]);
        }
      }

      function ord(o) {
        const D = H.ordinaries[o.id], t = o.t, cx = X(e.cx), cy = Y(e.cy), th = L(e.t), u = L(fr.u), dy = L(e.dy), line = D.lines ? o.line : 'straight', plain = line === 'straight', say = () => rough.add(cap(H.noun(D, 1)));
        const fur = isFur(t) && (isVair(t) ? 'vair' : 'ermine'), cols = fur ? fur === 'vair' ? ['azure', 'argent'] : [H.tin(t).spot, t] : [t], moved = !!(e.dx || e.dy), wide = (o.w || 1) !== 1;
        if (H.model.cot(o)) cotises();
        // The colour under it, if nothing but a plain field lies there
        const under = plan[index - 1].kind === 'field' && plan[index - 1].field, ground = under && under.div === 'plain' && !isFur(under.t[0]) ? under.t[0] : null;
        if (o.id === 'escutcheon') {
          const k = L(fr.u * 0.34) / 200 * (o.w || 1), w = 200 * k, h = 240 * k, x = cx - w / 2, y = cy - h / 2;
          if (o.inner) inside[(at.k * fr.u * 0.34 / 200 * (o.w || 1)).toFixed(6)] = H.render.flat(H.shapes.heater.d).map(p => [x + p[0] * k, y + p[1] * k]);
          else if (fur) rough.add(cap(H.tn(t)));
          return fill('escutcheon', [o.inner ? (o.inner.quarter ? H.model.at(o.inner, 'coat') : o.inner.coat).field.t[0] : t], [x, y, x + w, y + h]);
        }
        if (o.t2 && o.id !== 'bordure') { [t, o.t2].filter(isFur).forEach(x => rough.add(cap(H.tn(x)))); if (!plain) say(); if (nested || !checked()) { say(); ord(Object.assign({}, o, { t2: null, cot: null })); } return; }
        if (fur) { if (ps && !nested && !moved && furred()) return; rough.add(cap(H.tn(t))); }
        const as = line => Object.assign({}, e, { ord: Object.assign({}, o, { line, cot: null }) }), near = LIKE[line];
        const bands = Array.from({ length: o.n }, (_, i) => (i - (o.n - 1) / 2) * th * 1.9);
        if (o.id === 'label') { if (nested) return say(); if (o.pts && o.pts !== 3) say(); // the game only has three points
          const a = X(fr.area[0] + fr.area[2] * 0.06) + L(e.dx), y = Y(fr.labelY) + dy; return fill('label_03', [t], [a, y, a + L(fr.area[2] * 0.88), y + u * 0.15]); }
        if (o.id === 'chain' || o.id === 'chains') return chain();
        if (H.render.RIMS.includes(o.id)) return border();
        if (exact(as('straight'), plain ? Infinity : -1)) return;
        if (!plain && (SQUARE.includes(line) || line === 'raguly') && exact(as(near || line), MOST)) { if (near) say(); return; }
        if (!plain && !nested && lined()) { if (near) say(); return; }
        if (!plain) say(); if (exact(as('straight'))) return;
        if (nested) say();
        if (whole) switch (o.id) {
          case 'bend': case 'bends': { const d = o.id === 'bend' ? 46 : -46; return bands.forEach(q => bar(t, cx - Math.sin(d * rad) * q, cy + Math.cos(d * rad) * q, d, th)); }
          case 'saltire': bar(t, cx, cy, 46, th * 0.84); return bar(t, cx, cy, -44, th * 0.84);
          case 'chevron': return bands.forEach(q => vee(t, cx, cy - u * 0.24 + q * 1.05, th * 1.3, 0.88));
          case 'pall': { const k = th * 0.45; vee(t, cx, cy + k * 1.414, k * 2.828, 1, true); return rect(t, cx - k, cy, cx + k, 1); }
          case 'pile': return wedge(t, cx, B[1] + bh * 0.84 + dy, 2.8, 'up');
        }
        // In a part of the arms the emblem covers exactly that part, and gets the nearest thickness there is
        if ((moved || wide || Math.abs(Math.log(bh / bw)) > 0.4) && !nested) say();
        const R = !nested ? B : o.id === 'chevron' ? [B[0], B[1], B[2], B[1] + bh * 0.8] : o.id === 'bend' ? [B[0], B[1], B[0] + bw * 0.84, B[1] + bh * 0.7] : [B[0] + bw * 0.16, B[1], B[2], B[1] + bh * 0.7];
        const cover = (tex, flip, turn) => put(tex, [t], (R[0] + R[2]) / 2, (R[1] + R[3]) / 2, (flip ? -1 : 1) * (R[2] - R[0]), R[3] - R[1], turn), own = list => list.find(x => EMBLEMS[x]);
        switch (o.id) {
          case 'bend': case 'bends': { const v = th * Math.hypot(1 / bw, 1 / bh), one = BENDS.filter(x => EMBLEMS[x[0]]).sort((a, b) => Math.abs(Math.log(a[1] / v)) - Math.abs(Math.log(b[1] / v)))[0][0]; return cover(o.n === 1 ? one : 'bends_0' + o.n, o.id === 'bends'); }
          case 'chevron': if (o.n > 1 && !nested) return cover(own([['ps_ord_chevrons_two', 'ordinary_chevron_2'], ['ps_ord_chevrons_three', 'ordinary_chevron_3']][o.n - 2]));
          { // this one has nothing along its upper and lower edge, so it can stand anywhere. Two on top of each other make it thicker
            const k = bw * 0.44 / 0.477, own = 0.2 * k, v = th * 1.3, low = B[1] + bh * (nested ? 0.68 : 1) - 0.477 * k; bands.forEach(q => { const top = Math.max(B[1], Math.min(low - Math.max(own, v), cy - u * 0.24 + q * 1.05)), n = nested ? 1 : Math.max(1, Math.ceil(v / own - 0.15)); for (let i = 0; i < n; i++) put('chevron_in_chief', [t], mx, top + (n > 1 ? (v - own) * i / (n - 1) : 0) + (0.5 - 0.023) * k, bw, k); }); return; }
          case 'saltire': if (!nested) cover(own(['ps_ord_saltire', 'cat_ordinary_saltire_6', 'ordinary_saltire_5'])); return;
          case 'pall': if (!nested) cover('ordinary_pall_5'); return;
          case 'pile': if (!nested) cover('pile_mask', false, 180); return;
        }

        // The cotises as plain bands. Neither the game nor the mods have a potent band, and it must not be pieced together from small blocks. In a part of the arms there are no slanting bands that fit
        function cotises() {
          const { style, t } = o.cot, s = H.render.cotSize(o, fr), name = H.T('Ledsagende lister', 'Cotises'), potent = style === 'potent', w = L(s.w) * (potent ? 0.5 : 1), off = th / 2 + L(s.gap + s.w / 2);
          if (!['fess', 'pale'].includes(o.id) && !whole) { missing.add(name); return; } if (potent || isFur(t)) rough.add(name);
          if (o.id === 'chevron') { const c = Math.cos(Math.atan(0.88)), mid = cy - u * 0.24 + th * 0.65, far = (th * 0.65 * c + L(s.gap + s.w / 2)) / c; [-1, 1].forEach(k => vee(t, cx, mid + k * far - w / c / 2, w / c, 0.88)); return; }
          [-1, 1].forEach(k => { const q = k * off; if (o.id === 'fess') rect(t, 0, cy + q - w / 2, 1, cy + q + w / 2); else if (o.id === 'pale') rect(t, cx + q - w / 2, 0, cx + q + w / 2, 1); else { const d = o.id === 'bend' ? 46 : -46; bar(t, cx - Math.sin(d * rad) * q, cy + Math.cos(d * rad) * q, d, w); } });
        }
        // Patterned lines with whole emblems. Returns false if the mods and the game have none that fits
        function lined() {
          const other = line === 'invected' && ground, sub = line === 'invected' && !other ? 'engrailed' : line; if (line === 'invected' && !other) say();
          if (['fess', 'pale'].includes(o.id)) {
            const up = o.id === 'pale', deg = up ? 90 : 0, p = find(LINES, sub); if (!p) return false;
            if (other) { bands.forEach(q => { const m = (up ? cx : cy) + q, w = th * 0.44; part(t, m - th / 2, m + th / 2, up); [-1, 1].forEach(s => wavy(ground, p, m + s * (th + w) / 2, w / p[1], up)); }); return true; }
            bands.forEach(q => stripe(t, sub, cx + (up ? q : 0), cy + (up ? 0 : q), deg, th)); return true;
          }
          const slope = line === 'invected' ? 'engrailed' : line, note = () => { if (line === 'invected') say(); return true; };
          if (o.id === 'cross') { if (!find(LINES, slope)) return false; stripe(t, slope, cx, cy, 0, th * 0.92); stripe(t, slope, cx, cy, 90, th * 0.92); return note(); }
          if (o.id === 'chief') return edge(t, other, sub, B[1] + bh * 0.28 + dy, -1);
          if (o.id === 'base') return edge(t, other, sub, B[1] + bh * 0.78 + dy, 1);
          if (o.id === 'chevron') { const p = find(LINES, slope); if (!whole || o.n > 1 || LINES[slope] !== SCALLOPS) return false; return vee(t, cx, cy - u * 0.24, th * 1.3, 0.88, false, p) && note(); }
          if (o.id === 'saltire') {
            if (slope === 'engrailed' && ps && !moved && !wide) { all('ps_ord_saltire_engrailed', [t]); return note(); }
            const p = whole && find(SLANTS, slope); if (!p || moved || p[1] > th * 0.84 / 0.695 * 1.4) return false; stripe(t, slope, cx, cy, 46, th * 0.84); stripe(t, slope, cx, cy, -46, th * 0.84); return note();
          }
          if (o.id === 'bend' || o.id === 'bends') {
            const d = o.id === 'bend' ? 46 : -46, p = find(SLANTS, slope);
            if (o.n === 1) { if (whole) return stripe(t, slope, cx, cy, d, th) && note(); if (!p || moved || wide) return false; all(p[0], [t], d < 0); return note(); }
            const more = !moved && !wide && { wavy: ps && o.n === 2 && 'ps_ord_bends_two_undy', nebuly: ps && o.n === 3 && 'ps_ord_bends_three_nebuly', embattled: o.n === 3 && (ps ? 'ps_ord_bends_three_embattled_counter' : 'bends_crenelated_03') }[line]; if (!more) return false;
            all(more, [t], d < 0); return true;
          }
          return false;
        }
        // The game has the arms of Navarre as one emblem, and a piece of chain with two round links that does not reach the edge of its texture, so it can be repeated along the edge of the field
        function chain() {
          say(); const w = o.w || 1; // the links have another shape
          if (o.id === 'chains') { const r = H.render.outline(e)[0].r[0], x = r.map(p => X(p[0])), y = r.map(p => Y(p[1])); const b = visible('chains'), HUB = 0.4515, my = Y(fr.cy), mx = X(fr.cx); // HUB: the height of the middle in the texture, which is laid on ours
            const sx = 0.97 * 2 * Math.min(mx - Math.min(...x), Math.max(...x) - mx) / (b[2] - b[0]), sy = 0.97 * Math.min((my - Math.min(...y)) / (HUB - b[1]), (Math.max(...y) - my) / (b[3] - HUB)); return put('chains', [t], mx, my - (HUB - 0.5) * sy, sx, sy); } // slightly smaller, so the lower links stay clear of the frame
          const { nodes } = H.render.chainOf(fr, w, false), GAP = 0.545; // GAP: from one round link to the next in the texture
          nodes.forEach((a, i) => { const b = nodes[(i + 1) % nodes.length], dx = X(b[0]) - X(a[0]), dy = Y(b[1]) - Y(a[1]), z = Math.hypot(dx, dy) / GAP; put('chain', [t], (X(a[0]) + X(b[0])) / 2, (Y(a[1]) + Y(b[1])) / 2, z, z, Math.atan2(dy, dx) / rad - 90); });
        }
        // The lines along the edge of the field
        function border() {
          const list = H.render.outline(e), rings = list.filter(x => x.r && x.r.length > 1), box = r => { const x = r.map(p => X(p[0])), y = r.map(p => Y(p[1])); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
          if (nested) return say(); if (!plain) say(); // the bordures in the game have a straight edge
          if (whole && o.id === 'bordure') { // the hole in the emblem gets the size of ours. If the emblem then does not reach the edge, blocks fill the rest
            const h = box(rings[0].r[1]), sx = (h[2] - h[0]) / 0.609, sy = (h[3] - h[1]) / 0.773, x = (h[0] + h[2]) / 2, y = (h[1] + h[3]) / 2 + 0.004 * sy; if (o.t2 && sx < 1) say();
            put(o.t2 ? 'border_shield_compony' : 'border_shield', o.t2 ? [o.t2, t] : [t], x, y, sx, sy); const a = x - sx / 2 + 0.01, b = y - sy / 2 + 0.01, c = x + sx / 2 - 0.01, d = y + sy / 2 - 0.01;
            if (a > 0.01) rect(t, 0, 0, a, 1); if (b > 0.01) rect(t, 0, 0, 1, b); if (c < 0.99) rect(t, c, 0, 1, 1); if (d < 0.99) rect(t, 0, d, 1, 1); return;
          }
          if (o.t2 || !whole && (o.id === 'tressureflory' || rings.some(x => x.r[0].length > 8))) say(); // at the curve of the shield the lines meet in a corner instead
          if (whole) {
            if (ground) rings.forEach(({ r }) => { fill('escutcheon', [t], box(r[0])); fill('escutcheon', [ground], box(r[1])); }); // a shield with a smaller one on top
            else { if (wide || o.id !== 'orle') say(); const outer = box(rings[0].r[0]); fill('orle', [t], outer); if (rings[1]) { const q = box(rings[1].r[0]); fill('orle', [t], q); } }
          } else rings.forEach(({ r }) => { const p = r.length > 1 && box(r[0]).map((v, i) => i < 2 ? Math.max(v, B[i]) : Math.min(v, B[i])), q = box(r[1]); rect(t, p[0], p[1], p[2], q[1]); rect(t, p[0], q[3], p[2], p[3]); rect(t, p[0], p[1], q[0], p[3]); rect(t, q[2], p[1], p[2], p[3]); });
          list.filter(x => x.lily && (whole || [[X(x.lily[0]) - B[0], B[2] - X(x.lily[0])], [Y(x.lily[1]) - B[1], B[3] - Y(x.lily[1])]].some(d => Math.min(...d) < u * 0.12))).forEach(({ lily: [x, y, turn, size] }) => { const b = visible('fleur'), s = L(size) / (b[3] - b[1]), a = turn * rad, ox = ((b[0] + b[2]) / 2 - 0.5) * s, oy = ((b[1] + b[3]) / 2 - 0.5) * s; put('fleur', [t], X(x) - (ox * Math.cos(a) - oy * Math.sin(a)), Y(y) - (ox * Math.sin(a) + oy * Math.cos(a)), s, s, turn); });
        }
        // An ordinary in two tinctures. One row of upright pieces is drawn with a few blocks, and the rest with whole emblems. Returns false if there is none
        function checked() {
          const n = H.patterns[H.model.patOf(o)].rows, cols = swap => swap ? [o.t2, t] : [t, o.t2], best = list => { const xs = list.filter(x => EMBLEMS[x[0]]), hit = xs.find(x => x[1] === n) || xs[xs.length - 1]; if (hit && hit[1] !== n) say(); return hit; };
          const bands = Array.from({ length: o.n }, (_, i) => (i - (o.n - 1) / 2) * th * 1.9);
          if (n === 1 && exact(Object.assign({}, e, { ord: Object.assign({}, o, { line: 'straight', cot: null }) }), MOST)) return true;
          if (['fess', 'pale', 'chief'].includes(o.id)) {
            const [tex, , size, swap, mid] = best(LEVEL), off = z => (0.5 - mid) * z / size, high = Math.max(0.01, bh * 0.28 + dy);
            if (o.id === 'chief') put(tex, cols(swap), mx, B[1] + high / 2 + off(high), bw, high / size); else bands.forEach(q => o.id === 'fess' ? put(tex, cols(swap), mx, cy + q + off(th), bw, th / size) : put(tex, cols(swap), cx + q - off(th), my, th / size, bh, 90));
            return true;
          }
          if (['bend', 'bends'].includes(o.id)) {
            const s = o.id === 'bend' ? 1 : -1, [tex, , size, swap] = best(SLOPING), v = th * Math.SQRT2, z = Math.max(1, v / size); if (o.n > 1 || moved || z * size > v * 1.6) return false;
            put(tex, cols(swap), whole ? cx : mx, whole ? cy : my, s * bw * z, bh * z); return true;
          }
          const tex = CHECKED[o.id]; if (!EMBLEMS[tex] || o.n > 1 || moved) return false; if (n !== 2 || wide || o.id === 'chevron') say(); all(tex, cols()); return true; // the chevron is steeper than ours
        }
        // The furs in Patrum Scuta. Returns true if one was drawn
        function furred() {
          const has = name => EMBLEMS['ps_' + name] && 'ps_' + name, count = ['', 'two_', 'three_', 'four_'][o.n - 1]; if (!plain) return false;
          if (o.id === 'fess') { const tex = has(`special_fur_${o.n === 1 ? 'fess' : 'bars_' + count.slice(0, -1)}_${fur}`); if (!tex) return false; const b = visible(tex), k = th * ((o.n - 1) * 1.9 + 1) / (b[3] - b[1]); put(tex, cols, mx, cy - ((b[1] + b[3]) / 2 - 0.5) * k, bw, k); return true; }
          if (o.id === 'bend' || o.id === 'bends') { const tex = o.n === 1 && has('special_fur_bend_' + fur); if (!tex) return false; const s = whole ? Math.max(1, th / 0.695 / 0.24) : 1; put(tex, cols, whole ? cx : mx, whole ? cy : my, (o.id === 'bends' ? -1 : 1) * bw * s, bh * s); return true; }
          if (o.id === 'chief') { const tex = has('special_fur_chief_' + fur); if (!tex) return false; fill(tex, cols, [B[0], B[1], B[2], B[1] + bh * 0.28 + dy]); return true; }
          if (o.id === 'bordure' && fur === 'vair' && whole && !o.t2) { all('ps_ord_bordure_vair', cols); return true; }
          return false;
        }
      }
      // In a part of the arms a slanting emblem runs from corner to corner through the middle, so the charges on it are moved to the same place on the emblem. Returns the new x and y
      function onOrd(c, x, y) {
        const o = c.place === 'ord' && !whole && !nested && H.model.centralOrd(e.coat); if (!o || o.free && (o.dx || o.dy) || !['bend', 'bends', 'saltire', 'pall', 'chevron'].includes(o.id)) return [x, y];
        const tilt = Math.tan((o.id === 'pall' ? 45 : 46) * rad), slope = bh / bw, a = x - X(fr.cx), b = y - Y(fr.cy); if (o.id === 'chevron' || o.id === 'pall' && b > -0.01) return [mx + a, o.id === 'pall' ? my + b : y];
        const s = o.id === 'bend' ? 1 : o.id === 'bends' ? -1 : o.id === 'pall' ? -Math.sign(a) : Math.sign(a * b), d = a * Math.hypot(1, tilt) / Math.hypot(1, slope); return [mx + d, my + s * d * slope + b - s * a * tilt];
      }
      function charge(c) {
        const hit = CHARGES[c.id]; if (!hit) { missing.add(name(c)); return; }
        const [first, over] = hit.replace(/^[~*]+/, '').split('+'), [marked, turned] = first.split('@'), tex = marked.replace('^', ''), mirrored = c.flip ? tex === marked : tex !== marked, extra = +turned || 0, n = EMBLEMS[tex][0], swap = EMBLEMS[tex][5], mod = /^(ps|cat)_/.test(tex), b = visible(tex), D = H.charges[c.id], w = L(e.w), h = L(e.h), [x, y] = onOrd(c, X(e.x), Y(e.y)), r = Math.max(w, h) / 2;
        if (c.arr === 'semy' && (whole ? x + r < 0 || y + r < 0 || x - r > 1 || y - r > 1 : x - r < B[0] || y - r < B[1] || x + r > B[2] || y + r > B[3])) return;
        if (/^\*?~/.test(hit)) rough.add(name(c)); if (isFur(c.t)) rough.add(cap(H.tn(c.t)));
        // The second colour is usually claws and tongue, and the third eyes and tusks. If the parts have several colours, the most used one gets the place
        const inks = ['claws', 'beak', 'legs', 'tongue', 'crown', 'axe', 'ring', 'horn', 'hoof', 'comb'].filter(k => D.parts[k]).map(k => [k, H.render.partOf(c, e.coat, k)]), used = t => t === c.t ? 0 : inks.filter(x => x[1] === t).length;
        const has = inks.length && inks.reduce((m, x) => used(x[1]) > used(m[1]) ? x : m)[0], detail = has ? H.render.partOf(c, e.coat, has) : D.details ? H.render.accentOf(c, e.coat) : c.t;
        const light = ['eye', 'teeth'].find(k => D.parts[k]), cols = n < 2 ? [c.t] : [c.t, detail, light ? H.render.partOf(c, e.coat, light) : mod ? detail : c.t]; if (swap) cols.splice(0, 2, detail, c.t);
        [...(FIXED[tex] || '')].forEach((k, i) => { if (k !== '-') cols[i + 1] = k === 'f' ? e.coat.field.t[0] : c.t; });
        // The emblem gets the size of our charge. If the proportions differ, it may be a little larger than the box, so it does not become tiny
        const side = extra % 180 === 90, bw = b[side ? 3 : 2] - b[side ? 1 : 0], bh = b[side ? 2 : 3] - b[side ? 0 : 1], p = w / bw, q = h / bh, s = Math.min(Math.sqrt(p * q), Math.min(p, q) * 1.3), rot = e.rot + (c.flip ? -extra : extra), a = rot * Math.PI / 180, ox = ((b[0] + b[2]) / 2 - 0.5) * s * (mirrored ? -1 : 1), oy = ((b[1] + b[3]) / 2 - 0.5) * s;
        // Details whose colour is not among the ones the emblem can show. White eyes and teeth are only mentioned if they were chosen
        const shown = cols.slice(0, n), lost = H.partKeys.filter(k => D.parts[k] && (!['eye', 'teeth'].includes(k) || c.parts && c.parts[k]) && !shown.includes(H.render.partOf(c, e.coat, k))).map(k => H.T(H.partName(c.id, k)[0], PARTS[k]));
        if (D.details && !over && !shown.includes(H.render.accentOf(c, e.coat))) lost.push(H.T('detaljer', 'details'));
        if (lost.length) colours.add(`${name(c)} (${lost.join(', ')})`);
        const draw = (tex, cols) => put(tex, cols, x - (ox * Math.cos(a) - oy * Math.sin(a)), y - (ox * Math.sin(a) + oy * Math.cos(a)), mirrored ? -s : s, s, rot);
        draw(tex, cols); if (over) draw(over, [H.render.accentOf(c, e.coat)]);
      }
    });

    const base = (design.quarter ? H.model.at(design, 'coat') : design.coat).field.t[0], num = v => v.toFixed(6), groups = [];
    // Copies of the same emblem in the same colours share a block, as in the game's own text. A higher depth is further back
    out.forEach((o, i) => { const key = o.tex + o.cols.join(), g = groups[groups.length - 1], at = Object.assign({ depth: out.length - 1 - i + 0.01 }, o); if (g && g.key === key) g.list.push(at); else groups.push({ key, tex: o.tex, cols: o.cols, list: [at] }); });
    const text = `coa_rd_dynasty_1={\n\tcustom=yes\n\tpattern="${pattern ? 'ps_' + pattern[0] : 'pattern_solid'}.dds"\n\tcolor1=${colour(pattern ? pattern[1] : base)}\n${pattern ? `\tcolor2=${colour(pattern[2])}\n` : ''}` + groups.map(g => `\tcolored_emblem={\n${g.cols.map((c, i) => `\t\tcolor${i + 1}=${c}\n`).join('')}\t\ttexture="${/^(ps|cat)_/.test(g.tex) ? '' : 'ce_'}${g.tex}.dds"\n` +
      g.list.map(o => `\t\tinstance={\n\t\t\tposition={ ${num(o.x)} ${num(o.y)} }\n\t\t\tscale={ ${num(o.sx)} ${num(o.sy)} }\n\t\t\tdepth=${num(o.depth)}\n${o.rot ? `\t\t\trotation=${o.rot}\n` : ''}\t\t}\n`).join('') + '\t}\n').join('') + '}\n';
    ['countervair', 'potent', 'kursch'].forEach(t => { if (H.model.keys(design).some(k => JSON.stringify(H.model.at(design, k)).includes(`"${t}"`))) rough.add(cap(H.tn(t))); });
    const game = [H.model.crestOf(design) && H.T('hjelm og hjelmtegn', 'helm and crest'), design.shape === 'badge' && H.T('felt bag figuren', 'field behind the charge'),
      (design.shape !== 'heater' || design.palette !== 'klar' || design.shade) && H.T('form og farvetoner', 'shape and shades')].filter(Boolean);
    return { text, missing: [...missing], rough: [...rough].filter(x => !missing.has(x)), colours: [...colours], game };
  }
  return { write, SHIELD };
})();
