// Draws a design as standalone SVG text. Knows nothing about the user interface.
window.H = window.H || {};

H.render = (function () {
  const INK = '#1b1714';
  const f = n => Math.round(n * 100) / 100;
  let uid = 0;

  /* ---------- Lines of partition ---------- */
  // Returns [u, v] for one period; v = 1 points outwards from the surface.
  const PATTERNS = {
    wavy: { len: 1, amp: 1, pts: seq(12, u => [u, Math.sin(u * 2 * Math.PI)]) },
    engrailed: { len: 0.9, amp: 1, pts: seq(10, u => [u, 1 - 2 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 2)))]) },
    invected: { len: 0.9, amp: 1, pts: seq(10, u => [u, -1 + 2 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 2)))]) },
    indented: { len: 0.6, amp: 1, pts: [[0, -1], [0.5, 1]] },
    dancetty: { len: 1.5, amp: 1.9, pts: [[0, -1], [0.5, 1]] },
    embattled: { len: 1.1, amp: 1.1, pts: [[0, -1], [0.25, -1], [0.25, 1], [0.75, 1], [0.75, -1]] },
    nebuly: { len: 1.3, amp: 1.3, pts: seq(20, u => [u - 0.17 * Math.sin(u * 4 * Math.PI), Math.sin(u * 2 * Math.PI)]) },
    raguly: { len: 1.1, amp: 1.2, pts: [[0, -1], [0.2, -1], [0.38, 1], [0.78, 1], [0.6, -1]] },
    grady: { len: 1.4, amp: 1.4, pts: [[0, -1], [0.15, -1], [0.15, 0], [0.32, 0], [0.32, 1], [0.68, 1], [0.68, 0], [0.85, 0], [0.85, -1]] },
    potenty: { len: 1.3, amp: 1.3, pts: [[0, -1], [0.325, -1], [0.325, 0], [0.175, 0], [0.175, 1], [0.825, 1], [0.825, 0], [0.675, 0], [0.675, -1]] },
    sapine: { len: 1.2, amp: 1.8, pts: [[0.04, -1], [0.3, -0.33], [0.14, -0.33], [0.38, 0.33], [0.26, 0.33], [0.5, 1], [0.74, 0.33], [0.62, 0.33], [0.86, -0.33], [0.7, -0.33], [0.96, -1]] },
    linden: { len: 1.5, amp: 1.9, pts: [[0, -1], [0.46, -1], [0.46, -0.45], [0.38, -0.62], [0.27, -0.6], [0.2, -0.35], [0.23, 0.05], [0.36, 0.5], [0.5, 1], [0.64, 0.5], [0.77, 0.05], [0.8, -0.35], [0.73, -0.6], [0.62, -0.62], [0.54, -0.45], [0.54, -1]] }
  };
  function seq(n, fn) { const r = []; for (let i = 0; i < n; i++) r.push(fn(i / n)); return r; }

  // Where in the period the pattern has its top, bottom and middle (going up or down): [u, next point, v].
  const PHASE = {
    wavy: { up: [0, 1, 0], down: [0.5, 7, 0] }, engrailed: { top: [0, 1, 1], up: [0.067, 1, 0] }, invected: { low: [0, 1, -1], up: [0.067, 1, 0] },
    indented: { top: [0.5, 2, 1], up: [0.25, 1, 0], down: [0.75, 2, 0] }, dancetty: { top: [0.5, 2, 1], up: [0.25, 1, 0], down: [0.75, 2, 0] },
    embattled: { top: [0.5, 3, 1], low: [0, 1, -1], up: [0.25, 2, 0], down: [0.75, 4, 0] }, nebuly: { low: [0.75, 16, -1], up: [0, 1, 0] }, raguly: { low: [0.9, 5, -1], up: [0.29, 2, 0] },
    grady: { low: [0, 1, -1], up: [0.235, 3, 0] }, potenty: { low: [0, 1, -1], up: [0.25, 3, 0] }, sapine: { low: [0, 0, -1], up: [0.26, 3, 0] }, linden: { low: [0, 1, -1], up: [0.226, 6, 0] }
  };
  // The pattern seen from a corner: [distance, amplitude]. The two edges at the corner mirror each other and meet on the angle bisector.
  // T = tan(half the turn): positive at an outward corner, negative at an inward one and 0 where two lines cross.
  function fromCorner(style, unit, T, L, arriving) {
    const pt = PATTERNS[style], len = unit * pt.len, amp = unit * 0.22 * pt.amp, m = amp * Math.abs(T), out = T > 0, P = PHASE[style], zig = style === 'indented' || style === 'dancetty';
    const side = p => p[0] + p[1] * T;
    let ph, c, v0; // phase, where the phase lies, and the corner's own amplitude
    if (!T) { v0 = 0; if (P.down) { ph = arriving ? P.down : P.up; c = 0; } else { ph = P.up; c = 1.15 * amp + (style === 'nebuly' || style === 'potenty' ? 0.1 * unit : 0); } }
    else if (style === 'wavy') { ph = out ? P.up : P.down; c = 0; v0 = 0; }
    else if (zig) { ph = !out ? P.top : T > 2 ? P.down : P.up; c = out ? 0 : m; v0 = out ? 0 : 1; }
    else if (style === 'engrailed') { ph = P.top; c = out ? 0 : m; v0 = 1; }
    else if (style === 'invected') { ph = P.low; c = out ? m / 2 - len / 2 : 0.6 * m; v0 = -1; }
    else if (style === 'embattled' && out) { ph = P.top; c = Math.max(1.6 * m, len / 4 - m) - len / 4; v0 = 1; }
    else { ph = P.low; c = out ? m + (T > 2 ? len / 4 : 0) : m - 0.1 * len; v0 = -1; }
    const run = end => { const r = []; for (let j = ph[1]; ; j++) { const q = pt.pts[j % pt.pts.length], s = c + (q[0] + Math.floor(j / pt.pts.length) - ph[0]) * len; if (s > end) return r; r.push([s, q[1] * amp]); } };
    // At an outward point the pattern is pushed out until there is room for the first notch.
    if (out && (zig || style === 'wavy' || style === 'engrailed')) while (c < L / 2 && run(c + 3 * m + 2 * len).some(q => side(q) < (style === 'engrailed' && T < 2 ? 1 : 0.35) * m)) c += 0.05 * m;
    let r = style === 'invected' && out ? [] : [[-v0 * amp * T, v0 * amp]];
    r.push([c, ph[2] * amp], ...run(L));
    // Everything before the last crossing of the angle bisector belongs to the other edge.
    let i = r.length - 1;
    while (i >= 0 && side(r[i]) > -1e-6) i--;
    if (T && i >= 0 && i < r.length - 1) { const a = r[i], b = r[i + 1], k = side(a) / (side(a) - side(b)); r = [[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], ...r.slice(i + 1)]; }
    return r;
  }
  // t0/t1: the corner's T when the neighbouring edge at a/b is also patterned (otherwise undefined).
  function edge(a, b, style, unit, t0, t1) {
    const pt = PATTERNS[style];
    if (!pt) return [a];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, at = (s, y) => [a[0] + ux * s + uy * y, a[1] + uy * s - ux * y];
    if (t0 !== undefined) return fromCorner(style, unit, t0, L).map(p => at(p[0], p[1]));
    if (t1 !== undefined) return [a, ...fromCorner(style, unit, t1, L, true).reverse().map(p => at(L - p[0], p[1]))];
    const n = Math.max(2, Math.round(L / (unit * pt.len))), amp = unit * 0.22 * pt.amp, out = [a];
    for (let i = 0; i < n; i++) for (const [u, v] of pt.pts) out.push(at((i + u) * L / n, v * amp));
    return out;
  }
  // Clockwise polygon; `only` says which edges are patterned (otherwise all).
  function poly(pts, style, unit, only) {
    const N = pts.length, on = i => !only || only.includes(i); let r = [];
    const turn = i => { const o = pts[(i + N - 1) % N], p = pts[i], q = pts[(i + 1) % N], ax = p[0] - o[0], ay = p[1] - o[1], bx = q[0] - p[0], by = q[1] - p[1], t = Math.tan(Math.atan2(ax * by - ay * bx, ax * bx + ay * by) / 2); return Math.abs(t) < 1e-9 ? 0 : t; };
    pts.forEach((p, i) => { const j = (i + 1) % N; r = r.concat(edge(p, pts[j], on(i) ? style : 'straight', unit, on((i + N - 1) % N) ? turn(i) : undefined, on(j) ? turn(j) : undefined)); });
    return 'M' + r.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
  }
  // A closed outline with the pattern along it, for bordures. r: the points of the outline, clockwise; v = 1 points into the field.
  // The outline is divided at its corners. Each stretch gets a whole number of periods, and the two edges at a corner meet on the angle bisector, as in fromCorner.
  function trimmed(r, style, unit) {
    const pt = PATTERNS[style], amp = unit * 0.22 * pt.amp, n = r.length, sum = [0]; r.forEach((p, i) => { const q = r[(i + 1) % n]; sum.push(sum[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
    const L = sum[n], at = s => { s = ((s % L) + L) % L; let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (sum[m] <= s) a = m; else b = m; } const p = r[a], q = r[(a + 1) % n], k = (s - sum[a]) / (sum[a + 1] - sum[a] || 1); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    const dir = (a, b) => { const p = at(a), q = at(b); return Math.atan2(q[1] - p[1], q[0] - p[0]); }, turn = s => { const d = dir(s, s + 2) - dir(s - 2, s); return Math.atan2(Math.sin(d), Math.cos(d)); };
    const bends = r.map((p, i) => ({ s: sum[i], a: turn(sum[i]) })).filter(c => Math.abs(c.a) > 0.5), far = (a, b) => { const d = Math.abs(a - b); return Math.min(d, L - d); };
    const corners = bends.filter((c, i) => !bends.some((q, j) => far(q.s, c.s) < 3 && (Math.abs(q.a) > Math.abs(c.a) || Math.abs(q.a) === Math.abs(c.a) && j < i))), whole = !corners.length; if (whole) corners.push({ s: 0, a: 0 });
    // The pattern begins at its lowest point (engrailed: at the tip), so it is the same on both sides of a corner
    const first = style === 'wavy' || style === 'nebuly' ? pt.pts.length * 0.75 : 0, sh = first / pt.pts.length, wave = pt.pts.slice(first).map(q => [q[0] - sh, q[1]]).concat(pt.pts.slice(0, first).map(q => [q[0] + 1 - sh, q[1]])), v0 = wave[0][1], out = [];
    const bare = T => T > 1.5 ? 1.5 * amp * T : -Infinity; // in a very narrow point there is no room for the pattern on both sides, so it stops before the tip
    corners.forEach((c, i) => {
      const next = corners[(i + 1) % corners.length], end = i + 1 < corners.length ? next.s : next.s + L, len = end - c.s, m = Math.max(1, Math.round(len / (unit * pt.len))), T0 = Math.tan(c.a / 2), T1 = Math.tan(next.a / 2);
      const put = (s, y) => { const a = Math.max(c.s + 0.01, Math.min(end - 0.02, s - 0.7)), b = Math.min(end - 0.01, Math.max(c.s + 0.02, s + 0.7)), t = dir(a, b), k = Math.max(c.s, Math.min(end - 1e-6, s)), q = at(k), x = s - k; out.push([q[0] + Math.cos(t) * x - Math.sin(t) * y, q[1] + Math.sin(t) * x + Math.cos(t) * y]); };
      put(c.s + (whole ? 0 : v0 * amp * T0), v0 * amp); if (len < unit * pt.len * 0.5) return;
      for (let j = 0; j < m; j++) wave.forEach(([x, v], k) => { if (!j && !k) return; const s = (j + x) * len / m, y = v * amp; if (whole || s >= Math.max(y * T0, bare(T0)) && len - s >= Math.max(y * T1, bare(T1))) put(c.s + s, y); });
    });
    // In narrow corners the line can cross itself. The small loop is cut off where it crosses
    const cross = (a, b, c, d) => { const x = b[0] - a[0], y = b[1] - a[1], v = d[0] - c[0], w = d[1] - c[1], det = x * w - y * v; if (Math.abs(det) < 1e-9) return null; const k = ((c[0] - a[0]) * w - (c[1] - a[1]) * v) / det, m = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / det; return k > 0 && k < 1 && m > 0 && m < 1 ? [a[0] + x * k, a[1] + y * k] : null; };
    const loop = Math.min(40, out.length >> 2), N0 = out.length; for (let turn = 0; turn < 2; turn++) { // the second time from another starting point, so a loop across the first point is found too
      for (let i = 0; i + 2 < out.length; i++) for (let j = Math.min(i + loop, out.length - 2); j > i + 1; j--) { const p = cross(out[i], out[i + 1], out[j], out[j + 1]); if (p) { out.splice(i + 1, j - i, p); break; } }
      out.push(...out.splice(0, N0 >> 1)); }
    return 'M' + out.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z';
  }
  /* ---------- Fills ---------- */
  function painter(design, unit) {
    const id = 'h' + (++uid), pal = H.palettes[design.palette], defs = {};
    // fig: fill for a charge, where black is slightly lighter than elsewhere
    function fill(t, fig) {
      const d = H.tin(t);
      // Very dark free colours are lightened on charges, like black, so the lines can be seen
      if (d.kind === 'free') return fig && H.luminance(t) < H.luminance(pal.sortFigur) ? pal.sortFigur : t;
      if (d.kind !== 'fur') return fig && t === 'sable' ? pal.sortFigur : pal[t];
      const lift = fig && d.base === 'sable';
      const key = `${id}-${t}${lift ? '-fig' : ''}`;
      if (!defs[key]) {
        const a = lift ? pal.sortFigur : pal[d.base], b = pal[d.spot], k = f(unit / 200), tile = (h, x) => `<pattern id="${key}" width="40" height="${h}" patternUnits="userSpaceOnUse" patternTransform="scale(${k})"><rect width="40" height="${h}" fill="${a}"/>${x}</pattern>`;
        // countervair: the bells of the second row hang from the first. potent: crutches, every other row moved half a step. kursch: rows of tufts of hair
        if (t === 'countervair') defs[key] = tile(48, `<path d="M0 24C6 22 9 18 9 12C9 6 13 2 20 0C27 2 31 6 31 12C31 18 34 22 40 24C34 26 31 30 31 36C31 42 27 46 20 48C13 46 9 42 9 36C9 30 6 26 0 24Z" fill="${b}"/>`);
        else if (t === 'potent') defs[key] = tile(48, `<path d="M15 0H25V12H35V24H5V12H15ZM0 24H5V36H15V48H0ZM40 24H35V36H25V48H40Z" fill="${b}"/>`);
        else if (t === 'kursch') defs[key] = tile(36, `<path d="${[[0, 0], [20, 0], [-10, 18], [10, 18], [30, 18]].map(p => `M${p[0] + 2} ${p[1] + 2}q1 10 8 15q7 -5 8 -15q-3 8 -8 11.5q-5 -3.5 -8 -11.5ZM${p[0] + 6} ${p[1] + 2}q0.5 5 3 8q-1 -4 -1.2 -8ZM${p[0] + 14} ${p[1] + 2}q-0.5 5 -3 8q1 -4 1.2 -8Z`).join('')}" fill="${b}"/>`);
        else defs[key] = t === 'vair'
          ? `<pattern id="${key}" width="40" height="48" patternUnits="userSpaceOnUse" patternTransform="scale(${k})"><rect width="40" height="48" fill="${a}"/><path d="M0 24C6 22 9 18 9 12C9 6 13 2 20 0C27 2 31 6 31 12C31 18 34 22 40 24ZM-20 48C-14 46 -11 42 -11 36C-11 30 -7 26 0 24C7 26 11 30 11 36C11 42 14 46 20 48ZM20 48C26 46 29 42 29 36C29 30 33 26 40 24C47 26 51 30 51 36C51 42 54 46 60 48Z" fill="${b}"/></pattern>`
          : `<pattern id="${key}" width="36" height="44" patternUnits="userSpaceOnUse" patternTransform="scale(${k})"><rect width="36" height="44" fill="${a}"/>${[[9, 2], [27, 24]].map(p => `<path transform="translate(${p[0]} ${p[1]})" d="M0 5C1 10 4 14 6 17C3 16 2 16 0 19C-2 16 -3 16 -6 17C-4 14 -1 10 0 5Z" fill="${b}"/><circle cx="${p[0]}" cy="${p[1] + 2}" r="1.7" fill="${b}"/><circle cx="${p[0] - 3.4}" cy="${p[1] + 5.4}" r="1.7" fill="${b}"/><circle cx="${p[0] + 3.4}" cy="${p[1] + 5.4}" r="1.7" fill="${b}"/>`).join('')}</pattern>`;
      }
      return `url(#${key})`;
    }
    // Identical charges are put in <defs> once and reused, so the file does not grow with their number.
    const once = {};
    function shared(key, make) {
      if (!once[key]) { const g = make(), sid = `${id}-f${Object.keys(once).length}`; defs['f|' + key] = `<g id="${sid}">${g.svg}</g>`; once[key] = { w: g.w, h: g.h, svg: `<use href="#${sid}"/>` }; }
      return once[key];
    }
    let clips = 0;
    return { id, fill, shared, design, clip: () => `${id}-k${++clips}`, defs:() => Object.values(defs).join('') };
  }

  /* ---------- Frames: field, centre and position ---------- */
  function frame(w, h, area, d, crossX) {
    return { w, h, d, area: area.slice(), u: Math.min(w, h), cx: area[0] + area[2] / 2, cy: area[1] + area[3] / 2, crossX };
  }

  // A movable cross on the cross flag is measured from crossX. When centred, the cross behaves like everything else.
  const hoisted = (o, fr) => !!(o && fr.crossX && o.id === 'cross' && o.free);

  /* ---------- Field ---------- */
  function drawField(c, fr, P) {
    if (P.homes) return ''; // only measuring, see measure()
    if (P.log) { P.log.push({ kind: 'field', field: c.field, fr, at: P.at }); return ''; }
    const F = c.field, base = `<rect x="-40" y="-40" width="${f(fr.w + 80)}" height="${f(fr.h + 80)}" fill="${P.fill(F.t[0])}"/>`;
    if (F.div === 'plain') return base;
    return base + (F.free ? handle(P, fr, 'field.0', H.T('inddelingen', 'the division'), F.dx || 0, F.dy || 0, division(F, fr, P)) : division(F, fr, P));
  }
  // The division without the base. A movable division extends far outside so it reaches the edge when moved.
  function division(F, fr, P) {
    const { w, h, cx, cy, u } = fr, o = F.free ? w + h : 40, unit = u / 7, more = F.free ? 1 : 0;
    let s = '';
    const B = P.fill(F.t[1]), p = (pts, only) => `<path d="${poly(pts, H.divisions[F.div].lines ? F.line : 'straight', unit, only)}" fill="${B}"/>`;
    const X = w + o, Y = h + o, k = 1.05, far = (w + h) * (1 + more), part = (t, pts, only) => `<path d="${poly(pts, F.line, unit, only)}" fill="${P.fill(t)}"/>`, C = F.t[2] || 'argent';
    // The stripes: every other one of n, and for a movable division the same number on each side
    const from = 1 - 2 * F.n * more, to = F.n + 2 * F.n * more, last = i => !more && i === F.n - 1;
    const two = (a, ea, b, eb) => `<path fill-rule="evenodd" d="${poly(a, F.line, unit, ea)}${poly(b, F.line, unit, eb)}" fill="${B}"/>`;
    switch (F.div) {
      case 'perpale': return s + p([[cx, -o], [X, -o], [X, Y], [cx, Y]], [3]);
      case 'perfess': return s + p([[-o, cy], [X, cy], [X, Y], [-o, Y]], [0]);
      // Three parts: the third is laid over the second, so each boundary is only patterned once
      case 'tierfess': return s + part(F.t[1], [[-o, h / 3], [X, h / 3], [X, Y], [-o, Y]], [0]) + part(C, [[-o, h * 2 / 3], [X, h * 2 / 3], [X, Y], [-o, Y]], [0]);
      case 'tierpale': return s + part(F.t[1], [[w / 3, -o], [X, -o], [X, Y], [w / 3, Y]], [3]) + part(C, [[w * 2 / 3, -o], [X, -o], [X, Y], [w * 2 / 3, Y]], [3]);
      case 'tierpall': return s + part(F.t[1], [[cx, cy], [cx, Y + far], [cx - far, Y + far], [cx - far, cy - far]], []) + part(C, [[cx, cy], [cx + far, cy - far], [cx + far, Y + far], [cx, Y + far]], []);
      case 'perbend': return s + p([[cx - far, cy - far * k], [cx + far, cy + far * k], [-far, cy + far * k]], [0]);
      case 'perbends': return s + p([[cx - far, cy + far * k], [cx + far, cy - far * k], [far * 2, cy + far * k]], [0]);
      case 'perchev': return s + p([[cx, cy - u * 0.1], [cx + far, cy - u * 0.1 + far * 0.9], [cx - far, cy - u * 0.1 + far * 0.9]], [0, 2]);
      // Two half fields with evenodd: the lines cross cleanly in the centre.
      case 'quarterly': return s + two([[cx, -o], [X, -o], [X, Y], [cx, Y], [cx, cy]], [3, 4], [[-o, cy], [cx, cy], [X, cy], [X, Y], [-o, Y]], [0, 1]);
      case 'persalt': return s + two([[cx - far, cy - far * k], [cx, cy], [cx + far, cy + far * k], [-far * 2, cy + far * k]], [0, 1], [[cx - far, cy + far * k], [cx, cy], [cx + far, cy - far * k], [far * 2, cy + far * k]], [0, 1]);
      case 'gyronny': {
        const R = far, pt = a => [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
        for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + i * Math.PI / 2; s += `<path d="${poly([[cx, cy], pt(a), pt(a + Math.PI / 4)], 'straight', 1)}" fill="${B}"/>`; }
        return s;
      }
      case 'paly': for (let i = from; i < to; i += 2) { const a = w * i / F.n, b = last(i) ? X : w * (i + 1) / F.n; s += p([[a, -o], [b, -o], [b, Y], [a, Y]], [1, 3]); } return s;
      case 'barry': for (let i = from; i < to; i += 2) { const a = h * i / F.n, b = last(i) ? Y : h * (i + 1) / F.n; s += p([[-o, a], [X, a], [X, b], [-o, b]], [0, 2]); } return s;
      case 'bendy': {
        const D = w + h, st = D / F.n; // stripes along x - y = constant
        for (let i = from; i < to; i += 2) { const c0 = w - st * i, c1 = w - st * (i + 1); s += `<path d="M${f(c0 - o)} ${-o}L${f(c0 + h + o)} ${f(Y)}L${f(c1 + h + o)} ${f(Y)}L${f(c1 - o)} ${-o}Z" fill="${B}"/>`; }
        return s;
      }
      case 'chequy': {
        const q = u / 6, e = more * 2 * Math.ceil(far / 4 / q); let d = ''; // e is even, so the tiles alternate evenly
        for (let r = -e; (r - e) * q < h; r++) for (let i = Math.abs(r + 1) % 2 - e; (i - e) * q < w; i += 2) d += `M${f(i * q)} ${f(r * q)}h${f(q)}v${f(q)}h${f(-q)}Z`;
        return s + `<path d="${d}" fill="${B}"/>`;
      }
      // Lozenges whose long axis follows the bend: an ordinary lozenge pattern rotated about the centre
      case 'lozbend': {
        const a = u / 5.2, b = a * 2.1, R = Math.ceil(far / a), Q = Math.ceil(far / b); let d = '';
        for (let r = -Q; r <= Q; r++) for (let i = -R; i <= R; i++) d += `M${f(i * a)} ${f(r * b - b / 2)}l${f(a / 2)} ${f(b / 2)}l${f(-a / 2)} ${f(b / 2)}l${f(-a / 2)} ${f(-b / 2)}Z`;
        return s + `<path d="${d}" fill="${B}" transform="translate(${f(w / 2)} ${f(h / 2)}) rotate(-40)"/>`;
      }
      case 'lozengy': {
        const a = u / 6, b = a * 1.4, e = more * Math.ceil(far / 2 / a); let d = '';
        for (let r = -e; (r - e) * b < h + b; r++) for (let i = -e; (i - e) * a < w + a; i++) d += `M${f(i * a)} ${f(r * b - b / 2)}l${f(a / 2)} ${f(b / 2)}l${f(-a / 2)} ${f(b / 2)}l${f(-a / 2)} ${f(-b / 2)}Z`;
        return s + `<path d="${d}" fill="${B}"/>`;
      }
      // Bells in two rows, drawn like the vair in painter(), but in any two tinctures
      case 'vairy': {
        const k = u / 200, e = more * Math.ceil(far / 2 / (40 * k)), n = v => f(v * k); let d = '';
        for (let r = -2 * e; (r - 2 * e) * 24 * k < h; r++) for (let i = -e; (i - e - 1) * 40 * k < w; i++) d += `M${n(i * 40 - (r % 2 ? 20 : 0))} ${n(r * 24 + 24)}` + [[6, -2, 9, -6, 9, -12], [0, -6, 4, -10, 11, -12], [7, 2, 11, 6, 11, 12], [0, 6, 3, 10, 9, 12]].map(c => 'c' + c.map(n).join(' ')).join('') + 'Z';
        return s + `<path d="${d}" fill="${B}"/>`;
      }
      // Strips in both diagonal directions that pass over and under each other in turn. The first set is drawn whole, and the second in pieces that are hidden at every other crossing
      case 'fretty': {
        const q = u / 4.6, b = q * 0.3, m = Math.ceil((w + h) * (0.55 + more) / q), R = (m + 0.5) * q, pen = f(Math.max(0.6, u / 200) * (fr.pen || 1)); let A = '', D = '';
        const box = (x, y, bw, bh) => `M${f(x)} ${f(y)}h${f(bw)}v${f(bh)}h${f(-bw)}Z`;
        for (let i = -m; i <= m; i++) { A += box(-R, i * q - b / 2, 2 * R, b); for (let j = -m - 2; j <= m; j++) if ((i + j) % 2) D += box(i * q - b / 2, j * q + b / 2, b, 2 * q - b); }
        return s + [A, D].map(d => `<path d="${d}" fill="${B}" stroke="${INK}" stroke-width="${pen}" transform="translate(${f(cx)} ${f(cy)}) rotate(45)"/>`).join('');
      }
    }
    return s;
  }

  /* ---------- Ordinaries ---------- */
  const thick = (fr, n) => fr.u * (n === 1 ? 0.24 : n === 2 ? 0.13 : 0.095);
  function bandSet(n, th) { const r = []; for (let i = 0; i < n; i++) r.push((i - (n - 1) / 2) * th * 1.9); return r; }

  // The cotises of an ordinary: the gap to it and their own width. They stay clear of a patterned edge. reach: how far out they go from the edge of the ordinary
  function cotSize(o, fr) {
    const C = H.model.cot(o); if (!C) return null; const P = H.ordinaries[o.id].lines && PATTERNS[o.line], out = P ? fr.u / 8 * 0.22 * P.amp : 0, potent = C.style === 'potent';
    const gap = out + fr.u * (potent ? 0.026 : 0.04), w = fr.u * (potent ? 0.135 : 0.045); return { gap, w, reach: gap + w };
  }
  const reach = (o, fr) => { const s = cotSize(o, fr); return s ? s.reach : 0; };
  const SLOPE = 0.88; // of a chevron
  // One cotise of the width W along the x axis, from -R to R, with its middle at the height q0. bent: it follows a chevron with its point at 0,0 instead.
  // Potent-counter-potent: a thin line along each edge, with crutches that reach in from the two lines in turn
  function cotise(style, W, q0, R, bent) {
    const a = bent ? Math.atan(SLOPE) : 0, c = Math.cos(a), d = Math.sin(a), at = (s, q) => { q += q0; if (!bent) return [s, -q]; const k = Math.abs(s) - q0 * SLOPE; return [Math.sign(s) * (k * c + q * d), k * d - q * c]; }, tip = q => [0, -(q + q0) / c];
    const strip = (q1, q2, feet) => { // from left to right along q1, and back along q2 with the crutches
      const r = [at(-R, q1), ...(bent ? [tip(q1)] : []), at(R, q1), at(R, q2)]; let turned = !bent;
      feet.forEach(s => { if (!turned && s < 0) { r.push(tip(q2)); turned = true; } foot(s, q2).forEach(p => r.push(at(...p))); }); if (!turned) r.push(tip(q2)); r.push(at(-R, q2)); return toPath(r);
    };
    const H2 = W / 2, th = W * 0.15, gap = W * 0.11, step = W * 0.485, inner = H2 - W * 0.1; // th: the thickness of a crutch, step: from one to the next on the other side
    const foot = (s, q) => { const g = Math.sign(q), near = -g * (inner - gap - th), far = -g * (inner - gap), b = W * 0.3; return [[s + th / 2, q], [s + th / 2, near], [s + b, near], [s + b, far], [s - b, far], [s - b, near], [s - th / 2, near], [s - th / 2, q]]; };
    if (style !== 'potent') return strip(H2, -H2, []);
    const places = first => { const r = []; for (let s = first; s < R - W; s += 2 * step) r.push(s); return r.reverse().concat(r.map(s => -s).reverse().filter(s => s)); };
    return bent ? strip(H2, inner, places(W * 0.55 + step)) + strip(-H2, -inner, places(W * 0.55)) : strip(H2, inner, places(0)) + strip(-H2, -inner, places(step));
  }

  // The pieces along the edge grow inwards, so their outer edge stays put. Everything is measured in fr.u from the edge of the field.
  // rings: [middle, width] of each line. grown: how much further in the piece reaches than at its normal width
  const INNER = ['orle', 'tressure', 'chain', 'chains'], RIMS = ['bordure', 'tressureflory'].concat(INNER); // the ordinaries that follow the edge. INNER: those that can be made thicker and leave the edge itself free
  const rings = (id, w) => id === 'chain' || id === 'chains' ? [[0.065 + 0.035 * w, 0.07 * w]] : id === 'orle' ? [[0.0775 + 0.0275 * w, 0.055 * w]] : [[0.059 + 0.011 * w, 0.022 * w], [0.059 + 0.033 * w + 0.018 * Math.max(1, w), 0.022 * w]];
  const trimUnit = w => Math.max(0.5, Math.min(1, w)) / 8; // the size of the pattern on a bordure
  function grown(coat, id) {
    const o = coat.ords.find(x => x.id === id), w = o && o.w || 1, end = w => { const r = rings(id, w).pop(); return r[0] + r[1] / 2; };
    if (id === 'bordure' && o && o.line !== 'straight') return 0.1 * (w - 1) + trimUnit(w) * 0.22 * PATTERNS[o.line].amp;
    return w === 1 ? 0 : id === 'bordure' ? 0.1 * (w - 1) : INNER.includes(id) ? end(w) - end(1) : 0;
  }

  /* ---------- Chains ---------- */
  // Everything is measured in fr.u and grows with the thickness of the chain. len, wide: a link seen from the front, band: its thickness, bar: a link seen from the side, gap: what is seen of that one, joint: the radius of the round links, hub: of the one in the middle
  const LINK = { len: 0.1, wide: 0.07, band: 0.02, bar: 0.026, gap: 0.045, joint: 0.046, hub: 0.055 };
  // A bar with round ends and its middle at x, y. a: its direction, back: drawn the other way round, so it becomes a hole
  function pill(x, y, a, len, wide, back) {
    const r = wide / 2, h = Math.max(0.01, len / 2 - r), c = Math.cos(a), s = Math.sin(a), at = (p, q) => `${f(x + p * c - q * s)} ${f(y + p * s + q * c)}`, arc = p => `A${f(r)} ${f(r)} 0 0 ${back ? 0 : 1} ${p}`;
    return back ? `M${at(-h, r)}L${at(h, r)}${arc(at(h, -r))}L${at(-h, -r)}${arc(at(-h, r))}Z` : `M${at(-h, -r)}L${at(h, -r)}${arc(at(h, r))}L${at(-h, r)}${arc(at(-h, -r))}Z`;
  }
  // The links of a chain along the edge, and with arms also from the middle out to it. A round link sits in every corner and where an arm ends, and the rest are spread evenly between them.
  // Returns layers: the paths from bottom to top, and nodes: the middle of every link along the edge seen from the front, in order
  const chained = {};
  function chainOf(fr, w, arms) {
    const rim = fr.ring || fr.d, room = fr.d === H.shapes.gonfanon.d ? 28 : 0, u = fr.u, key = [rim, u, w, room, arms ? [fr.cx, fr.cy] : ''].join('|'); if (chained[key]) return chained[key];
    const K = Object.fromEntries(Object.entries(LINK).map(([k, v]) => [k, v * u * w])), pitch = K.len + K.gap, pts = flat(inward(rim, u * rings('chain', w)[0][0], room)), N = pts.length, from = [0];
    pts.forEach((p, i) => { const q = pts[(i + 1) % N]; from.push(from[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
    const L = from[N], at = s => { s = (s % L + L) % L; let i = 0; while (i < N - 1 && from[i + 1] < s) i++; const p = pts[i], q = pts[(i + 1) % N], k = (s - from[i]) / (from[i + 1] - from[i] || 1); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    const apart = (a, b) => { const d = Math.abs(a - b) % L; return Math.min(d, L - d); }, angle = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), diff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    // Where a line from c in the direction a first meets the chain
    const hit = (c, a) => { let best = null; const x = Math.cos(a), y = Math.sin(a); pts.forEach((p, i) => { const q = pts[(i + 1) % N], vx = q[0] - p[0], vy = q[1] - p[1], det = vx * y - vy * x; if (Math.abs(det) < 1e-9) return; const px = p[0] - c[0], py = p[1] - c[1], t = (vx * py - vy * px) / det, k = (x * py - y * px) / det; if (t > 0 && k >= -1e-6 && k <= 1 + 1e-6 && (!best || t < best.t)) best = { a, t, s: from[i] + k * (from[i + 1] - from[i]) }; }); return best; };
    const reach = u * 0.05, corners = pts.map((p, i) => ({ p, s: from[i], turn: diff(angle(at(from[i] - reach), p), angle(p, at(from[i] + reach))) })).filter(c => c.turn > 0.6).sort((a, b) => b.turn - a.turn).reduce((r, c) => r.some(o => apart(o.s, c.s) < pitch * 0.9) ? r : r.concat(c), []);
    // The least angle between the links that meet at s. a: the direction of an arm that ends there
    const least = (s, a) => { const p = at(s), d = [angle(p, at(s - reach)), angle(p, at(s + reach))].concat(a === undefined ? [] : a + Math.PI); return Math.min(...d.flatMap((x, i) => d.slice(0, i).map(y => diff(x, y)))); };
    const c = [fr.cx, fr.cy], spokes = [];
    if (arms) { // the slanting arms go to the corners of the chain, if there are any and the links have room there
      const add = a => { let h = hit(c, a); const tip = h && corners.find(o => apart(o.s, h.s) < pitch * 0.9 && diff(angle(c, o.p), a) < 0.15); if (tip) h = { a: angle(c, tip.p), t: Math.hypot(tip.p[0] - c[0], tip.p[1] - c[1]), s: tip.s }; if (h && !spokes.some(o => apart(o.s, h.s) < pitch * 0.9)) spokes.push(h); }, q = Math.PI / 4;
      [0, 2, 4, 6].forEach(i => add(i * q)); [1, 3, 5, 7].forEach(i => { const near = corners.filter(o => least(o.s, angle(c, o.p)) > 0.5).map(o => angle(c, o.p)).filter(a => diff(a, i * q) < 0.45).sort((a, b) => diff(a, i * q) - diff(b, i * q)); add(near.length ? near[0] : i * q); });
    }
    const joints = spokes.map(o => o.s); corners.forEach(o => { if (!joints.some(s => apart(s, o.s) < pitch * 0.9)) joints.push(o.s); });
    if (!joints.length) { const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), top = hit([(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Y) + Math.max(...Y)) / 2], -Math.PI / 2); joints.push(top ? top.s : 0); }
    joints.sort((a, b) => a - b);
    let front = '', spoke = '', round = '', side = '', top = ''; const nodes = [], tuck = K.band * 1.75; // tuck: how far a link seen from the side reaches into its neighbours
    const ringAt = (p, r) => pill(p[0], p[1], 0, 2 * r, 2 * r) + pill(p[0], p[1], 0, 2 * (r - K.band), 2 * (r - K.band), true), oval = (x, y, a) => pill(x, y, a, K.len, K.wide) + pill(x, y, a, K.len - 2 * K.band, K.wide - 2 * K.band, true), bar = (p, q) => pill((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, angle(p, q), Math.hypot(q[0] - p[0], q[1] - p[1]), K.bar);
    // The round links. The links along the edge go through them, and the arms end hidden beneath them, as there is no room for more in the hole. In a very narrow corner the links along the edge end beneath too (over).
    // A round link is a little larger when the angle is small. r: its radius, from: how far from its middle the links along the edge begin
    const ends = joints.map(s => { const o = spokes.find(o => o.s === s), turn = least(s, o && o.a), over = least(s) < 1.1, r = o || over ? Math.max(K.joint, Math.min(K.joint * 1.35, K.bar * 0.6 / Math.sin(turn / 2))) : K.joint; return { s, turn, over, r, from: over ? r - K.band / 2 : K.len / 2 - tuck + r - K.joint }; });
    ends.forEach((e, i) => {
      const next = ends[(i + 1) % ends.length], s = e.s, len = i + 1 < ends.length ? next.s - s : next.s + L - s, n = Math.max(1, Math.round(len / pitch)), step = len / n;
      for (let k = 0; k < n; k++) { const m = s + k * step, a = at(m - K.len / 2), b = at(m + K.len / 2);
        if (k) { front += oval((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, angle(a, b)); nodes.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); } else { const p = at(m), d = ringAt(p, e.r); if (e.over) top += d; else round += d; nodes.push(p); }
        side += bar(at(m + (k ? K.len / 2 - tuck : e.from)), at(m + step - (k < n - 1 ? K.len / 2 - tuck : next.from))); }
    });
    // On the arms the first and last link seen from the front stand so far from the ends that they are clear of those on the neighbours
    const turns = spokes.map(o => o.a), tight = Math.min(...turns.flatMap((a, i) => turns.slice(0, i).map(b => diff(a, b))), Math.PI / 2), lead = Math.max(K.hub, K.wide * 0.56 / Math.sin(tight / 2) - K.gap);
    spokes.forEach(({ a, t, s }) => {
      const e = ends.find(x => x.s === s), end = t - Math.max(e.r, K.wide / Math.sin(Math.min(e.turn, Math.PI / 2)) - K.gap), last = t - e.r + K.band / 2, m = Math.max(0, Math.round((end - lead - K.gap) / pitch)), gap = (end - lead - m * K.len) / (m + 1), on = r => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; if (last <= K.hub) return;
      let r = K.hub - K.band / 2; for (let i = 0; i <= m; i++) { const far = lead + (i + 1) * gap + i * K.len; spoke += bar(on(r), on(i < m ? far + tuck : last)); if (i < m) { front += oval(...on(far + K.len / 2), a); r = far + K.len - tuck; } }
    });
    return chained[key] = { layers: [front, spoke, round + (spokes.length ? ringAt(c, K.hub) : ''), side, top].filter(Boolean), nodes };
  }

  // Only used by plan(). shifted: what fn logs lies at x, y in the current frame, scaled by k
  function shifted(P, x, y, k, fn) { const was = P.at; if (was) P.at = { x: was.x + x * was.k, y: was.y + y * was.k, k: was.k * k }; const r = fn(); P.at = was; return r; }
  function logOrd(o, fr, P, at) {
    const free = o.free && movable(o), dx = free ? (o.dx || 0) / 200 * fr.w * (fr.k || 1) : 0, dy = free ? (o.dy || 0) / 200 * fr.h * (fr.k || 1) : 0, cx = hoisted(o, fr) ? fr.crossX : fr.cx;
    P.log.push({ kind: 'ord', ord: o, fr, at: P.at, cx: cx + dx, cy: fr.cy + dy, dx, dy, t: thick(fr, o.n) * (o.w || 1) });
    if (o.id === 'escutcheon' && o.inner) { const S = H.shapes.heater, k = fr.u * 0.34 / 200 * (o.w || 1); shifted(P, cx + dx - 100 * k, fr.cy + dy - 120 * k, k, () => marshal(S, o.inner, P, at, 1)); }
    return '';
  }

  // A small lily, 100 units high and centred on 0,0, drawn for the tressure
  const FLEUR = 'M0 -52C15 -32 17 -12 8 6H12C8 -18 26 -38 42 -26C56 -14 48 8 34 10C36 0 32 -8 26 -4C22 0 21 4 21 8V16H10L14 34L0 50L-14 34L-10 16H-21V8C-21 4 -22 0 -26 -4C-32 -8 -36 0 -34 10C-48 8 -56 -14 -42 -26C-26 -38 -8 -18 -12 6H-8C-17 -12 -15 -32 0 -52Z';
  const pathOf = d => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return e; }, toPath = r => 'M' + r.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
  // The commands of the outline d (absolute M, L, H, V, C, Q and A) with their start and end points
  const steps = d => { let at = [0, 0]; return [...d.matchAll(/([MLHVCQA])([^A-Z]*)/g)].map(([text, c, nums]) => { const n = (nums.match(/-?[\d.]+/g) || []).map(Number), from = at; at = c === 'H' ? [n[0], at[1]] : c === 'V' ? [at[0], n[0]] : n.slice(-2); return { text, c, from, to: at }; }); };
  // The length L of the outline d and the point at any distance along it. For every point the browser measures the whole path again, which is slow with curves.
  // So each command is measured on its own, after a straight line exactly as long as everything before it, which gives the same numbers as the whole path.
  // The browser rounds the end of an arc, so a command after one keeps the real path before it.
  const rulers = {};
  function ruler(d) {
    if (rulers[d]) return rulers[d];
    const whole = pathOf(d), L = whole.getTotalLength(), parts = [];
    if (/[CQA]/.test(d)) { let head = '', start = 0, arc = false;
      steps(d).forEach(({ text, c, from: [x, y] }) => { head += text; if (c === 'M') return; const real = pathOf(head), end = real.getTotalLength(); parts.push({ start, end, e: arc ? real : pathOf(`M${x} ${y - start}V${y}${text}`) }); start = end; arc = c === 'A'; }); }
    return rulers[d] = { L, at: s => { const q = parts.find(q => s > q.start + 0.01 && s < q.end - 0.01), p = (q ? q.e : whole).getPointAtLength(s); return [p.x, p.y]; } };
  }
  // The outline d as a list of points, with the curves divided into short lines
  const flats = {};
  function flat(d) {
    if (flats[d]) return flats[d]; const r = [];
    steps(d).forEach(({ text, c, from, to }) => {
      if ('CQA'.includes(c)) { const e = pathOf(`M${from.join(' ')}${text}`), L = e.getTotalLength(), m = Math.ceil(L / 1.5); for (let i = 1; i < m; i++) { const p = e.getPointAtLength(L * i / m); r.push([p.x, p.y]); } }
      r.push(to);
    });
    return flats[d] = r;
  }
  // The part of the shape d that lies in the field x, y, w, h, measured from the field's own corner. Bordures then follow the curve of the shield instead of a rectangle.
  const cuts = {};
  function cutout(d, x, y, w, h) {
    const key = [d, x, y, w, h].join('|'); if (cuts[key]) return cuts[key];
    let r = flat(d);
    for (const [a, v, s] of [[0, x, 1], [0, x + w, -1], [1, y, 1], [1, y + h, -1]]) { // clip against one side at a time
      const inside = p => (p[a] - v) * s >= 0, o = [];
      r.forEach((p, i) => { const q = r[(i + r.length - 1) % r.length]; if (inside(p) !== inside(q)) { const k = (v - q[a]) / (p[a] - q[a]); o.push([q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k]); } if (inside(p)) o.push(p); }); r = o;
    }
    r = r.filter((p, i) => { const q = r[(i + r.length - 1) % r.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.01; });
    return cuts[key] = toPath(r.map(p => [p[0] - x, p[1] - y]));
  }
  // Room for charges inside the real outline of a field. r: the rectangle to search, n: the number of charges side by side, gap: the least distance to the edge.
  // The corners of a charge are nearly always empty, so the outline may cut a little off the corners of the box.
  const rooms = {}, CORNER = 0.15, STEPS = 40;
  // The edges of the outline as a flat list, six numbers each: start x and y, the step x and y to the end, the step's squared length, end y. For clearOf.
  function polygon(d, w, h) {
    const p = cutout(d, 0, 0, w, h).slice(1, -1).split('L').map(s => s.split(' ').map(Number)), E = new Float64Array(p.length * 6);
    p.forEach((b, i) => { const a = p[(i || p.length) - 1], x = b[0] - a[0], y = b[1] - a[1]; E.set([a[0], a[1], x, y, x * x + y * y || 1, b[1]], i * 6); }); return E;
  }
  // The squared distance from x, y to the edge that begins at E[i]
  function toEdge(E, i, x, y) {
    const ax = E[i], ay = E[i + 1], bx = E[i + 2], by = E[i + 3], q = ((x - ax) * bx + (y - ay) * by) / E[i + 4], k = q < 0 ? 0 : q > 1 ? 1 : q, dx = ax + k * bx - x, dy = ay + k * by - y; return dx * dx + dy * dy;
  }
  // Is the point inside the polygon E, and at least gap from its edge? Runs hundreds of thousands of times per drawing, so distances are compared squared.
  function clearOf(E, x, y, gap) {
    const g = Math.max(0, gap - 0.1), least = g * g; let odd = false;
    for (let i = 0; i < E.length; i += 6) {
      if (toEdge(E, i, x, y) < least) return false;
      const ay = E[i + 1]; if ((ay > y) !== (E[i + 5] > y) && x < E[i] + E[i + 2] * (y - ay) / E[i + 3]) odd = !odd; } return odd;
  }
  // The same for many points in a row with the same y: only the few edges near the row are measured, and it is only found once where the outline crosses it
  function clearRow(E, y, gap) {
    const g = Math.max(0, gap - 0.1), least = g * g, near = [], cross = [];
    for (let i = 0; i < E.length; i += 6) {
      const ay = E[i + 1], by = E[i + 5]; if (y > Math.min(ay, by) - g - 0.001 && y < Math.max(ay, by) + g + 0.001) near.push(i);
      if ((ay > y) !== (by > y)) cross.push(E[i] + E[i + 2] * (y - ay) / E[i + 3]); }
    return x => { for (let j = 0; j < near.length; j++) if (toEdge(E, near[j], x, y) < least) return false; let odd = false; for (let j = 0; j < cross.length; j++) if (x < cross[j]) odd = !odd; return odd; };
  }
  function roomIn(d, w, h, r, n, gap) {
    const key = [d, w, h, r.map(f), n, f(gap)].join('|'); if (rooms[key]) return rooms[key];
    const P = polygon(d, w, h), N = STEPS + 1;
    // sum[j][i]: the number of blocked points above and to the left, so any rectangle can be checked at once
    const sum = [new Array(N + 1).fill(0)];
    for (let j = 0; j < N; j++) { const row = [0], free = clearRow(P, r[1] + r[3] * j / STEPS, gap); for (let i = 0; i < N; i++) row.push(row[i] + sum[j][i + 1] - sum[j][i] + (free(r[0] + r[2] * i / STEPS) ? 0 : 1)); sum.push(row); }
    const clear = (a, b, c, e) => sum[e + 1][c + 1] - sum[b][c + 1] - sum[e + 1][a] + sum[b][a] === 0;
    const fits = (a, b, c, e) => { const p = Math.ceil((c - a) / n * CORNER), q = Math.ceil((e - b) * CORNER); return clear(a, b + q, c, e - q) && clear(a + p, b, c - p, e); };
    let best = null, top = 0;
    if (fits(0, 0, STEPS, STEPS)) best = r;
    else for (let a = 0; a < STEPS; a++) for (let c = a + 1; c <= STEPS; c++) for (let b = 0; b < STEPS; b++) for (let e = STEPS; e > b; e--) {
      const cw = r[2] * (c - a) / STEPS / n, ch = r[3] * (e - b) / STEPS, small = Math.min(cw, ch), off = Math.abs(a + c - STEPS) + Math.abs(b + e - STEPS);
      const v = small * small * Math.max(cw, ch) * (1 + 1e-6 * ch - 1e-7 * off); // the last part only settles ties, the same way in mirrored fields
      if (v <= top) break;
      if (fits(a, b, c, e)) { top = v; best = [r[0] + r[2] * a / STEPS, r[1] + r[3] * b / STEPS, cw * n, ch]; break; }
    }
    return rooms[key] = best || r;
  }
  const inside = (fr, r, n, gap) => roomIn(fr.room || fr.d, fr.w, fr.h, r, n || 1, gap === undefined ? fr.u * 0.02 : gap);
  // The outline d moved k inwards, at an equal distance from the edge all the way round. d runs clockwise. Parts narrower than 2 * room (the tails of the gonfanon) are skipped.
  const inner = {}, traced = {};
  // Points along the outline d with their directions. Measuring a path is slow in the browser, and the same outline is moved inwards by many distances, so it is only done once.
  function trace(d) {
    if (traced[d]) return traced[d];
    const R = ruler(d), L = R.L, N = Math.ceil(L), at = s => R.at((s + L) % L);
    return traced[d] = Array.from({ length: N }, (_, i) => {
      const p = at(L * i / N), a = at(L * i / N - 0.5), b = at(L * i / N + 0.5), t = Math.atan2(b[1] - a[1], b[0] - a[0]), turn = Math.atan2(b[1] - p[1], b[0] - p[0]) - Math.atan2(p[1] - a[1], p[0] - a[0]);
      return { p, t, corner: Math.abs(Math.sin(turn / 2)) > 0.04 };
    });
  }
  function inward(d, k, room) {
    const key = [d, f(k), room].join('|'); if (inner[key]) return inner[key];
    const line = trace(d), N = line.length, r = [], deep = Math.max(k, room || 0), xs = Float64Array.from(line, o => o.p[0]), ys = Float64Array.from(line, o => o.p[1]);
    const free = (p, t, k) => { const x = p[0] - Math.sin(t) * k, y = p[1] + Math.cos(t) * k, g = k - 0.05; if (g < 0) return true; for (let i = 0; i < N; i++) { const a = xs[i] - x, b = ys[i] - y; if (a * a + b * b <= g * g) return false; } return true; };
    line.forEach(({ p, t }, i) => {
      if ([N - 1, 0, 1].some(j => line[(i + j) % N].corner)) return; // the corner itself is found below
      if (free(p, t, k) && (deep === k || free(p, t, deep))) r.push({ q: [p[0] - Math.sin(t) * k, p[1] + Math.cos(t) * k], i, u: [Math.cos(t), Math.sin(t)] });
    });
    const out = [];
    r.forEach((a, j) => { const b = r[(j + 1) % r.length], x = b.q[0] - a.q[0], y = b.q[1] - a.q[1], det = a.u[0] * b.u[1] - a.u[1] * b.u[0]; out.push(a.q);
      if ((b.i - a.i + N) % N > 1 && Math.abs(det) > 0.05) { const m = (x * b.u[1] - y * b.u[0]) / det; if (Math.abs(m) < 3 * k) out.push([a.q[0] + a.u[0] * m, a.q[1] + a.u[1] * m]); } }); // the two edges meet in a sharp corner
    const slim = out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.1; }).reduce((o, p, i, all) => { const a = o[o.length - 1], b = all[i + 1]; if (a && b && Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) < 0.02 * Math.hypot(b[0] - a[0], b[1] - a[1])) return o; o.push(p); return o; }, []);
    return inner[key] = slim.length > 2 ? toPath(slim) : d;
  }
  // n points evenly spaced along an outline, the first at the top centre: [x, y, angle, where 0 points up and out]
  const paths = {};
  function along(d, n) {
    if (!paths[d]) { const R = ruler(d), N = 480, pts = Array.from({ length: N }, (_, i) => R.at(R.L * i / N));
      const X = pts.map(p => p[0]), mid = (Math.min(...X) + Math.max(...X)) / 2, y = pts.reduce((s, p) => s + p[1], 0) / N; let s = 0; pts.forEach((p, i) => { if (p[1] < y && (pts[s][1] >= y || Math.abs(p[0] - mid) < Math.abs(pts[s][0] - mid))) s = i; });
      paths[d] = pts.slice(s).concat(pts.slice(0, s)); }
    const P = paths[d], N = P.length; return Array.from({ length: n }, (_, i) => { const k = Math.round(i * N / n), a = P[(k + N - 6) % N], b = P[(k + 6) % N]; return [P[k][0], P[k][1], Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI]; });
  }
  // Bordure compony: the outline of the segments in the second tincture. b = visible width of the bordure, cell = normal length of a segment.
  // The segments are measured by area so they look equally large, also in points and notches. Each corner lies in the middle of a segment.
  const compony = {};
  function componyPath(d, b, cell) {
    const key = [d, b, cell].join('|'); if (compony[key]) return compony[key];
    // Measuring a point is slow, and most of the points are the same for every width, so they are remembered while the width is being changed
    const R = ruler(d), L = R.L, seen = R.seen && R.seen.size < 20000 ? R.seen : R.seen = new Map(), at = s => { s = ((s % L) + L) % L; let p = seen.get(s); if (!p) seen.set(s, p = R.at(s)); return p; }, angle = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), dir = (s, r) => angle(at(s), at(r));
    const diff = (p, q) => Math.atan2(Math.sin(q - p), Math.cos(q - p)), win = b * 0.7, turned = (o, p, q) => Math.abs(diff(angle(o, p), angle(p, q))), bend = s => turned(at(s - win), at(s), at(s + win));
    // 1. Corners: sharp bends, and outward rounded corners that are tighter than the bordure
    // Only bends of at least 0.7 matter below. The points in between are first guessed from the nearest two in G, which is at most 0.5 wrong, and only measured if the bend could be that large
    const N = Math.ceil(L), G = Array.from({ length: N }, (_, i) => at(i * L / N)), guess = i => { const j = Math.floor(i), k = i - j, p = G[(j % N + N) % N], q = G[((j + 1) % N + N) % N]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    const wrong = (p, q) => Math.asin(Math.min(1, 0.5 / Math.hypot(p[0] - q[0], p[1] - q[1]))), flatAt = i => { const p = G[i], o = guess(i - win * N / L), q = guess(i + win * N / L); return turned(o, p, q) + wrong(o, p) + wrong(p, q) < 0.69; };
    const B = G.map((_, i) => flatAt(i) ? 0 : bend(i * L / N)), W = Math.ceil(win * N / L), corners = [];
    B.forEach((v, i) => {
      if (v < 0.7) return;
      for (let k = 1; k <= W; k++) if (B[(i + k) % N] > v || B[(i + N - k) % N] >= v) return;
      let s = i * L / N; for (const step of [0.5, 0.25, 0.12, 0.06, 0.03, 0.015]) for (const q of [s - step, s + step]) if (bend(q) > bend(s)) s = q;
      const jump = diff(dir(s - 0.5, s - 0.1), dir(s + 0.1, s + 0.5)), sharp = Math.abs(jump) > 0.4, turn = sharp ? jump : diff(dir(s - b * 0.8 - 1, s - b * 0.8), dir(s + b * 0.8, s + b * 0.8 + 1));
      if (sharp || turn > 0) corners.push({ s, turn, fan: sharp && turn < 0 ? turn : 0 });
    });
    const whole = !corners.length; if (whole) corners.push({ s: 0, turn: 0, fan: 0 });
    // 2. Points along the edge, each with its inward direction
    const nodes = [], edges = corners.map((c, i) => {
      const next = corners[(i + 1) % corners.length], end = i + 1 < corners.length ? next.s : next.s + L, len = end - c.s, n = Math.max(4, Math.ceil(len)), from = nodes.length;
      const add = (s, a, w) => nodes.push({ p: at(s), a: a + Math.PI / 2, w }), fan = (s, a, t, k0, k1) => { for (let k = k0; k <= k1; k++) { const q = t * k / 8; add(s, a + q, b / Math.cos(q)); } };
      const a0 = dir(c.s + 0.05, c.s + 0.4), a1 = dir(end - 0.4, end - 0.05);
      if (c.fan) fan(c.s, a0, c.fan / 2, -8, -1);
      for (let j = 0; j <= n; j++) { const s = c.s + len * j / n; add(s, j === 0 ? a0 : j === n ? a1 : dir(s - 0.3, s + 0.3), b); }
      if (next.fan) fan(end, a1, next.fan / 2, 1, 8);
      return { from, to: nodes.length - 1, c, next };
    });
    // 3. Each point reaches inwards at most to where another part of the edge is closer
    nodes.forEach(o => {
      const nx = Math.cos(o.a), ny = Math.sin(o.a); let r = o.w;
      nodes.forEach(q => { const x = q.p[0] - o.p[0], y = q.p[1] - o.p[1], m = x * nx + y * ny, z = x * x + y * y; if (m > 0 && z > 2.2 && z < 2 * r * m) r = z / (2 * m); });
      o.q = [o.p[0] + nx * r, o.p[1] + ny * r];
    });
    const tri = (p, q, r) => ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2;
    nodes.forEach((o, i) => { const l = nodes[i - 1]; o.m = l ? l.m + Math.max(0, tri(l.p, o.p, o.q) + tri(l.p, o.q, l.q)) / b : 0; });
    // 4. Number of segments on each side. An odd number between two corners is preferred, so the corners get the same colour.
    const half = c => { const k = b * Math.tan(Math.abs(c.turn) / 2) / 2; return c.fan ? Math.max(cell / 2, k) : k > cell * 0.35 && k < cell * 0.6 ? k : cell / 2; };
    const cuts = []; // boundaries between the segments, measured as area
    if (whole) { const T = nodes[nodes.length - 1].m, n = 2 * Math.max(1, Math.round(T / cell / 2)); for (let i = 0; i < n; i++) cuts.push((i + 0.5) * T / n); }
    else {
      edges.forEach(g => {
        g.m0 = nodes[g.from].m; g.T = nodes[g.to].m - g.m0; g.h = half(g.c); g.W = g.T - g.h - half(g.next);
        g.cost = k => k < 0 || k && g.W <= 0 ? 1e6 : Math.abs(Math.log((k ? g.W / k : g.T) / cell)) + (k % 2 ? 0 : 0.25);
        g.k = 0; for (let k = 1; k <= g.T / cell + 2; k++) if (g.cost(k) < g.cost(g.k)) g.k = k;
      });
      if (edges.reduce((s, g) => s + g.k + 1, 0) % 2) { // the colours must alternate evenly all the way round
        let best = null; edges.forEach(g => [-1, 1].forEach(q => { const v = g.cost(g.k + q) - g.cost(g.k); if (!best || v < best.v) best = { g, q, v }; })); best.g.k += best.q;
      }
      edges.forEach(g => { if (!g.k) cuts.push(g.m0 + (g.W > 0 ? g.h + g.W / 2 : g.T * g.h / (g.T - g.W))); else for (let i = 0; i <= g.k; i++) cuts.push(g.m0 + g.h + g.W * i / g.k); });
    }
    // 5. Every other segment is drawn. The first corner keeps the first tincture.
    const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], cut = m => { let i = nodes.findIndex(o => o.m >= m); if (i < 1) i = 1; const l = nodes[i - 1], o = nodes[i], k = o.m > l.m ? (m - l.m) / (o.m - l.m) : 0; return { p: mix(l.p, o.p, k), q: mix(l.q, o.q, k) }; };
    const slim = r => r.reduce((o, p) => { const n = o.length; if (n && Math.hypot(p[0] - o[n - 1][0], p[1] - o[n - 1][1]) < 0.01) return o; if (n > 1 && Math.abs(tri(o[n - 2], o[n - 1], p)) < 0.004 && (o[n - 1][0] - o[n - 2][0]) * (p[0] - o[n - 1][0]) + (o[n - 1][1] - o[n - 2][1]) * (p[1] - o[n - 1][1]) > 0) o[n - 1] = p; else o.push(p); return o; }, []);
    // A spur that goes out and straight back again is a crack without width and is skipped
    const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), smooth = r => { const o = []; for (let i = 0; i < r.length; i++) { o.push(r[i]); for (let j = r.length - 1; j > i + 1; j--) if (near(r[i], r[j]) < 1.3 && r.slice(i, j).some(q => near(r[i], q) > 1.6)) { i = j - 1; break; } } return o; };
    let out = '';
    for (let i = 0; i + 1 < cuts.length; i += 2) { const r = [cut(cuts[i]), ...nodes.filter(o => o.m > cuts[i] && o.m < cuts[i + 1]), cut(cuts[i + 1])]; out += 'M' + slim(r.map(o => o.p).concat(smooth(r.map(o => o.q)).reverse())).map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z'; }
    return compony[key] = out;
  }
  // at: the key prefix for arms inside the piece, e.g. "coat/0/"
  function drawOrd(o, fr, P, at) {
    if (P.log) return logOrd(o, fr, P, at);
    const { w, h, cy, u } = fr, cx = hoisted(o, fr) ? fr.crossX : fr.cx, t = thick(fr, o.n) * (o.w || 1), fl = P.fill(o.t), sw = f(Math.max(0.6, u / 200) * (fr.pen || 1)), z = w + h, // far outside, so moved pieces still reach the edge
      cs = cotSize(o, fr), X = w + z, Y = h + z, far = w + h, unit = o.id === 'chevron' && o.n > 2 ? u / 15 : o.n > 1 ? u / 11 : u / 8; // three chevrons are close together and get a finer pattern
    const st = H.ordinaries[o.id].lines ? o.line : 'straight';
    const path = (d, x) => `<path d="${d}" fill="${fl}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"${x || ''}/>`;
    // An ordinary in two tinctures: the pieces of the second one lie on the first, and the line is drawn last. pieces(over): their outline, where over is how far they must reach outside a patterned edge
    const rows = o.id === 'bordure' ? 0 : (H.patterns[H.model.patOf(o)] || { rows: 0 }).rows, over = st === 'straight' ? 0 : unit * 0.3 * PATTERNS[st].amp, long = th => rows === 1 ? th * (o.n > 1 ? 1.4 : 0.75) : th / rows; // long: the length of a piece
    const p = (pts, only, pieces) => {
      const d = poly(pts, st, unit, only); if (!rows || !pieces) return path(d);
      const id = over && P.clip && P.clip();
      return path(d) + (id ? `<clipPath id="${id}"><path d="${d}"/></clipPath>` : '') + `<path d="${pieces()}" fill="${P.fill(o.t2)}"${id ? ` clip-path="url(#${id})"` : ''}/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    };
    const box = (x0, y0, x1, y1) => `M${f(x0)} ${f(y0)}H${f(x1)}V${f(y1)}H${f(x0)}Z`;
    // Pieces along a band. s0: where the first piece begins, [lo, hi]: how far the band runs, q0: its first edge, up: it runs downwards instead of to the right, odd: the first piece has the second tincture, high: it also goes on upwards
    const band = (s0, lo, hi, q0, th, L, up, odd, high) => { let d = ''; const above = !high ? 0 : rows === 1 ? 1 : 2 * Math.ceil(z * rows / th / 2);
      for (let i = Math.floor((lo - s0) / L); s0 + i * L < hi; i++) for (let r = rows > 1 ? -above : 0; r < rows; r++) if ((i + r + (odd ? 1 : 0)) % 2) { const a = s0 + i * L, b = q0 + r * th / rows - (r ? 0 : rows === 1 && above ? z : over), c = q0 + (r + 1) * th / rows + (r === rows - 1 ? over : 0); d += up ? box(b, a, c, a + L) : box(a, b, a + L, c); }
      return d; };
    const along2 = o.free ? [-z, z + Math.max(w, h)] : [-over, Math.max(w, h) + over], level = (y, th) => () => band(0, ...along2, y, th, w / Math.max(1, Math.round(w / long(th))));
    // The pieces of a cross with the arms 2k wide: the middle first, and the pattern goes on from there along each arm
    const crossed = (x, y, k) => () => { const c = 2 * k / rows, L = long(2 * k), out = (r, far) => r === (far ? rows - 1 : 0) ? over : 0; let d = '';
      for (let r = 0; r < rows; r++) for (let q = 0; q < rows; q++) if ((r + q) % 2) d += box(x - k + q * c, y - k + r * c, x - k + (q + 1) * c, y - k + (r + 1) * c);
      for (let i = 0; i * L < (o.free ? 2 : 1) * far; i++) for (let r = 0; r < rows; r++) { const a = k + i * L, b = a + L, q0 = -k + r * c - out(r), q1 = -k + (r + 1) * c + out(r, true);
        if ((r + rows + i) % 2) d += box(x + a, y + q0, x + b, y + q1) + box(x + q0, y + a, x + q1, y + b); if ((r + 1 + i) % 2) d += box(x - b, y + q0, x - a, y + q1) + box(x + q0, y - b, x + q1, y - a); }
      return d; };
    // The pieces of a chevron with its outer point at a and the height v. They follow the right limb, are cut at the middle and mirrored to the left
    const bent = (a, v) => () => { const A = Math.atan(SLOPE), c = Math.cos(A), n = Math.sin(A), T = v * c, L = long(T), s0 = -T / 2 * SLOPE,
        len = i => rows > 1 ? i < rows ? T / rows * SLOPE : L : i ? L : -s0 * 2 + L * 0.3; // the first joints meet the middle where the rows do, so only whole pieces stand at the point
      let d = '';
      const at = (s, q) => [s * c + q * n, a + v / 2 + s * n - q * c], cut = pts => pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], r = p[0] >= 0 ? [p] : []; if (p[0] >= 0 !== q[0] >= 0) r.push([0, p[1] + (q[1] - p[1]) * p[0] / (p[0] - q[0])]); return r; });
      for (let i = 0, s = s0; s < far; i++) { const e = s + len(i); for (let r = 0; r < rows; r++) if ((i + r) % 2) { const q0 = T / 2 - r * T / rows + (r ? 0 : over), q1 = T / 2 - (r + 1) * T / rows - (r === rows - 1 ? over : 0), g = cut([at(s, q0), at(e, q0), at(e, q1), at(s, q1)]); if (g.length > 2) [1, -1].forEach(m => { d += toPath(g.map(p => [cx + m * p[0], p[1]])); }); } s = e; }
      return d || 'M0 0Z'; };
    // The two cotises of an ordinary with its middle at x, y. half: from there to its edge, turn: its direction in degrees
    const cots = (x, y, half, turn, bent) => !cs ? '' : `<g transform="translate(${f(x)} ${f(y)}) rotate(${turn})">` + [1, -1].map(s => `<path d="${cotise(o.cot.style, cs.w, s * (half + cs.gap + cs.w / 2), far, bent)}" fill="${P.fill(o.cot.t)}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`).join('') + '</g>';
    const room = fr.d === H.shapes.gonfanon.d ? 28 : 0, rim = fr.ring || fr.d; // rim: the outline that bordures follow
    const ring = (k, width, col) => { const d = inward(rim, u * k, room); return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(width + 2 * sw)}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(width)}"/>`; }; // k: the distance from the edge
    switch (o.id) {
      // A single embattled or raguly fess is only patterned along the top, as is customary.
      case 'fess': return cots(cx, cy, t / 2, 0) + bandSet(o.n, t).map(y => p([[-z, cy + y - t / 2], [X, cy + y - t / 2], [X, cy + y + t / 2], [-z, cy + y + t / 2]], st === 'embattled' ? [0] : [0, 2], level(cy + y - t / 2, t))).join('');
      case 'pale': return cots(cx, cy, t / 2, 90) + bandSet(o.n, t).map(x => p([[cx + x - t / 2, -z], [cx + x + t / 2, -z], [cx + x + t / 2, Y], [cx + x - t / 2, Y]], [1, 3], () => band(0, ...along2, cx + x - t / 2, t, long(t), true))).join('');
      case 'bend': case 'bends': {
        const sg = o.id === 'bend' ? 1 : -1, a = 46 * Math.PI / 180, start = Math.min((sg > 0 ? cx : w - cx) / Math.cos(a), cy / Math.sin(a)), R = o.free ? far : Math.hypot(w, h); // start: from the middle to where the bend enters the shield at the top
        return cots(cx, cy, t / 2, sg * 46) + bandSet(o.n, t).map(q => `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${sg * 46})">${p([[-far, q - t / 2], [far, q - t / 2], [far, q + t / 2], [-far, q + t / 2]], [0, 2], () => band(-sg * start, -R, R, q - t / 2, t, long(t), false, sg < 0))}</g>`).join('');
      }
      case 'chevron': return cots(cx, cy - u * 0.24 + t * 0.65, t * 0.65 * Math.cos(Math.atan(SLOPE)), 0, true) + bandSet(o.n, t * (st !== 'straight' && o.n > 2 ? 1.15 : 1.05)).map(q => { const a = cy - u * 0.24 + q, v = t * 1.3, m = SLOPE * far;
        return p([[cx - far, a + m], [cx, a], [cx + far, a + m], [cx + far, a + m + v], [cx, a + v], [cx - far, a + m + v]], [0, 1, 3, 4], bent(a, v)); }).join('');
      case 'cross': { const k = t * 0.46;
        return p([[cx - k, -z], [cx + k, -z], [cx + k, cy - k], [X, cy - k], [X, cy + k], [cx + k, cy + k], [cx + k, Y], [cx - k, Y], [cx - k, cy + k], [-z, cy + k], [-z, cy - k], [cx - k, cy - k]], [1, 2, 4, 5, 7, 8, 10, 11], crossed(cx, cy, k)); }
      case 'saltire': { const k = t * 0.42;
        return `<g transform="translate(${f(cx)} ${f(cy)}) rotate(46)">` + p([[-k, -far], [k, -far], [k, -k], [far, -k], [far, k], [k, k], [k, far], [-k, far], [-k, k], [-far, k], [-far, -k], [-k, -k]], [1, 2, 4, 5, 7, 8, 10, 11], crossed(0, 0, k)) + '</g>'; }
      case 'pall': { const k = t * 0.45, q = k * 1.414, m = far;
        return p([[cx, cy - q], [cx + m, cy - q - m], [cx + m, cy + q - m], [cx + k, cy + q - k], [cx + k, Y], [cx - k, Y], [cx - k, cy + q - k], [cx - m, cy + q - m], [cx - m, cy - q - m]], [0, 2, 3, 5, 6, 8]); }
      case 'pile': return p([[cx - w * 0.9, -2 - h * 1.68], [cx + w * 0.9, -2 - h * 1.68], [cx, h * 0.84]], [1, 2]);
      case 'chief': return p([[-z, -z], [X, -z], [X, h * 0.28], [-z, h * 0.28]], [2], () => band(0, ...along2, 0, h * 0.28, w / Math.max(1, Math.round(w / long(h * 0.28))), false, false, o.free));
      case 'base': return p([[-z, h * 0.78], [X, h * 0.78], [X, Y], [-z, Y]], [0]);
      case 'bordure': {
        const b = u * 0.2 * (o.w || 1); // half of it lies outside the edge
        const patterned = () => { // everything outside the patterned line. In a compony bordure the segments reach the tips of the pattern and are cut along the line
          const deep = b / 2 + u * trimUnit(o.w || 1) * 0.22 * PATTERNS[st].amp, line = trimmed(flat(inward(rim, b / 2, room)), st, u * trimUnit(o.w || 1)), d = `M${f(-far)} ${f(-far)}H${f(2 * far)}V${f(2 * far)}H${f(-far)}Z${line}`, id = o.t2 && P.clip();
          return `<path fill-rule="evenodd" d="${d}" fill="${fl}"/>` + (o.t2 ? `<clipPath id="${id}"><path clip-rule="evenodd" d="${d}"/></clipPath><path clip-path="url(#${id})" d="${componyPath(rim, deep, u * 0.14)}" fill="${P.fill(o.t2)}"/>` : '') + `<path d="${line}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
        };
        const band = st !== 'straight' ? patterned() : `<path d="${rim}" fill="none" stroke="${INK}" stroke-width="${f(b + 2 * sw)}"/><path d="${rim}" fill="none" stroke="${fl}" stroke-width="${f(b)}"/>` +
          (o.t2 ? `<path d="${componyPath(rim, b / 2, u * 0.14)}" fill="${P.fill(o.t2)}" stroke="${P.fill(o.t2)}" stroke-width="${f(sw * 0.4)}" stroke-linejoin="round"/>` : '');
        if (!fr.ring) return band;
        const id = P.clip(); // above the tails the bordure has an edge of its own, so its outer half must be cut away here
        return `<clipPath id="${id}"><path d="${rim}"/></clipPath><g clip-path="url(#${id})">${band}</g><path d="${rim}" fill="none" stroke="${INK}" stroke-width="${sw}"/>`;
      }
      case 'orle': case 'tressure': return rings(o.id, o.w || 1).map(r => ring(r[0], u * r[1], fl)).join('');
      case 'chain': case 'chains': { const c = chainOf(fr, o.w || 1, o.id === 'chains'); return c.layers.map(d => path(d)).join(''); }
      case 'tressureflory': { // the lilies alternately point outwards and inwards
        const q = f(u * 0.0016 * 100) / 100;
        return along(inward(rim, u * 0.09, room), 16).map((a, i) => `<path d="${FLEUR}" fill="${fl}" stroke="${INK}" stroke-width="${f(sw / q)}" transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(a[2] + (i % 2 ? 180 : 0))}) scale(${q})"/>`).join('') + ring(0.07, u * 0.022, fl) + ring(0.11, u * 0.022, fl);
      }
      case 'canton': return p([[-z, -z], [w * 0.32, -z], [w * 0.32, u * 0.32], [-z, u * 0.32]], []);
      case 'escutcheon': {
        const S = H.shapes.heater, k = Math.round(u * 0.34 / 200 * (o.w || 1) * 1e4) / 1e4, id = o.inner && P.clip(), rim = fill => `<path d="${S.d}" fill="${fill}" stroke="${INK}" stroke-width="${f(sw * 1.3 / k)}" stroke-linejoin="round"/>`;
        // pen makes the lines in the small arms thicker, so they do not disappear when scaled down
        return `<g transform="translate(${f(cx - 100 * k)} ${f(cy - 120 * k)}) scale(${k})">` + (o.inner ? `<clipPath id="${id}"><path d="${S.d}"/></clipPath><g clip-path="url(#${id})">${marshal(S, o.inner, P, at, Math.max(1, 0.6 / k))}</g>${rim('none')}` : rim(fl)) + '</g>'; }
      case 'label': { const a = fr.area[0] + fr.area[2] * 0.06, b = fr.area[2] * 0.88, y = fr.labelY, q = u * 0.045, g = u * 0.15, m = u * 0.035;
        let d = `M${f(a)} ${f(y)}H${f(a + b)}V${f(y + q)}`;
        const n = o.pts || 3, v = Math.min(1, 4.5 / n); // many points are narrower
        Array.from({ length: n }, (_, i) => a + b * (0.88 - 0.76 * i / (n - 1))).forEach(x => { d += `H${f(x + m * v)}L${f(x + m * 1.6 * v)} ${f(y + g)}H${f(x - m * 1.6 * v)}L${f(x - m * v)} ${f(y + q)}`; });
        return path(d + `H${f(a)}Z`); }
    }
    return '';
  }

  /* ---------- Charges ---------- */
  const accentOf = (ch, coat) => ch.accent !== 'auto' ? ch.accent : autoAccent(ch, coat);
  function autoAccent(ch, coat) {
    const D = H.charges[ch.id], like = H.nearest(ch.t), under = H.nearest(ch.place === 'ord' ? (H.model.centralOrd(coat) || {}).t : ch.place === 'chief' ? (coat.ords.find(o => o.id === 'chief') || {}).t : (H.model.bordureOf(ch, coat) || {}).t || coat.field.t[0]);
    if (D.acc === 'gules') return like === 'gules' || under === 'gules' ? (like === 'azure' || under === 'azure' ? 'or' : 'azure') : 'gules';
    if (D.acc === like) return like === 'or' ? 'gules' : 'or';
    return D.acc;
  }
  // Does the part follow the detail colour? Otherwise it has the charge's own colour. Eyes and teeth are white.
  const follows = (D, k) => k !== 'eye' && k !== 'teeth' && (D.inA.includes(k) || ['claws', 'beak', 'tongue', 'legs', 'comb'].includes(k) && !D.own.includes(k));
  function partOf(ch, coat, k) {
    if (ch.parts && ch.parts[k]) return ch.parts[k];
    return k === 'eye' || k === 'teeth' ? 'argent' : follows(H.charges[ch.id], k) ? autoAccent(ch, coat) : ch.t;
  }
  function figure(ch, coat, P, sw) {
    const F = P.fill(ch.t, ch.id === 'custom' || !H.charges[ch.id].flat);
    const ink = H.luminance(H.hex(ch.t, P.design.palette)) < 0.045 ? '#000' : INK; // fully black lines on dark charges
    if (ch.id === 'custom') return { w: 100, h: 100, svg: customSvg(ch, F, sw, ink) };
    const D = H.charges[ch.id], V = { F, A: D.details ? P.fill(accentOf(ch, coat), true) : F, L: ink };
    // Placeholders in the drawing: {F} main colour, {A} details, {L} line, {W7} line width
    const parts = Object.keys(D.parts).map(k => { const t = partOf(ch, coat, k); return t === ch.t && !D.inA.includes(k) ? '' : `<path fill="${P.fill(t, true)}" d="${D.parts[k]}"/>`; }).join('');
    const svg = `<g stroke-linejoin="round" stroke-linecap="round">${D.art.replace(/\{([FAL])\}/g, (_, k) => V[k]).replace(/\{W(\d+)\}/g, (_, n) => f(Math.max(+n, sw)))}${parts}</g>`;
    return { w: D.w, h: D.h, svg };
  }
  // Already sanitised in model.normalize. Scaled to 100 x 100.
  function customSvg(ch, F, sw, ink) {
    const m = ch.svg.match(/viewBox="([^"]+)">([\s\S]*)<\/svg>$/); if (!m) return '';
    const [x, y, w, h] = m[1].split(' ').map(Number), k = 100 / Math.max(w, h);
    const inner = ch.keep ? m[2] : m[2].replace(/ fill="(?!none)[^"]*"/g, '').replace(/ stroke(-width)?="[^"]*"/g, '');
    return `<g transform="translate(${f(50 - w * k / 2)} ${f(50 - h * k / 2)}) scale(${k}) translate(${-x} ${-y})" ${ch.keep ? '' : `fill="${F}" stroke="${ink}" stroke-width="${sw / k}" stroke-linejoin="round" paint-order="stroke"`}>${inner}</g>`;
  }
  // When editing, each element gets an address so the user interface can move it.
  // Elements inside an inescutcheon can only be moved while that shield is being edited. Otherwise the whole shield is moved.
  const within = key => key.slice(0, key.lastIndexOf('/') + 1), isActive = (P, key) => within(key) === within(P.part || 'coat');
  function handle(P, fr, path, name, x, y, svg) {
    const move = x || y ? ` transform="translate(${f(x / 200 * fr.w * (fr.k || 1))} ${f(y / 200 * fr.h * (fr.k || 1))})"` : '';
    if (!P.edit || within(fr.key) && !isActive(P, fr.key)) return move ? `<g${move}>${svg}</g>` : svg;
    return `<g class="movable" data-el="${fr.key}.${path}" data-fw="${f(fr.w * (fr.k || 1))}" data-fh="${f(fr.h * (fr.k || 1))}" tabindex="0" role="button" aria-label="${H.T('Flyt', 'Move')} ${name}"><g${move}>${svg}</g></g>`;
  }
  // Things that cannot be dragged (fixed ordinaries and strewn charges) can still be selected with a click
  const pickable = (P, fr, path, svg) => !P.select || within(fr.key) && !isActive(P, fr.key) ? svg : `<g data-sel="${fr.key}.${path}">${svg}</g>`;
  function stamp(ch, coat, P, cell, fr) {
    const D = ch.id === 'custom' ? { w: 100, h: 100 } : H.charges[ch.id];
    const k = Math.min(cell.w / D.w, cell.h / D.h) * 0.94 * (D.fit || 1) * ch.scale, pen = fr.pen || 1, sw = ch.id === 'custom' ? Math.min(2.2, Math.max(0.7, fr.u / 210 / k * pen)) : Math.min(22, fr.u / 230 / k * pen);
    const g = ch.n > 1 || ch.arr === 'semy' ? P.shared([ch.id, ch.t, ch.id === 'custom' ? [ch.keep, ch.svg] : [accentOf(ch, coat), autoAccent(ch, coat), JSON.stringify(ch.parts)], f(sw)].join('|'), () => figure(ch, coat, P, sw)) : figure(ch, coat, P, sw), q = fr.k || 1, x = cell.x + ch.dx / 200 * fr.w * q, y = cell.y + ch.dy / 200 * fr.h * q;
    const rot = (cell.rot || 0) + (ch.rot || 0);
    return `<g transform="translate(${f(x)} ${f(y)})${rot ? ` rotate(${f(rot)})` : ''} scale(${ch.flip ? -1 : 1} 1) scale(${Math.round(k * 1e4) / 1e4}) translate(${-g.w / 2} ${-g.h / 2})">${g.svg}</g>`;
  }

  /* ---------- Arrangement ---------- */
  const ROWS = { 1: [1], 2: [2], 3: [2, 1], 4: [2, 2], 5: [2, 1, 2], 6: [3, 2, 1], 7: [3, 3, 1], 8: [3, 2, 3], 9: [3, 3, 3], 10: [4, 3, 2, 1], 11: [4, 4, 3], 12: [4, 4, 4] };
  function grid(n, r, arr, aspect) {
    let rows;
    if (arr === 'row') rows = [n]; else if (arr === 'col') rows = Array(n).fill(1);
    else if (arr === 'bends') return grid(n, r, 'bend').map(c => Object.assign(c, { x: 2 * r[0] + r[2] - c.x }));
    else if (arr === 'bend') return seq(n, u => u).map((_, i) => { const s = Math.min(r[2], r[3]) / n, q = (i + 0.5) / n; return { x: r[0] + r[2] * q, y: r[1] + r[3] * (n === 1 ? 0.5 : 0.06 + 0.88 * q), w: s * 1.15, h: s * 1.15 }; });
    else {
      const ratio = r[2] / r[3];
      if (ratio > 2.2 && n <= 5) rows = [n]; else if (ratio < 0.45 && n <= 5) rows = Array(n).fill(1);
      else if (n === 2) rows = aspect > 1.25 && ratio < 1.6 ? [1, 1] : [2];
      else if (n === 3 && aspect > 1.8) rows = [1, 1, 1];
      else rows = ROWS[n];
    }
    const cols = Math.max(...rows), cw = r[2] / cols, chh = r[3] / rows.length, out = [];
    rows.forEach((m, i) => { for (let j = 0; j < m; j++) out.push({ x: r[0] + r[2] / 2 + (j - (m - 1) / 2) * cw, y: r[1] + (i + 0.5) * chh, w: cw, h: chh }); });
    return out;
  }
  // The outline charges can follow: the edge of the field without chief, base, label and tails. y: where it begins, k: the width of a bordure or the like along it
  function hem(coat, fr) {
    const has = id => coat.ords.some(o => o.id === id), G = H.shapes.gonfanon, rim = fr.room || fr.ring || (fr.d === G.d ? cutout(G.d, 0, 0, G.w, G.tails) : fr.d);
    const y = Math.max(fr.under || 0, has('label') ? fr.labelY + fr.u * 0.16 : has('chief') ? fr.h * 0.28 : 0), low = has('base') ? fr.h * 0.78 : fr.h;
    return { d: y || low < fr.h ? cutout(rim, 0, y, fr.w, low - y) : rim, y, k: fr.u * (has('bordure') ? 0.1 + grown(coat, 'bordure') : has('tressureflory') ? 0.17 : INNER.some(has) ? 0.135 + Math.max(...INNER.filter(has).map(id => grown(coat, id))) : 0) };
  }
  const nearest = pts => { let m = Infinity; pts.forEach((p, i) => { for (let j = 0; j < i; j++) m = Math.min(m, Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1])); }); return m; };
  // The distance from x, y to the central ordinary; negative on the ordinary itself
  function fromOrd(o, fr, x, y) {
    const { u, w, h } = fr, move = o.free ? 1 / 200 : 0, X = x - fr.cx - (o.dx || 0) * move * w, Y = y - fr.cy - (o.dy || 0) * move * h, A = Math.abs(X), t = thick(fr, o.n) * (o.w || 1), T = t * (1 + (o.n - 1) * 1.9) / 2, more = reach(o, fr), a = 46 * Math.PI / 180;
    const down = Math.abs(Y * Math.cos(a) - X * Math.sin(a)), up = Math.abs(Y * Math.cos(a) + X * Math.sin(a));
    switch (o.id) {
      case 'fess': return Math.abs(Y) - T - more;
      case 'pale': return A - T - more;
      case 'bend': return down - T - more;
      case 'bends': return up - T - more;
      case 'chevron': { const v = t * 1.3; return (Math.abs(Y + u * 0.24 - 0.88 * A - v / 2) - v / 2 - (o.n - 1) * t) / 1.33 - more; }
      case 'cross': return Math.min(A, Math.abs(Y)) - t * 0.46;
      case 'saltire': return Math.min(down, up) - t * 0.42;
      case 'pall': return Math.min(Y > 0 ? A : Infinity, Math.abs(Y + A) / Math.SQRT2) - t * 0.45;
      case 'pile': return (A - Math.max(0, 0.9 * w * (h * 0.84 - Y - fr.cy) / (h * 2.52 + 2))) * 0.94;
    }
    return Infinity;
  }
  // n points along the outline d, clear of the central ordinary. The longest free stretches get the most charges.
  function beside(d, n, s, main, E, fr) { return among(d, n, s, p => fromOrd(main, fr, p[0], p[1] + E.y) >= s * 0.5 + fr.u * 0.015); }
  // The same where only the points that pass the test free can be used
  function among(d, n, s, free) {
    const M = 240, all = along(d, M), open = all.map(free), from = open.indexOf(false); if (from < 0) return along(d, n);
    const runs = []; for (let i = 1, r = null; i <= M; i++) { const k = (from + i) % M; if (open[k]) { if (!r) runs.push(r = { at: [], n: 0 }); r.at.push(k); } else r = null; }
    if (!runs.length) return along(d, n);
    const step = Math.hypot(all[1][0] - all[0][0], all[1][1] - all[0][1]) || 1, room = r => (r.at.length * step + s) / (r.n + 1);
    for (let i = 0; i < n; i++) runs.reduce((a, b) => room(b) > room(a) + 0.5 * step ? b : a).n++;
    return runs.flatMap(r => Array.from({ length: r.n }, (_, i) => r.at[Math.round((i + 0.5) / r.n * (r.at.length - 1))])).sort((a, b) => a - b).map(k => all[k]);
  }
  // The outline is measured in small steps, so the two sides differ a little. When the points mirror each other about x = mid, they are made to do so exactly,
  // and a charge at the very top or bottom stands upright. Other points are returned unchanged.
  function mirrored(pts, mid, tol) {
    const turn = a => ((a + 180) % 360 + 360) % 360 - 180;
    const twin = pts.map(p => pts.reduce((b, q) => { const d = Math.hypot(q[0] + p[0] - 2 * mid, q[1] - p[1]); return d < b.d ? { q, d } : b; }, { d: Infinity }));
    if (twin.some((t, i) => t.d > tol || Math.abs(turn(t.q[2] + pts[i][2])) > 25 || twin[pts.indexOf(t.q)].q !== pts[i])) return pts;
    return pts.map((p, i) => { const q = twin[i].q; return [p[0] + (2 * mid - q[0] - p[0]) / 2, (p[1] + q[1]) / 2, turn(p[2] - turn(p[2] + q[2]) / 2)]; });
  }
  // n charges at equal distances along the edge, the first at the top centre, as large as there is room for
  const orles = {};
  function orle(n, coat, fr, main) {
    const E = hem(coat, fr), key = [E.d, E.y, E.k, fr.u, n, main ? [main.id, main.n, main.w, main.free, main.free && [main.dx, main.dy], fr.cx, fr.cy] : ''].join('|'); if (orles[key]) return orles[key];
    const at = s => { const d = inward(E.d, E.k + fr.u * 0.02 + s * 0.52); return mirrored(main ? beside(d, n, s, main, E, fr) : along(d, n), fr.w / 2, fr.u * 0.03); }, fits = s => nearest(at(s)) >= s;
    let s = fr.u * 0.21; if (!fits(s)) { let lo = fr.u * 0.03, hi = s; for (let i = 0; i < 6; i++) { s = (lo + hi) / 2; if (fits(s)) lo = s; else hi = s; } s = lo; }
    return orles[key] = { depth: E.k + fr.u * 0.04 + s, E, cells: at(s).map(p => ({ x: p[0], y: p[1] + E.y, w: s, h: s, out: p[2] })) };
  }
  // n points along the outline d: one at the top centre, one in each sharp corner when there are enough of them, and the rest evenly between. The two sides mirror each other
  function cornered(d, n, mid, tol) {
    const M = 480, H2 = M / 2, all = along(d, M), at = i => all[((Math.round(i) % M) + M) % M], turn = i => { const a = at(i - 3), b = at(i), c = at(i + 3), t = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); return Math.atan2(Math.sin(t), Math.cos(t)); };
    if (all.some((p, i) => Math.hypot(p[0] + at(M - i)[0] - 2 * mid, p[1] - at(M - i)[1]) > tol)) return along(d, n);
    const bends = all.map((_, i) => turn(i)), corners = []; for (let i = 6; i < H2 - 6; i++) if (bends[i] > 0.5 && ![-4, -3, -2, -1, 1, 2, 3, 4].some(k => bends[i + k] > bends[i] + (k < 0 ? 1e-6 : 0) || k < 0 && corners.includes(i + k))) corners.push(i);
    const low = n % 2 ? 0 : 1, side = (n - 1 - low) / 2; if (side < 1) return along(d, n);
    // stops: the corners in use on one side. The last stretch ends at the bottom centre, with a charge there only when the number is even
    const lay = stops => {
      const ends = [0, ...stops, H2], runs = stops.concat(H2).map((e, i) => ({ from: ends[i], len: e - ends[i], n: 0, tail: i === stops.length && !low ? 0.5 : 1 })), step = r => r.len / (r.n + r.tail);
      for (let i = stops.length; i < side; i++) runs.reduce((a, b) => step(b) > step(a) + 0.5 ? b : a).n++;
      const half = stops.concat(runs.flatMap(r => Array.from({ length: r.n }, (_, j) => r.from + (j + 1) * step(r)))); return [0, ...(low ? [H2] : []), ...half, ...half.map(i => M - i)].sort((a, b) => a - b);
    };
    const gap = r => Math.min(...r.map((v, i) => (i + 1 < r.length ? r[i + 1] : M) - v)), pick = [corners, corners.slice(0, 1)].filter(c => c.length && c.length <= side).map(lay).find(r => gap(r) >= M / n * 0.6);
    return (pick || lay([])).map(i => { const p = at(i); return [p[0], p[1], p[2]]; });
  }
  // n charges on the bordure o itself, along its middle and as large as its width allows. A chief or base on top of the bordure hides that part of it
  const onEdges = {};
  function onBordure(o, n, coat, fr) {
    const b = fr.u * (0.1 * (o.w || 1) - (o.line === 'straight' ? 0 : trimUnit(o.w || 1) * 0.22 * PATTERNS[o.line].amp)), rim = fr.ring || fr.d, os = layers(coat, 'ords').map(i => coat.ords[i]), above = id => os.findIndex(x => x.id === id) > os.indexOf(o), y0 = above('chief') ? fr.h * 0.28 : -Infinity, y1 = above('base') ? fr.h * 0.78 : Infinity;
    const key = [rim, fr.u, b, n, y0, y1].join('|'); if (onEdges[key]) return onEdges[key];
    const d = inward(rim, b / 2, fr.d === H.shapes.gonfanon.d ? 28 : 0), full = b * 0.8, some = y0 > 0 || y1 < Infinity, pts = mirrored(some ? among(d, n, full, p => p[1] - full * 0.6 >= y0 && p[1] + full * 0.6 <= y1) : cornered(d, n, fr.w / 2, fr.u * 0.03), fr.w / 2, fr.u * 0.03), s = Math.min(full, n > 1 ? Math.max(fr.u * 0.02, nearest(pts) * 0.95) : full);
    return onEdges[key] = pts.map(p => ({ x: p[0], y: p[1], w: s, h: s, out: p[2] }));
  }
  // Points for n charges in the shape of a chevron, cross, saltire or circle, measured from the centre. w and h: the room
  function figureOf(n, arr, w, h) {
    const a = Math.min(w, h * 1.3) / 2, b = Math.min(h, w * 1.3) / 2, r = [];
    if (arr === 'circle') return seq(n, u => [Math.sin(u * 2 * Math.PI) * Math.min(a, b), -Math.cos(u * 2 * Math.PI) * Math.min(a, b)]);
    if (arr === 'chevron') { // without a charge at the point, the two nearest it stand as far apart as the others
      const half = Math.floor(n / 2), g = n % 2 ? 1 : Math.hypot(a, 1.3 * b) / 2 / a; if (n % 2) r.push([0, -0.65 * b]);
      for (let j = 0; j < half; j++) { const t = (j + g) / (half - 1 + g); r.push([-t * a, (t * 2 - 1) * b * 0.65], [t * a, (t * 2 - 1) * b * 0.65]); }
      return r.sort((p, q) => p[0] - q[0]);
    }
    // The arms are filled evenly. A cross gets its extra charges at the foot or on both sides, a saltire at the top
    const plus = arr === 'cross', arms = plus ? [[0, 1], [0, -1], [-1, 0], [1, 0]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]], mid = plus ? n % 4 && n !== 2 : n % 2, m = n - (mid ? 1 : 0), full = Math.floor(m / 4), more = m % 4;
    const extra = plus ? [[], [0], [0, 1], [0, 2, 3]][more] : n === 2 ? [0, 3] : [0, 1].slice(0, more), long = full + (more ? 1 : 0);
    if (mid) r.push([0, 0]);
    arms.forEach((d, i) => { for (let j = 1; j <= full + (extra.includes(i) ? 1 : 0); j++) { const q = mid ? j / long : (j - 0.4) / (long - 0.4); r.push([d[0] * a * q, d[1] * b * q]); } });
    return r;
  }
  // The points are drawn in towards the centre of r until every charge is inside both r and the outline of the field
  const shapesOf = {};
  function shaped(n, arr, r, coat, fr) {
    const E = hem(coat, fr), key = [E.d, E.y, E.k, fr.u, n, arr, r.map(f)].join('|'); if (shapesOf[key]) return shapesOf[key];
    const P = polygon(E.d, fr.w, fr.h), pts = figureOf(n, arr, r[2], r[3]), cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2; let q, s;
    for (let k = 1; k > 0.2; k -= 0.02) {
      q = pts.map(p => [p[0] * k, p[1] * k]); s = Math.min(nearest(q) * 0.96, Math.min(r[2], r[3]) * 0.34);
      if (q.every(p => Math.abs(p[0]) + s * 0.47 <= r[2] / 2 && Math.abs(p[1]) + s * 0.47 <= r[3] / 2 && clearOf(P, cx + p[0], cy + p[1] - E.y, E.k + s * 0.52))) break;
    }
    return shapesOf[key] = q.map(p => ({ x: cx + p[0], y: cy + p[1], w: s, h: s }));
  }
  // Mirrored "bend", drawn in towards the centre when the ends would be cut off by the edge
  function sinister(n, r, coat, fr) {
    const E = hem(coat, fr), P = polygon(E.d, fr.w, fr.h), cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2, all = grid(n, r, 'bends'); let q;
    for (let k = 1; k > 0.4; k -= 0.02) { q = all.map(c => ({ x: cx + (c.x - cx) * k, y: cy + (c.y - cy) * k, w: c.w * k, h: c.h * k })); if (q.every(c => clearOf(P, c.x, c.y - E.y, E.k + c.w * 0.5))) break; }
    return q;
  }
  const SHAPED = ['chevron', 'cross', 'saltire', 'circle'], EDGE = ['orle', 'orleout'];
  // Positions in the field around a central ordinary: [fields], [order of distribution]
  // When cotises take nearly all the room, the charges become small instead of vanishing
  function around(o, fr) {
    const a = zones(o, fr); if (a && reach(o, fr)) a.z.forEach(z => { z[2] = Math.max(z[2], fr.u * 0.05); z[3] = Math.max(z[3], fr.u * 0.05); }); return a;
  }
  function zones(o, fr) {
    const [x, y, w, h] = fr.area, { cx, cy, u } = fr, t = thick(fr, o.n) * (o.w || 1), T = (o.n === 1 ? t : t * (1 + (o.n - 1) * 1.9)) / 2 + u * 0.025 + reach(o, fr), out = reach(o, fr), b = y + h, r = x + w;
    const L = cx - T - x, R = r - cx - T, U = cy - T - y, D = b - cy - T;
    switch (o.id) {
      case 'fess': return { z: [[x, y, w, U], [x + w * 0.12, cy + T, w * 0.76, D]], n: [0, 1, 0, 1, 0, 1] };
      case 'pale': return { z: [[x, y, L, h * 0.9], [cx + T, y, R, h * 0.9]], n: [0, 1] };
      // out: cotises push the charges into the corners
      case 'bend': return { z: [[cx + w * 0.08 + out * 1.1, y, r - cx - w * 0.08 - out * 1.1, h * 0.42 - out * 0.8], [x + w * 0.06, cy + h * 0.1 + out, w * 0.4 - out * 1.1, h * 0.4 - out]], n: [0, 1] };
      case 'bends': return { z: [[x, y, w * 0.42 - out * 1.1, h * 0.42 - out * 0.8], [cx + w * 0.04 + out * 1.1, cy + h * 0.1 + out, w * 0.4 - out * 1.1, h * 0.4 - out]], n: [0, 1] };
      case 'chevron': return { z: [[x, y, w * 0.33 - out * 0.6, h * 0.32 - out * 0.6], [r - w * 0.33 + out * 0.6, y, w * 0.33 - out * 0.6, h * 0.32 - out * 0.6], [cx - w * 0.2, cy + t * 0.75 + out * 1.33, w * 0.4, b - cy - t * 0.75 - out * 1.33]], n: [0, 1, 2], one: 2 };
      case 'cross': { const q = T * 0.95; return { z: [[x, y, cx - q - x, cy - q - y], [cx + q, y, r - cx - q, cy - q - y], [x + (fr.taper ? w * 0.08 : 0), cy + q, cx - q - x - (fr.taper ? w * 0.08 : 0), (b - cy - q) * (fr.taper ? 0.8 : 1)], [cx + q, cy + q, r - cx - q - (fr.taper ? w * 0.08 : 0), (b - cy - q) * (fr.taper ? 0.8 : 1)]], n: [0, 1, 2, 3] }; }
      case 'saltire': return { z: [[cx - w * 0.17, y, w * 0.34, h * 0.28], [x, cy - h * 0.14, w * 0.27, h * 0.28], [r - w * 0.27, cy - h * 0.14, w * 0.27, h * 0.28], [cx - w * 0.17, b - h * 0.28, w * 0.34, h * 0.28]], n: [0, 1, 2, 3] };
      case 'pall': return { z: [[cx - w * 0.2, y, w * 0.4, h * 0.3], [x, cy, w * 0.34, h * 0.36], [r - w * 0.34, cy, w * 0.34, h * 0.36]], n: [0, 1, 2] };
      case 'pile': return { z: [[x, b - h * 0.52, w * 0.3, h * 0.36], [r - w * 0.3, b - h * 0.52, w * 0.3, h * 0.36]], n: [0, 1] };
    }
  }
  function onOrd(o, n, fr) {
    const [x, y, w, h] = fr.area, { cx, cy, u } = fr, t = thick(fr, 1) * (o.w || 1) * 0.84, r = [], spread = (len, i) => (i - (n - 1) / 2) * Math.min(len / n, u * 0.45);
    if (o.n > 1) return [];
    for (let i = 0; i < n; i++) switch (o.id) {
      case 'fess': r.push({ x: x + w / 2 + spread(w, i), y: cy, w: Math.min(w / n, w * 0.6), h: t }); break;
      case 'pale': r.push({ x: cx, y: y + h / 2 + spread(h, i), w: t, h: h / n }); break;
      case 'bend': { const s = spread(u, i); r.push({ x: cx + s * 0.7, y: cy + s * 0.72, w: t, h: Math.min(u * 0.9 / n, t * 1.5), rot: -44 }); break; }
      case 'bends': { const s = spread(u, i); r.push({ x: cx + s * 0.7, y: cy - s * 0.72, w: t, h: Math.min(u * 0.9 / n, t * 1.5), rot: 44 }); break; }
      case 'chevron': { const q = n === 1 ? 0 : (i / (n - 1) - 0.5) * u * 0.62; r.push({ x: cx + q, y: cy - u * 0.24 + thick(fr, 1) * (o.w || 1) * 0.7 + Math.abs(q) * 0.88, w: t * 0.95, h: t * 0.95 }); break; }
      case 'cross': { const d = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]][i % 5]; r.push({ x: cx + d[0] * w * 0.36 * (fr.crossX ? 0.6 : 1), y: cy + d[1] * h * 0.36, w: t * 0.86, h: t * 0.86 }); break; }
      case 'saltire': { const d = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]][i % 5]; r.push({ x: cx + d[0] * u * 0.27, y: cy + d[1] * u * 0.28, w: t * 0.8, h: t * 0.8 }); break; }
      case 'pall': { const d = [[0, 0.05], [-0.27, -0.27], [0.27, -0.27], [0, 0.34]][i % 4]; r.push({ x: cx + d[0] * u, y: cy + d[1] * u, w: t * 0.8, h: t * 0.8 }); break; }
      case 'pile': r.push({ x: cx, y: h * (0.12 + 0.2 * i) + y * 0.4, w: fr.w * (0.36 - 0.1 * i), h: h * 0.2 }); break;
    }
    return r;
  }
  // Charges cs that share the positions all take turns: the ones that belong to ch
  function turns(ch, cs, all) { const order = cs.flatMap((c, j) => seq(c.n, u => ({ c, j, u: u + 0.5 / c.n }))).sort((a, b) => a.u - b.u || a.j - b.j); return all.filter((_, i) => order[i].c === ch); }
  function cells(ch, coat, fr) {
    const aspect = ch.id === 'custom' ? 1 : H.charges[ch.id].w / H.charges[ch.id].h, main = H.model.centralOrd(coat);
    if (ch.place !== 'mark') fr = Object.assign({}, fr, hoisted(main, fr) ? { cx: fr.crossX } : { crossX: 0 }); // the charges follow the cross
    if (ch.place === 'mark') return [{ x: fr.cx, y: fr.area[1] + fr.u * 0.09, w: fr.u * 0.17, h: fr.u * 0.17 }];
    if (ch.place === 'chief' && coat.ords.some(o => o.id === 'chief')) { const q = fr.h * 0.28; return grid(ch.n, inside(fr, [fr.area[0], q * 0.12, fr.area[2], q * 0.76], ch.n), 'row'); }
    const rim = H.model.bordureOf(ch, coat); // several kinds on the bordure take turns
    if (rim) { const cs = coat.charges.filter(c => H.model.bordureOf(c, coat)); return turns(ch, cs, onBordure(rim, cs.reduce((s, c) => s + c.n, 0), coat, fr)).map(c => ch.arr === 'orleout' ? Object.assign({ rot: c.out }, c) : c); }
    if (ch.arr === 'semy') {
      const q = fr.u / 4.4, r = [];
      for (let j = 0, y = q * 0.35; y < fr.h + q; j++, y += q * 0.95) for (let x = fr.w / 2 - Math.ceil(fr.w / q) * q + (j % 2 ? q / 2 : 0); x < fr.w + q; x += q) if (x > -q && y > -q) r.push({ x, y, w: q * 0.68, h: q * 0.68 });
      return r;
    }
    if (ch.place === 'ord' && main) return onOrd(main, ch.n, fr);
    // Charges along the edge or in a circle leave the middle to the others. Several kinds along the edge take turns.
    const rounds = arrs => coat.charges.filter(c => c.n > 1 && arrs.includes(c.arr) && c.place !== 'mark' && !H.model.bordureOf(c, coat) && !(c.place === 'ord' && main) && !(c.place === 'chief' && coat.ords.some(o => o.id === 'chief')));
    const edge = rounds(EDGE), wheel = rounds(['circle']), ring = edge.length ? orle(edge.reduce((s, c) => s + c.n, 0), coat, fr, main) : null;
    if (edge.includes(ch)) return turns(ch, edge, ring.cells).map(c => ch.arr === 'orleout' ? Object.assign({ rot: c.out }, c) : c);
    if (!main && (ch.place !== 'over' || fr.bare || ch.arr === 'circle')) {
      if (ring) { const a = fr.area, r = roomIn(ring.E.d, fr.w, fr.h, [a[0], a[1] - ring.E.y, a[2], a[3]], 1, ring.depth); fr.area = [r[0], r[1] + ring.E.y, r[2], r[3]]; }
      if (wheel.length) {
        const all = shaped(wheel.reduce((s, c) => s + c.n, 0), 'circle', fr.area, coat, fr); if (wheel.includes(ch)) return turns(ch, wheel, all);
        const x = fr.area[0] + fr.area[2] / 2, y = fr.area[1] + fr.area[3] / 2, q = Math.max(fr.u * 0.08, Math.hypot(all[0].x - x, all[0].y - y) - all[0].w * 0.55) * 0.78; fr.area = [x - q, y - q, 2 * q, 2 * q];
      }
    } else if (wheel.includes(ch)) return turns(ch, wheel, shaped(wheel.reduce((s, c) => s + c.n, 0), 'circle', fr.area, coat, fr));
    const lay = r => ch.n > 1 && SHAPED.includes(ch.arr) ? shaped(ch.n, ch.arr, r, coat, fr) : ch.n > 1 && ch.arr === 'bends' ? sinister(ch.n, r, coat, fr) : grid(ch.n, r, ch.arr, aspect);
    const loose = c => c.place === 'field' || c.place === 'bordure' && !H.model.bordureOf(c, coat);
    const inField = c => c.arr !== 'semy' && !edge.includes(c) && !wheel.includes(c) && (loose(c) || (c.place === 'ord' && !main) || (c.place === 'chief' && !coat.ords.some(o => o.id === 'chief')));
    const peers = coat.charges.filter(inField), nth = peers.indexOf(ch);
    if (loose(ch) && main && ch.arr === 'auto') {
      // Several kinds of charges share the positions around the ordinary
      const auto = peers.filter(c => c.arr === 'auto'), total = auto.reduce((s, c) => s + c.n, 0), from = auto.slice(0, auto.indexOf(ch)).reduce((s, c) => s + c.n, 0);
      const a = around(main, fr), cnt = a.z.map(() => 0);
      if (total === 1 && a.one !== undefined) cnt[a.one] = 1; else for (let i = 0; i < total; i++) cnt[a.n[i % a.n.length]]++;
      return a.z.flatMap((z, i) => cnt[i] ? grid(cnt[i], inside(fr, z), 'auto', aspect) : []).slice(from, from + ch.n);
    }
    if (nth >= 0 && peers.length > 1 && !main) { // divide the field into horizontal bands, one per kind
      const [x, y, w, h] = fr.area, q = h / peers.length;
      return lay([x, y + nth * q, w, q]);
    }
    return lay(fr.area);
  }

  /* ---------- Lower quarters ---------- */
  // Heralds draw the charges in the lower quarters about as large as those above and move them in towards the middle line, even when the shield narrows.
  // So the charges are laid out as in the quarter diagonally above, and the whole group is then moved, and only if necessary scaled down, until its real outline fits the field.
  const outlines = {};
  function convex(p) { // the convex hull
    p = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = q => { const r = []; q.forEach(c => { while (r.length > 1) { const a = r[r.length - 2], b = r[r.length - 1]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break; r.pop(); } r.push(c); }); r.pop(); return r; };
    return half(p).concat(half(p.slice().reverse()));
  }
  const OCTAGON = [[-0.5, -0.3], [-0.3, -0.5], [0.3, -0.5], [0.5, -0.3], [0.5, 0.3], [0.3, 0.5], [-0.3, 0.5], [-0.5, 0.3]];
  // The hull of a charge measured from its centre. The drawings consist only of M, l, c and z
  function outlineOf(id) {
    if (id === 'custom') return OCTAGON.map(p => [p[0] * 100, p[1] * 100]); if (outlines[id]) return outlines[id];
    const D = H.charges[id], r = [];
    for (const [, d] of D.art.matchAll(/ d="([^"]+)"/g)) { let x = 0, y = 0, x0 = 0, y0 = 0;
      for (const [, c, nums] of d.matchAll(/([Mlcz])([^Mlcz]*)/g)) { const n = (nums.match(/-?[\d.]+/g) || []).map(Number), step = c === 'c' ? 6 : 2; if (c === 'z') { x = x0; y = y0; continue; }
        for (let i = step - 2; i + 1 < n.length; i += step) { if (c === 'M') { x = x0 = n[i]; y = y0 = n[i + 1]; } else { x += n[i]; y += n[i + 1]; } r.push([x - D.w / 2, y - D.h / 2]); } } }
    return outlines[id] = convex(r);
  }
  // Finds [scale, x, y]: how large the group pts can be (at most its own size) and where its centre goes. E: the outline from hem()
  const fitted = {};
  function fitInto(E, w, h, pts, gap) {
    const key = [E.d, E.y, f(E.k + gap), pts.map(p => f(p[0]) + ' ' + f(p[1]))].join('|'); if (fitted[key]) return fitted[key];
    const P = polygon(E.d, w, h), X = pts.map(p => p[0]), Y = pts.map(p => p[1]), W = Math.max(...X) - Math.min(...X), T = Math.max(...Y) - Math.min(...Y), cx = Math.min(...X) + W / 2, cy = Math.min(...Y) + T / 2, N = 20;
    let last = pts[0]; // the point that was outside most recently is tried first, since it is most likely to be outside the next time too
    const at = s => { const free = []; if (W * s < w && T * s < h - E.y) for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = W * s / 2 + (w - W * s) * i / N, y = T * s / 2 + (h - E.y - T * s) * j / N, ok = p => clearOf(P, x + (p[0] - cx) * s, y + (p[1] - cy) * s, E.k + gap); if (ok(last) && pts.every(p => ok(p) || (last = p, false))) free.push([x, y]); }
      if (!free.length) return null; const m = [0, 1].map(a => free.reduce((t, p) => t + p[a], 0) / free.length), far = p => Math.hypot(p[0] - m[0], p[1] - m[1]); return [s, ...free.reduce((a, b) => far(b) < far(a) - 1e-6 ? b : a)]; };
    let best = at(1); if (!best) { let lo = 0.3, hi = 1; for (let i = 0; i < 6; i++) { const s = (lo + hi) / 2, r = at(s); if (r) { best = r; lo = s; } else hi = s; } }
    return fitted[key] = best && { s: best[0], x: best[1] - cx * best[0], y: best[2] + E.y - cy * best[0] }; // a point p lands at p * s + (x, y)
  }
  // Only arms whose ordinaries lie along the edges. With an ordinary through the middle the charges are placed around it as before.
  // tight: older arms with charges placed by hand keep the layout they were made for, see model.normalize
  const AT_EDGE = ['chief', 'base', 'label', 'bordure', 'orle', 'tressure', 'tressureflory', 'chain'], snug = c => !c.tight && c.ords.every(o => o.over || AT_EDGE.includes(o.id));
  const inGroup = (c, coat) => c.place !== 'mark' && !H.model.bordureOf(c, coat) && c.arr !== 'semy' && !(c.place === 'chief' && coat.ords.some(o => o.id === 'chief'));
  // Slightly enlarged charges are fitted too. Beyond 1.3 they are meant to be larger than the field allows, and smaller ones keep their place while being resized.
  function groupFit(coat, fr, up) {
    const all = coat.charges.filter(c => inGroup(c, coat)), own = all.filter(c => c.place !== 'over'), use = own.length ? own : all; if (!use.length || all.some(c => c.n > 1 && EDGE.includes(c.arr))) return null;
    const pts = use.flatMap(c => { const D = c.id === 'custom' ? { w: 100, h: 100 } : H.charges[c.id], o = outlineOf(c.id); return cells(c, coat, up).flatMap(q => { const k = Math.min(q.w / D.w, q.h / D.h) * 0.94 * (D.fit || 1) * Math.max(1, Math.min(1.3, c.scale)); return o.map(p => [q.x + p[0] * k * (c.flip ? -1 : 1), q.y + p[1] * k]); }); });
    return fitInto(hem(coat, fr), fr.w, fr.h, convex(pts), fr.u * 0.035);
  }

  /* ---------- Layers ---------- */
  // The charges from bottom to top. Without chosen layers (z) they follow the placement and then the list.
  const PLACE = H.model.PLACES, isSemy = c => c.arr === 'semy' && c.place !== 'mark';
  // The ordinaries (kind 'ords') have layers of their own: normally the central ones, then those along the edges, then the label.
  const ordStage = o => H.ordinaries[o.id].central ? 0 : o.id === 'label' ? 2 : 1;
  function layers(coat, kind) {
    if (kind === 'ords') { const own = coat.ords.some(o => Number.isFinite(o.z)), z = o => !own ? 0 : Number.isFinite(o.z) ? o.z : 1000; return coat.ords.map((o, i) => i).sort((a, b) => { const p = coat.ords[a], q = coat.ords[b]; return z(p) - z(q) || ordStage(p) - ordStage(q) || a - b; }); }
    const set = coat.charges.some(c => c.z !== null && c.z !== undefined), rank = c => isSemy(c) ? -1 : PLACE.indexOf(c.place), z = c => !set ? 0 : c.z === null || c.z === undefined ? 1000 : c.z;
    return coat.charges.map((c, i) => i).sort((a, b) => { const p = coat.charges[a], q = coat.charges[b]; return z(p) - z(q) || rank(p) - rank(q) || a - b; });
  }
  function moveLayer(coat, i, by, kind) {
    const o = layers(coat, kind), at = o.indexOf(i), to = Math.max(0, Math.min(o.length - 1, at + by)); o.splice(at, 1); o.splice(to, 0, i);
    o.forEach((k, z) => { coat[kind || 'charges'][k].z = z; });
  }

  /* ---------- Grid ---------- */
  // The centre is where the divisions and ordinaries of the field meet. In pointed shields it is slightly high.
  const middle = fr => [fr.area[0] + fr.area[2] / 2, fr.area[1] + fr.area[3] / 2];
  function gridSvg(fr) {
    const [x, y] = middle(fr), q = fr.u / 8, L = fr.w + fr.h; let fine = '';
    for (let i = -40; i <= 40; i++) if (i) { const a = x + i * q, b = y + i * q; if (a > 0 && a < fr.w) fine += `M${f(a)} 0V${f(fr.h)}`; if (b > 0 && b < fr.h) fine += `M0 ${f(b)}H${f(fr.w)}`; }
    const main = `M${f(x)} 0V${f(fr.h)}M0 ${f(y)}H${f(fr.w)}`, diag = `M${f(x - L)} ${f(y - L)}L${f(x + L)} ${f(y + L)}M${f(x - L)} ${f(y + L)}L${f(x + L)} ${f(y - L)}`;
    const line = (d, w, o) => `<path d="${d}" stroke="#000" stroke-width="${w + 1.6}" opacity="${o * 0.5}"/><path d="${d}" stroke="#fff" stroke-width="${w}" opacity="${o}"/>`;
    return `<g class="grid" data-x="${f(x)}" data-y="${f(y)}" data-q="${q}" fill="none" pointer-events="none">${line(fine, 0.7, 0.45)}${line(diag, 1, 0.8)}${line(main, 1.4, 1)}<g class="snap"></g></g>`.replace(/<path /g, '<path vector-effect="non-scaling-stroke" ');
  }
  // Nearest point on grid lines (spacing q), diagonals or the centres of other charges (pts). Everything is measured from the centre.
  function snap(p, q, tol, pts) {
    const near = i => { let b = null; pts.map(o => o[i]).concat(Math.round(p[i] / q) * q).forEach(c => { const d = Math.abs(c - p[i]); if (d <= tol && (b === null || d < Math.abs(b - p[i]))) b = c; }); return b; };
    const x = near(0), y = near(1); if (x !== null && y !== null) return [x, y];
    for (const s of [1, -1]) {
      if (x !== null && Math.abs(s * x - p[1]) <= tol) return [x, s * x];
      if (y !== null && Math.abs(s * y - p[0]) <= tol) return [s * y, y];
      if (x === null && y === null && Math.abs(p[0] - s * p[1]) / Math.SQRT2 <= tol) { const m = (p[0] + s * p[1]) / 2; return [m, s * m]; }
    }
    return [x === null ? p[0] : x, y === null ? p[1] : y];
  }

  /* ---------- Complete arms ---------- */
  const movable = o => !RIMS.includes(o.id); // bordures always follow the edge
  // Where an ordinary stands when dx is 0, measured from the centre as in position()
  function homeX(design, key, o) { const S = H.shapes[design.shape]; return key === 'coat' && !design.quarter && hoisted(o, S) ? (S.crossX - middle(soloFrame(S, design.point && pointOf(S)))[0]) / S.w * 200 : 0; }
  // The frame with the room that is left when the ordinaries along the edges have taken theirs
  function roomFor(coat, fr0) {
    const fr = Object.assign({}, fr0, { area: fr0.area.slice() }), has = id => coat.ords.some(o => o.id === id);
    const shrink = (l, t, b) => { fr.area = [fr.area[0] + l, fr.area[1] + t, fr.area[2] - 2 * l, fr.area[3] - t - b]; };
    fr.labelY = (has('chief') ? fr.h * 0.28 : fr.area[1] * 0.7) + fr.u * 0.03;
    const line = RIMS.filter(has), more = !line.length ? 0 : has('bordure') ? grown(coat, 'bordure') : Math.max(...line.map(id => grown(coat, id))), take = v => fr.u * Math.max(0, v + more);
    if (has('bordure')) { shrink(take(0.05), take(0.07), take(0.05)); fr.labelY += take(0.06); } else if (line.length) shrink(take(0.1), take(0.13), take(0.1));
    if (has('chief')) { const top = fr.h * 0.28 + fr.u * 0.03; shrink(0, Math.max(0, top - fr.area[1]), 0); }
    if (has('base')) shrink(0, 0, Math.max(0, fr.area[1] + fr.area[3] - fr.h * 0.77));
    if (has('label') && !H.model.centralOrd(coat)) shrink(0, Math.max(0, fr.labelY + fr.u * 0.16 - fr.area[1]), 0);
    if (fr.split && line.length) { // in halves and quarters: clear of the bordure, also in notches and points
      const gap = take(has('bordure') ? 0.13 : 0.16), rim = fr.room || fr.ring || fr.d;
      if (Math.min(fr.area[2], fr.area[3]) < fr.u * 0.12) fr.area = roomIn(rim, fr.w, fr.h, fr0.area, 1, gap * 0.8); else if (!H.model.centralOrd(coat)) fr.area = roomIn(rim, fr.w, fr.h, fr.area, 1, gap);
    }
    fr.cy = fr.area[1] + fr.area[3] / 2; fr.cx = fr.area[0] + fr.area[2] / 2; return fr;
  }
  function drawCoat(coat, fr0, P) {
    const fr = roomFor(coat, fr0), mid = middle(fr0), up = fr0.up && roomFor(coat, fr0.up), G = up && groupFit(coat, fr, up); if (G) fr.k = (up.k || 1) * G.s;
    const place = ch => G && inGroup(ch, coat) ? cells(ch, coat, up).map(c => Object.assign({}, c, { x: c.x * G.s + G.x, y: c.y * G.s + G.y, w: c.w * G.s, h: c.h * G.s })) : cells(ch, coat, fr);
    const put = ch => { const at = ch.at === undefined ? coat.charges.indexOf(ch) : ch.at, semy = ch.arr === 'semy' && ch.place !== 'mark', name = ch.id === 'custom' ? H.T('egen figur', 'custom charge') : H.noun(H.charges[ch.id], 1);
      const cs = place(ch), key = `${fr.key}.${at}`;
      if (P.homes && !P.homes[key]) { P.homes[key] = semy ? [] : (() => { const D = ch.id === 'custom' ? { w: 100, h: 100 } : H.charges[ch.id]; return cs.map(c => { const k = Math.min(c.w / D.w, c.h / D.h) * 0.94 * (D.fit || 1) * ch.scale; const W = fr.w * (fr.k || 1) / 200, Q = fr.h * (fr.k || 1) / 200; return [(c.x - mid[0]) / W, (c.y - mid[1]) / Q, D.w * k / W, D.h * k / Q]; }); })(); Object.assign(P.homes[key], { k: fr.k || 1, fr, mid }); } // in the same units as the offsets, which are scaled down by fr.k
      if (P.homes) return '';
      if (P.log) { const D = ch.id === 'custom' ? { w: 100, h: 100 } : H.charges[ch.id], q = fr.k || 1; cs.forEach((c, i) => { const p = !semy && ch.pos && ch.pos[i] || [0, 0], k = Math.min(c.w / D.w, c.h / D.h) * 0.94 * (D.fit || 1) * ch.scale;
        P.log.push({ kind: 'charge', charge: ch, coat, at: P.at, fr, x: c.x + (ch.dx + p[0]) / 200 * fr.w * q, y: c.y + (ch.dy + p[1]) / 200 * fr.h * q, w: D.w * k, h: D.h * k, rot: (c.rot || 0) + (ch.rot || 0) }); }); return ''; }
      const all = cs.map((c, i) => { const p = !semy && ch.pos && ch.pos[i] || [0, 0], s = stamp(ch, coat, P, c, fr); return semy ? s : handle(P, fr, `charges.${at}.${i}`, name + (ch.n > 1 ? ' ' + (i + 1) : ''), p[0], p[1], s); }).join(''); return semy ? pickable(P, fr, 'charges.' + at, all) : all; };
    const ords = os => os.filter(o => (!P.homes || o.inner) && !(o.over && P.spread && !within(fr.key))).map( // when measuring, only the arms inside an inescutcheon matter
o => !o.free || !movable(o) ? pickable(P, fr, 'ords.' + coat.ords.indexOf(o), drawOrd(o, fr, P, `${fr.key}/${coat.ords.indexOf(o)}/`)) : handle(P, fr, 'ords.' + coat.ords.indexOf(o), H.noun(H.ordinaries[o.id], 1), o.dx || 0, o.dy || 0, drawOrd(o, fr, P, `${fr.key}/${coat.ords.indexOf(o)}/`))).join('');
    // Ordinaries are drawn just before the first charge that must lie on top of them, together with any layers below them
    const todo = layers(coat, 'ords').map(i => coat.ords[i]), STAGE = { field: 1, ord: 1, chief: 2, bordure: 2, over: 2, mark: 3 }; let out = '', done = 0;
    const upTo = n => { let end = todo.length; while (end > done && ordStage(todo[end - 1]) >= n) end--; out += ords(todo.slice(done, end)); done = end; };
    layers(coat).forEach(i => { const c = coat.charges[i]; upTo(isSemy(c) ? 0 : STAGE[c.place]); out += put(c); });
    upTo(3); return out + (P.grid && isActive(P, fr0.key) ? gridSvg(fr0) : '');
  }

  function body(design, P) {
    const S = design.on || H.shapes[design.shape], fr = frame(S.w, S.h, S.area, S.d, S.crossX); fr.key = 'coat';
    fr.bare = !!S.bare;
    if (S.bare) return drawCoat(Object.assign({}, design.coat, { ords: [], charges: design.coat.charges.map((c, at) => Object.assign({}, c, { place: 'over', at })).filter(c => c.arr !== 'semy') }), fr, P);
    return marshal(S, design, P, '', 1);
  }
  const tapers = S => S.cat !== 'flag' && !S.even; // narrower at the bottom than at the top
  // In halves and quarters the bordures stop above the tails: the outline of the field without them, or nothing when the field has no tails
  const aboveTails = (S, x, y, w, h) => S.tails && y + h > S.tails ? cutout(S.d, x, y, w, S.tails - y) : null;
  // One half of impaled arms: the area leaves a narrow margin at the middle line and follows the shape at the outer edge
  function halfFrame(S, right) {
    const w = S.w / 2, gap = Math.round(w * 0.08), out = Math.round((right ? S.w - S.area[0] - S.area[2] : S.area[0]) * 0.82);
    const q = frame(w, S.h, right && S.half || [right ? gap : out, S.area[1], w - gap - out, S.area[3]], cutout(S.d, right ? w : 0, 0, w, S.h));
    q.u = Math.min(w * 1.4, S.h); q.taper = tapers(S); q.split = true; q.ring = aboveTails(S, right ? w : 0, 0, w, S.h); return q;
  }
  /* ---------- The small field in the base ---------- */
  // Two curves that begin upright at a tip on the middle line and end at the lower corners of the shape. y(x): the height of the line at x.
  // They are quarter ellipses, but in flags and shapes with a flat bottom they are straighter and begin higher up, or there would be no room for charges between them
  const pointsOf = {};
  function pointOf(S) {
    if (pointsOf[S.d]) return pointsOf[S.d]; const p = flat(S.d), mid = S.w / 2, h = S.area[1] + S.area[3] / 2, base = S.tails || S.h;
    const cross = (a, v) => p.flatMap((q, i) => { const r = p[(i || p.length) - 1]; return (r[a] > v) !== (q[a] > v) ? [r[1 - a] + (q[1 - a] - r[1 - a]) * (v - r[a]) / (q[a] - r[a])] : []; });
    const deep = Math.min(base, Math.max(...cross(0, mid + 0.01))), low = cross(1, base * 0.9), wide = S.cat === 'flag' || Math.max(...low) - Math.min(...low) > S.w * 0.9;
    const top = h + (deep - h) * (wide ? 0.08 : 0.3), e = wide ? 1.4 : 2, y = x => top + (base - top) * Math.pow(1 - Math.pow(1 - Math.min(1, Math.abs(x - mid) / mid), e), 1 / e);
    const half = Array.from({ length: 49 }, (_, i) => mid * (i / 48) ** 2), xs = half.slice(1).reverse().map(v => mid - v).concat(half.map(v => mid + v)); // closer together at the tip
    return pointsOf[S.d] = { top, y, line: toPath(xs.map(x => [x, y(x)])).slice(0, -1) };
  }
  // The part of the outline d above the line y(x), or below it. It is measured column by column, and closer together at the tip, where the line is steep
  const carved = {};
  function carve(d, y, mid, below) {
    const key = [d, f(y(mid)), f(y(0)), f(mid), below].join('|'); if (carved[key]) return carved[key];
    const p = flat(d), X = p.map(q => q[0]), a = Math.min(...X) + 0.01, b = Math.max(...X) - 0.01, xs = X.flatMap(x => [x - 0.01, x + 0.01]);
    for (let i = 0; i <= 60; i++) { const u = i / 60; xs.push(a + (b - a) * u, mid + (b - a) * u * u, mid - (b - a) * u * u); }
    const cols = [...new Set(xs.filter(x => x >= a && x <= b))].sort((m, n) => m - n).map(x => { const c = []; p.forEach((q, i) => { const r = p[(i || p.length) - 1]; if ((r[0] > x) !== (q[0] > x)) c.push(r[1] + (q[1] - r[1]) * (x - r[0]) / (q[0] - r[0])); });
      const lo = Math.min(...c), hi = Math.max(...c); return below ? [x, Math.max(lo, y(x)), hi] : [x, lo, Math.min(hi, y(x))]; }).filter(c => c[2] - c[1] > 0.01);
    const ring = cols.map(c => [c[0], c[1]]).concat(cols.reverse().map(c => [c[0], c[2]]));
    return carved[key] = toPath(ring.filter((q, i) => { const r = ring[(i || ring.length) - 1]; return Math.hypot(q[0] - r[0], q[1] - r[1]) > 0.05; }));
  }
  const abovePoint = (S, pt, d, x, y) => pt && d ? carve(d, v => pt.y(v + x) - y, S.w / 2 - x) : d;
  // The frame of arms that have the shield to themselves, apart from the small field in the base
  function soloFrame(S, pt) {
    const fr = frame(S.w, S.h, S.area, S.d, S.crossX); if (!pt) return fr;
    // room: the outline for the charges. Bordures follow the edge of the shield and pass under the small field. In flags all the room lies above the tip, or the charges would end up beside it
    fr.room = abovePoint(S, pt, aboveTails(S, 0, 0, S.w, S.h) || S.d, 0, 0); fr.split = true; const [x, y, w, h] = S.area;
    fr.area = roomIn(fr.room, S.w, S.h, S.cat === 'flag' ? [x, y, w, Math.min(h, pt.top - y)] : S.area, 1, fr.u * 0.04); fr.cx = fr.area[0] + fr.area[2] / 2; fr.cy = fr.area[1] + fr.area[3] / 2; return fr;
  }
  // One or more coats of arms in the shape S. design: the whole design or the inside of an inescutcheon. at: the key prefix before "coat" and "quarter".
  function marshal(S, design, P, at, pen) {
    if (!at) P.spread = H.model.spread(design); const all = fieldsOf(S, design, P, at, pen); if (at) return all;
    return all + H.model.overs(design).map(({ key, i, o }) => { // on the middle line of the whole shield
      const fr = frame(S.w, S.h, S.area, S.d); fr.cx = S.w / 2; fr.pen = pen; fr.key = key; const svg = drawOrd(o, fr, P, `${key}/${i}/`), path = 'ords.' + i;
      return o.free ? handle(P, fr, path, H.noun(H.ordinaries[o.id], 1), o.dx || 0, o.dy || 0, svg) : pickable(P, fr, path, svg); }).join('');
  }
  function fieldsOf(S, design, P, at, pen) {
    const pt = design.point && pointOf(S), fr = soloFrame(S, pt); fr.taper = tapers(S); fr.key = at + 'coat'; fr.pen = pen;
    // In the workshop each field can be selected with a click. d: the field's own edge, x and y: where the field begins in the shape
    const field = (key, d, x, y, svg) => !P.pick ? svg : `<g data-field="${at + key}"${P.part === at + key ? ' class="on"' : ''}>${svg}<g class="sel" fill="none" stroke="none" pointer-events="none">${d ? `<path vector-effect="non-scaling-stroke" d="${d}"/>` : ''}<path vector-effect="non-scaling-stroke" transform="translate(${f(-x)} ${f(-y)})" d="${S.d}"/></g></g>`;
    // The small field in the base lies on top of the others, and their charges stay clear of it
    const above = (d, x, y) => abovePoint(S, pt, d, x, y);
    const point = () => { if (!pt) return '';
      const mid = S.w / 2, all = carve(S.d, pt.y, mid, true), n = flat(all), X = n.map(p => p[0]), Y = n.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y), w = Math.max(...X) - x, h = Math.max(...Y) - y;
      const d = cutout(all, x, y, w, h), ring = S.tails ? cutout(all, x, y, w, S.tails - y) : null, u = Math.min(w * 0.7, h), m = u * 0.09, q = frame(w, h, roomIn(ring || d, w, h, [m, m, w - 2 * m, h - 2 * m], 1, m), d), k = P.clip();
      Object.assign(q, { u, split: true, ring, key: at + 'point', pen, point: { x: mid - x, slope: (pt.y(mid + w / 4) - pt.top) / (w / 4) } });
      // under: the charges stay below an inescutcheon over all, as far as there is room
      const o = !at && H.model.overs(design).map(x => x.o).filter(x => !x.free).sort((a, b) => b.w - a.w)[0]; if (o) q.under = Math.max(0, Math.min(h * 0.5, S.area[1] + S.area[3] / 2 + Math.min(S.w, S.h) * 0.34 * 0.6 * o.w - y));
      if (snug(design.point)) { // the charges are laid out in the whole box and fitted into the outline as a group
        const up = Object.assign({}, q, { area: [0, 0, w, h], cx: w / 2, cy: h / 2 }), r = fitInto(q.under ? { d: cutout(ring || d, 0, q.under, w, h - q.under), y: q.under, k: 0 } : { d: ring || d, y: 0, k: 0 }, w, h, OCTAGON.map(p => [w * (p[0] + 0.5), h * (p[1] + 0.5)]), u * 0.05);
        if (r) { q.up = up; q.area = [r.x, r.y, w * r.s, h * r.s]; q.cx = r.x + w * r.s / 2; q.cy = r.y + h * r.s / 2; q.k = r.s; }
      }
      const c = design.point; return `<clipPath id="${k}"><path transform="translate(${f(-x)} ${f(-y)})" d="${pt.line}V${S.h}H0Z"/></clipPath><g transform="translate(${f(x)} ${f(y)})" clip-path="url(#${k})">${field('point', d, x, y, shifted(P, x, y, 1, () => drawField(c, q, P) + drawCoat(c, q, P)))}</g><path d="${pt.line}" stroke="${INK}" stroke-width="${f(1.2 * pen)}" fill="none"/>`; };
    if (!design.quarter) return field('coat', fr.room || '', 0, 0, drawField(design.coat, fr, P) + drawCoat(design.coat, fr, P)) + point();
    // Impaled: each coat gets half of the shape, and bordures follow the edge of that half
    if (design.join === 'pale') {
      const w = S.w / 2, half = (key, x) => { const q = halfFrame(S, x > 0), k = P.clip(); q.key = at + key; q.pen = pen;
        if (pt) { q.d = above(q.d, x, 0); q.ring = above(q.ring, x, 0); q.area = roomIn(q.ring || q.d, w, S.h, q.area, 1, w * 0.04); q.cx = q.area[0] + q.area[2] / 2; q.cy = q.area[1] + q.area[3] / 2; }
        return `<clipPath id="${k}"><rect width="${f(w)}" height="${S.h}"/></clipPath><g transform="translate(${f(x)} 0)" clip-path="url(#${k})">${field(key, `M0 0H${f(w)}V${S.h}H0Z`, x, 0, shifted(P, x, 0, 1, () => drawField(design[key], q, P) + drawCoat(design[key], q, P)))}</g>`; };
      return half('coat', 0) + half('quarter', w) + `<path d="M${f(w)} 0V${S.h}" stroke="${INK}" stroke-width="${f(1.2 * pen)}" fill="none"/>` + point();
    }
    // Quartering: see slots in model.js for which arms appear in which field. The charges get the room there is inside the outline, so equal fields give equal sizes.
    const w = S.w / 2, w2 = S.w - w, h = (S.area[1] * 2 + S.area[3]) / 2, h2 = S.h - h, m = Math.min(w, h) * 0.09;
    const slot = H.model.slots(design), tops = [], sub = (n, x, y, sw, sh) => {
      const key = slot[n], c = design[key];
      const d = above(cutout(S.d, x, y, sw, sh), x, y), a = roomIn(d, sw, sh, [m, m, sw - 2 * m, sh - 2 * m], 1, m), q = frame(sw, sh, a, d), k = P.clip();
      q.k = Math.min(1, Math.sqrt(a[2] * a[3] / ((sw - 2 * m) * (h - 2 * m)))); // moves scale along when there is less room for the charges
      q.u = Math.min(sw, h); q.split = true; q.ring = above(aboveTails(S, x, y, sw, sh), x, y); q.key = at + key; q.pen = pen; tops[n] = q;
      if (n > 1 && (tapers(S) || pt) && snug(c)) { // the centre is where a group that fills the quarter above would lie
        const up = tops[n - 2], [ax, ay, aw, ah] = up.area, r = fitInto({ d, y: 0, k: 0 }, sw, sh, OCTAGON.map(p => [ax + aw * (p[0] + 0.5), ay + ah * (p[1] + 0.5)]), q.u * 0.035);
        if (r) { q.up = up; q.area = [ax * r.s + r.x, ay * r.s + r.y, aw * r.s, ah * r.s]; q.cx = q.area[0] + q.area[2] / 2; q.cy = q.area[1] + q.area[3] / 2; q.k = (up.k || 1) * r.s; }
      }
      return `<clipPath id="${k}"><rect width="${f(sw)}" height="${f(sh)}"/></clipPath><g transform="translate(${f(x)} ${f(y)})" clip-path="url(#${k})">${field(key, `M0 0H${f(sw)}V${f(sh)}H0Z`, x, y, shifted(P, x, y, 1, () => drawField(c, q, P) + drawCoat(c, q, P)))}</g>`;
    };
    return sub(0, 0, 0, w, h) + sub(1, w, 0, w2, h) + sub(3, 0, h, w, h2) + sub(2, w, h, w2, h2) +
      `<path d="M${f(w)} 0V${S.h}M0 ${f(h)}H${S.w}" stroke="${INK}" stroke-width="${f(1.2 * pen)}" fill="none"/>` + point();
  }

  function decor(design, S) {
    let back = '', pad = [8, 8, 8, 8]; // left, top, right, bottom
    const wood = 'fill="#7a5a3a" stroke="#2c1f14" stroke-width="1"', brass = 'fill="#c8a24a" stroke="#2c1f14" stroke-width="1"';
    if (S.cat === 'flag' && design.pole) {
      if (S.mount === 'side') { back = `<rect x="-9" y="-22" width="8" height="${S.h + 82}" rx="2" ${wood}/><path d="M-5 -46L1 -30L-1 -20H-9L-11 -30Z" ${brass}/>`; pad = [18, 52, 8, 66]; }
      if (S.mount === 'top') { back = `<rect x="${S.w / 2 - 4}" y="-26" width="8" height="${S.h + 70}" ${wood}/><rect x="-14" y="-10" width="${S.w + 28}" height="9" rx="4" ${wood}/><circle cx="-14" cy="-5.5" r="6" ${brass}/><circle cx="${S.w + 14}" cy="-5.5" r="6" ${brass}/><path d="M${S.w / 2} -50L${S.w / 2 + 7} -32L${S.w / 2 + 4} -22H${S.w / 2 - 4}L${S.w / 2 - 7} -32Z" ${brass}/>`; pad = [26, 56, 26, 52]; }
    }
    if (S.fringe) { let d = ''; for (let i = 0; i <= 24; i++) { const a = i / 24, b = 1 - a, x = b * b * b * 240 + 3 * b * b * a * 236 + 3 * b * a * a * 130, y = 3 * b * b * a * 110 + 3 * b * a * a * 190 + a * a * a * 210; d += `M${f(x)} ${f(y)}l${f(5 + 6 * b)} ${f(8 + 8 * a)}`; } back += `<path d="${d}" stroke="#8a6a2a" stroke-width="2.4" fill="none"/>`; pad = [pad[0], pad[1], 22, Math.max(pad[3], 24)]; }
    if (S.frame === 'simple') { // scrollwork around the simple cartouche: the right half, measured from the middle line, and its mirror image
      // A scroll is half circles that shrink and share tangents, so it continues the edge of the frame without a break
      const scroll = (x, y, r, dx, dy, turn) => { let d = `M${x} ${y}`, s = 1; [1, 0.7, 0.45, 0.25].forEach(k => { const q = r * k; d += `a${f(q)} ${f(q)} 0 0 ${turn} ${f(2 * q * dx * s)} ${f(2 * q * dy * s)}`; s = -s; }); return `<path d="${d}"/>`; };
      // The edge between the scrolls. L: joined into an area to fill, slightly under the scrolls, M: only the visible edges
      const edge = j => `M-1 -28H0C18 -28 22 -14 40 -10C54 -7 66 -8 84 -8${j}92 20C108 40 127 70 127 106${j === 'L' ? 'V108H115V132H127V134' : 'M115 106V134M127 134'}C127 170 108 200 92 216${j}84 246C66 246 54 247 40 250C22 254 18 264 0 264H-1`;
      const half = `<path stroke="none" d="${edge('L')}Z"/><path fill="none" d="${edge('M')}"/>` +
        scroll(84, -8, 20, 0, 1, 1) + scroll(127, 106, 12, -1, 0, 1) + scroll(127, 134, 12, -1, 0, 0) + scroll(84, 246, 17, 0, -1, 0);
      const c = S.w / 2;
      back = `<g fill="#c8a24a" stroke="#2c1f14" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(${c} 0)">${half}</g><g transform="translate(${c} 0) scale(-1 1)">${half}</g><circle cx="${c}" cy="-14" r="5"/><circle cx="${c}" cy="252" r="5"/></g>`; pad = [40, 38, 40, 32];
    }
    if (S.frame === 'scrolls') { // open scrolls of gold cord on a darker gold ground, after an embroidered cartouche
      // The right half, measured from the middle line. A curl is half circles that shrink by the width of the cord; out: from the inside and out to x, y
      const curl = (x, y, r, dir, turn, out) => { const xs = [x], rs = []; let s = dir; for (let q = r; q > 2.5; q -= 5) { xs.push(xs[xs.length - 1] + 2 * q * s); rs.push(q); s = -s; }
        if (out) { xs.reverse(); rs.reverse(); } return (out ? `M${f(xs[0])} ${y}` : '') + rs.map((q, i) => `A${q} ${q} 0 0 ${turn} ${f(xs[i + 1])} ${y}`).join(''); };
      const top = 'C45 -6 50 9 62 9C74 9 82 8 82 0', side = 'C120 82 105 94 105 120C105 146 120 158 120 174', low = 'C82 232 74 231 62 231C50 231 41 240 36 252C31 264 18 272 0 272';
      const cord = curl(45, -24, 15, -1, 1, true) + top + curl(82, 0, 15, 1, 1) + curl(120, 66, 15, 1, 0, true) + side + curl(120, 174, 15, 1, 0) + curl(82, 240, 15, 1, 1, true) + low;
      const ground = `M-1 -37H0C10 -37 16 -34 22 -28L45 -24${top}L102 6C102 24 110 40 130 52L120 66${side}L130 188C110 200 102 216 102 234L82 240${low}H-1`;
      const c = S.w / 2, both = (d, look) => `<g ${look}><path transform="translate(${c} 0)" d="${d}"/><path transform="translate(${c} 0) scale(-1 1)" d="${d}"/></g>`;
      const line = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
      // Edge, cord and the twist of the cord lie in three layers, so the halves meet without a seam
      back = both(ground, 'fill="#a8812f" stroke="#2c1f14" stroke-width="1.2" stroke-linejoin="round"') + `<path d="${S.d}" fill="none" stroke="#2c1f14" stroke-width="10.4"/><path d="${S.d}" fill="none" stroke="#c8a24a" stroke-width="8"/>` +
        both(cord, `${line} stroke="#2c1f14" stroke-width="10.4"`) + both(cord, `${line} stroke="#c8a24a" stroke-width="8"`) + both(cord, 'fill="none" stroke="#a37f33" stroke-width="7.4" stroke-dasharray="0.8 3.2"');
      pad = [66, 52, 66, 45];
    }
    return { back, pad };
  }

  // Helm, torse, mantling and crest above a shield. The helm and the crest are charges; the cloth was drawn for the program, like the frames of the cartouches.
  // Everything stands behind the shield, which covers the lower edge of the helm. Returns the drawing and the room it takes: [left, top, right]
  const STEEL = '#c2c7cb';
  function helmet(design, S, P, mark) {
    const c = design.crest, foot = S.frame ? -22 : 12, tall = 84, top = foot - tall, [out, lining] = c.m, line = `stroke="${INK}" stroke-linejoin="round" stroke-width=`;
    // A charge with its foot at y, as large as the room allows
    const stand = (id, t, y, w, h) => { const D = H.charges[id], k = Math.min(w / D.w, h / D.h), g = figure(H.model.charge(id, t), design.coat, P, Math.min(22, 1.1 / k)); return { h: D.h * k, w: D.w * k, svg: `<g transform="translate(${f(-D.w * k / 2)} ${f(y - D.h * k)}) scale(${Math.round(k * 1e4) / 1e4})">${g.svg}</g>` }; };
    const helm = stand('helm', STEEL, foot, 90, tall), half = helm.w / 2 + 5, crest = stand(c.id, c.t, top + 2, 116, 96);
    // Right half of the mantling, measured from the middle of the helm's foot: the cloth and the lining that shows where it folds
    const cloth = 'M0 -86C22 -88 36 -76 50 -64C66 -52 82 -60 96 -72C95 -60 102 -54 118 -56C107 -46 108 -36 126 -30C112 -22 111 -12 124 0C110 2 106 14 116 28C103 27 98 38 104 56C90 46 80 46 70 60H0Z', fold = 'M24 -72C34 -48 54 -36 78 -46C67 -36 69 -26 88 -18C74 -12 74 0 88 12C74 12 68 24 76 40H10Z';
    const side = `<path d="${cloth}" fill="${P.fill(out)}" ${line}"1.3"/><path d="${fold}" fill="${P.fill(lining)}" ${line}"1.1"/>`;
    // The torse: six twists, the first in the metal
    const n = 6, q = 2 * half / n, y = top + 5; let torse = ''; for (let i = 0; i < n; i++) { const x = -half + i * q; torse += `<path d="M${f(x)} ${y + 3}Q${f(x + 1)} ${y - 5} ${f(x + q * 0.7)} ${y - 5}L${f(x + q)} ${y - 3}Q${f(x + q + 1)} ${y + 4} ${f(x + q * 0.4)} ${y + 5}Z" fill="${P.fill(i % 2 ? out : lining)}" ${line}"1.1"/>`; }
    return { svg: `<g${mark ? ' data-crest="1"' : ''} transform="translate(${S.w / 2} 0)"><g transform="translate(0 ${foot})">${side}<g transform="scale(-1 1)">${side}</g></g>${helm.svg}${crest.svg}${torse}</g>`, pad: [130 - S.w / 2, crest.h - top + 8, 130 - S.w / 2] };
  }

  // opts.edit: give the elements handles, opts.part: the key of the arms being edited
  // opts.select: fixed things also get an address (data-sel), so they can be selected with a click
  // opts.pick: the fields can be selected with a click, and the selected one (opts.part) is marked. Only used on screen, never for export
  // opts.width: width in pixels (otherwise flexible), opts.title: accessible title, opts.desc: description (used for credits)
  function svg(design, opts) {
    opts = opts || {};
    const S = H.shapes[design.shape], P = painter(design, Math.min(S.w, S.h)); P.edit = !!opts.edit; P.select = !!opts.select; P.grid = !!opts.grid; P.part = opts.part; P.pick = !!opts.pick; const inner = body(design, P), D = decor(design, S), K = H.model.crestOf(design) && helmet(design, S, P, P.edit);
    if (K) { D.back = K.svg + D.back; D.pad = D.pad.map((v, i) => Math.max(v, K.pad[i] || 0)); }
    const vb = [-D.pad[0], -D.pad[1], S.w + D.pad[0] + D.pad[2], S.h + D.pad[1] + D.pad[3]], clip = P.id + '-c';
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const size = opts.width ? ` width="${opts.width}" height="${Math.round(opts.width * vb[3] / vb[2])}"` : '', pos = opts.x !== undefined ? ` x="${opts.x}" y="${opts.y}"${opts.height ? ` height="${opts.height}"` : ''}` : '';
    const shade = design.shade && !S.bare ? `<linearGradient id="${P.id}-s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(' ')}"${size}${pos} ${opts.edit ? 'role="group"' : opts.title ? 'role="img"' : 'aria-hidden="true"'}>${opts.title ? `<title>${esc(opts.title)}</title>` : ''}${opts.desc ? `<desc>${esc(opts.desc)}</desc>` : ''}` +
      `<defs>${P.defs()}${shade}<clipPath id="${clip}"><path d="${S.d}"/></clipPath></defs>` + (S.bare ? '' : D.back) +
      (S.bare ? `<g>${inner}</g>` : `<g clip-path="url(#${clip})">${inner}${shade ? `<rect width="${S.w}" height="${S.h}" fill="url(#${P.id}-s)"/>` : ''}</g><path d="${S.d}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`) + '</svg>';
  }

  // Small charge for menus
  function chargeIcon(id, t, palette) {
    const d = H.model.design({ shape: 'badge', palette: palette || 'klar' }), P = painter(d, 200), ch = H.model.charge(id, t || 'or'), D = H.charges[id], g = figure(ch, d.coat, P, 14), m = Math.max(D.w, D.h) + 40;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f((D.w - m) / 2)} ${f((D.h - m) / 2)} ${m} ${m}" aria-hidden="true">${P.defs() ? `<defs>${P.defs()}</defs>` : ''}${g.svg}</svg>`;
  }
  function swatch(t, palette) {
    const P = painter({ palette }, 200), fl = P.fill(t);
    return `<svg viewBox="0 0 40 40" aria-hidden="true"><defs>${P.defs()}</defs><rect width="40" height="40" fill="${fl}"/></svg>`;
  }
  /* ---------- The actual position of the charges ---------- */
  // 0,0 is the centre of the field, and 200 is the full width or height of the field. The design only stores the offset from the default position.
  // Returns the position of each copy of charge i. Empty when the charge is strewn over the field.
  // measure: the default positions of all charges in the design. Nothing is drawn, because this runs for every suggestion on every edit.
  function measure(design) { const S = design.on || H.shapes[design.shape], P = painter(design, Math.min(S.w, S.h)); P.homes = {}; body(design, P); return P.homes; }
  // The design laid out in the shape S (which need not be in H.shapes) as a list from bottom to top instead of a drawing. For export to other programs' own formats, see ck3.js.
  // field: field, ord: ord and its centre cx, cy, thickness t and offset dx, dy, charge: one copy with centre x, y, size w, h and rotation.
  // Everything is measured in the frame fr, which lies at at.x, at.y in S, scaled by at.k
  function plan(design, S) { const P = painter(design, Math.min(S.w, S.h)); P.log = []; P.at = { x: 0, y: 0, k: 1 }; marshal(S, design, P, '', 1); return P.log; }
  function spots(design, key, i, homes) {
    const x = H.model.at(design, key).charges[i];
    const all = (homes || measure(design))[`${key}.${i}`] || [], r = all.map((h, k) => { const p = x.pos[k] || [0, 0]; return [h[0] + p[0] + x.dx, h[1] + p[1] + x.dy, h[2], h[3]]; });
    r.k = all.k || 1; return r; // k: the unit. In a lower quarter it depends on how much the charges had to be scaled down
  }
  // For each charge: the number of the charge it lies entirely on, otherwise -1. Colours do not matter, so the answer can be reused.
  const known = new Map();
  const hosts = (design, key) => related(design, key).map(x => x.host);
  // What a charge is to the one it belongs to: 'crown' (crown on an animal's head), 'hold' (weapon, ring or crown in an animal's paws or beak) or null (simply lies on it)
  const roles = (design, key) => related(design, key).map(x => x.role);
  const beast = c => c.id !== 'custom' && ['dyr', 'fabel'].includes(H.charges[c.id].cat);
  function roleOf(c, h, A, B) { // A and B: the positions of the copies as [x, y, width, height]
    if (!beast(h) || c.id === 'custom' || h.n > 1 && c.n !== h.n) return null;
    const all = t => A.length > 0 && A.every(a => B.some(b => t(a, b)));
    const crown = /^crown/.test(c.id); if (crown && all((a, b) => Math.abs(a[0] - b[0]) <= b[2] / 2 && a[1] + a[3] / 2 < b[1] && a[1] + a[3] / 2 > b[1] - b[3] / 2)) return 'crown';
    return (crown || ['ring', 'annulet'].includes(c.id) || H.charges[c.id].cat === 'vaaben') && all((a, b) => { const x = Math.abs(a[0] - b[0]); return x > b[2] * 0.15 && x < (a[2] + b[2]) * 0.45 && Math.abs(a[1] - b[1]) < (a[3] + b[3]) * 0.3; }) ? 'hold' : null;
  }
  function related(design, key) {
    const hold = H.model.holder(design, key), coat = H.model.at(design, key), cs = coat.charges;
    if (cs.length < 2 || !cs.some(c => c.place === 'over' || c.z !== null || c.dx || c.dy || c.pos.length)) return cs.map(() => ({ host: -1, role: null }));
    const id = JSON.stringify([design.shape, !!hold.quarter, hold.join, !!hold.point, key, !!coat.tight, coat.ords.map(o => [o.id, o.n, o.w, o.free, !!o.over, H.model.cot(o) && [o.cot.style, o.line]]), cs.map(c => [c.id, c.n, c.place, c.arr, c.scale, c.dx, c.dy, c.pos, c.z])]);
    if (!known.has(id)) {
      const homes = measure(design), at = cs.map((c, i) => spots(design, key, i, homes)), order = layers(coat), r = cs.map(() => ({ host: -1, role: null }));
      order.forEach((i, k) => { if (H.model.bordureOf(cs[i], coat)) return; for (let m = k - 1; m >= 0 && r[i].host < 0; m--) { const j = order[m], role = roleOf(cs[i], cs[j], at[i], at[j]); if (role) { r[i] = { host: j, role }; continue; }
        if (at[i].length && at[i].every(a => at[j].some(b => [0, 1].every(q => Math.abs(a[q] - b[q]) + a[q + 2] / 2 <= b[q + 2] / 2 * 1.05)))) r[i] = { host: j, role: null }; } });
      if (known.size > 3000) known.clear(); known.set(id, r); // one round of suggestions asks about every charge, so there must be room for several rounds
    }
    return known.get(id);
  }
  // copy = null: all copies together, measured at their common centre
  // homes: from measure(), when several things are looked up or moved in a row. Moving does not change them; a new size, number or arrangement does
  function position(design, key, i, copy, homes) {
    const at = spots(design, key, i, homes), x = H.model.at(design, key).charges[i];
    if (!at.length) return [x.dx, x.dy];
    return copy !== null && at[copy] ? at[copy] : [0, 1].map(a => at.reduce((s, p) => s + p[a], 0) / at.length);
  }
  function moveTo(design, key, i, copy, axis, v, homes) {
    const x = H.model.at(design, key).charges[i], add = v - position(design, key, i, copy, homes)[axis], lim = q => Math.max(-300, Math.min(300, Math.round(q * 10) / 10));
    if (copy === null) { const k = axis ? 'dy' : 'dx'; x[k] = lim(x[k] + add); return; }
    while (x.pos.length <= copy) x.pos.push(null);
    const p = x.pos[copy] || [0, 0]; p[axis] = lim(p[axis] + add); x.pos[copy] = p;
  }
  // Moves several elements by the same amount. els: addresses in one coat of arms, e.g. "coat.charges.0.2" or "coat.ords.1".
  // When every copy of a charge is included, the charge itself is moved, so copies added later follow along.
  // If one element reaches its limit, all of them stop there, so the distances between them are kept.
  function shift(design, els, dx, dy) {
    els = [...new Set(els)]; const key = els[0].split('.')[0], coat = H.model.at(design, key), homes = measure(design), one = v => Math.round(v * 10) / 10, xs = [];
    els.forEach(el => {
      const [, kind, i, n] = el.split('.'), o = kind === 'field' ? coat.field : coat[kind][+i], own = max => xs.push({ v: [o.dx || 0, o.dy || 0], max, put: p => { [o.dx, o.dy] = p; } });
      if (kind !== 'charges') return own(kind === 'field' ? 100 : 200);
      const mine = els.filter(q => q.startsWith(`${key}.charges.${i}.`)), all = spots(design, key, +i, homes).length;
      if (all > 1 && mine.length === all) { if (el === mine[0]) own(300); return; }
      while (o.pos.length <= +n) o.pos.push(null);
      xs.push({ v: o.pos[+n] || [0, 0], max: 300, put: p => { o.pos[+n] = p; } });
    });
    const by = [dx, dy].map((d, a) => xs.reduce((s, x) => Math.max(-x.max - x.v[a], Math.min(x.max - x.v[a], s)), one(d)));
    xs.forEach(x => x.put(x.v.map((v, a) => one(v + by[a]))));
  }
  // The room each charge gets depends on how many there are, and scale, dx, dy and pos are relative to it. restore() puts charges back
  // where they were, at the same size, after charges have been added or removed. was: charge -> its old spots
  const touched = c => c.dx || c.dy || c.scale !== 1 || c.pos.some(Boolean);
  const placesOf = (design, key) => { const homes = measure(design); return new Map(H.model.at(design, key).charges.map((c, j) => [c, spots(design, key, j, homes)])); };
  function restore(design, key, was) { for (let i = 0; i < 4 && restoreOnce(design, key, was); i++); } // in a lower quarter a new size can change the fit, so it is repeated until nothing changes
  function restoreOnce(design, key, was) {
    const now = placesOf(design, key), before = JSON.stringify(H.model.at(design, key).charges), far = (a, b) => Math.abs(a - b) > 0.1;
    H.model.at(design, key).charges.forEach((c, j) => { const old = was.get(c), b = now.get(c); if (!old || !old.length || old.length !== b.length) return; const a = old.map(p => p.map(v => v * old.k / b.k));
      if (far(a[0][2], b[0][2])) c.scale = Math.max(0.1, Math.min(5, Math.round(c.scale * a[0][2] / b[0][2] * 1e4) / 1e4));
      [0, 1].forEach(q => { const mean = a.reduce((s, p) => s + p[q], 0) / a.length; if (far(mean, position(design, key, j, null)[q])) moveTo(design, key, j, null, q, mean); });
      if (a.length > 1) a.forEach((p, m) => [0, 1].forEach(q => { if (far(p[q], position(design, key, j, m)[q])) moveTo(design, key, j, m, q, p[q]); })); });
    return JSON.stringify(H.model.at(design, key).charges) !== before;
  }
  // Returns the design in another shape, with the layout of charges placed by hand, see refit().
  // on: a shape that is not in H.shapes, for export. The result is then only for measuring and for plan(), not for saving
  function reshape(design, shape, on) {
    const d = H.model.clone(design); d.shape = shape; if (on) d.on = on; const old = measure(design), now = measure(d);
    H.model.fields(d).forEach(key => refit(design, key, d, key, old, now)); return d;
  }
  // The arms at key in d have got the charges of the arms at the key from in design, but in another field or with other ordinaries. Moves are relative to the default positions,
  // which then differ, so charges placed by hand would end up somewhere else. In arms with such charges the whole group keeps its layout instead: it is scaled as one drawing
  // to the room in the new field, and further down if the outline would cut something off. old and now: from measure()
  function refit(design, from, d, key, old, now) {
    old = old || measure(design); now = now || measure(d);
    const first = H.model.at(design, from), coat = H.model.at(d, key), was = new Map(), pts = []; if (!first.charges.some(c => c.dx || c.dy || c.pos.some(Boolean))) return;
    // Charges on an ordinary or along the edge follow it
    const loose = (c, x) => inGroup(c, x) && !(c.place === 'ord' && H.model.centralOrd(x)) && !(c.n > 1 && EDGE.includes(c.arr));
    const group = coat.charges.map((c, i) => ({ c, i, a: old[`${from}.${i}`], b: now[`${key}.${i}`] })).filter(({ c, a, b }) => a && b && a.length && a.length === b.length && loose(c, first) && loose(c, coat)); if (!group.length) return;
    const A = group[0].a, B = group[0].b, unit = h => [h.fr.w * h.k / 200, h.fr.h * h.k / 200], [ua, ub] = [A, B].map(unit), [ma, mb] = [A, B].map(h => middle(h.fr)), inField = (h, x) => { const E = hem(x, h.fr), P = polygon(E.d, h.fr.w, h.fr.h); return (x, y, gap) => clearOf(P, x, y - E.y, E.k + gap); }, ia = inField(A, first), ib = inField(B, coat);
    // Everything is measured from the middle of the room for charges
    const list = group.map(({ c, i }) => ({ c, at: spots(design, from, i, old).map(p => [A.mid[0] + p[0] * ua[0] - ma[0], A.mid[1] + p[1] * ua[1] - ma[1], p[2] * ua[0], p[3] * ua[1]]) }));
    list.forEach(({ c, at }) => { const w = c.id === 'custom' ? 100 : H.charges[c.id].w, t = c.rot * Math.PI / 180; at.forEach(p => outlineOf(c.id).forEach(q => { const k = p[2] / w, X = q[0] * k * (c.flip ? -1 : 1), Y = q[1] * k, x = p[0] + X * Math.cos(t) - Y * Math.sin(t), y = p[1] + X * Math.sin(t) + Y * Math.cos(t); if (ia(ma[0] + x, ma[1] + y, 0)) pts.push([x, y]); })); }); // what was already cut off may still be
    // A charge that grows in from the edge, such as a mount, must still do so, so the group is moved until the side it grows from is outside again, but never far
    const grows = list.filter(x => !x.c.rot).flatMap(({ at }) => at.flatMap(p => [[0, 1], [-1, 0], [1, 0], [0, -1]].map(([x, y]) => ({ x, y, ends: [0, -0.4, 0.4].map(e => [p[0] + p[2] * (x / 2 + y * e), p[1] + p[3] * (y / 2 + x * e)]).filter((q, i, all) => !ia(ma[0] + q[0], ma[1] + q[1], 0) && !ia(ma[0] + all[0][0], ma[1] + all[0][1], 0)) })))).find(g => g.ends.length);
    const full = Math.min(B.fr.area[2] / A.fr.area[2], B.fr.area[3] / A.fr.area[3]); let s = full, dx, dy;
    const fits = () => { let t = 0; if (grows) while (t < B.fr.u * 0.15 && grows.ends.some(q => ib(mb[0] + q[0] * s + grows.x * t, mb[1] + q[1] * s + grows.y * t, 0))) t += B.fr.u * 0.01; dx = mb[0] + (grows ? grows.x * t : 0); dy = mb[1] + (grows ? grows.y * t : 0); return pts.every(p => ib(dx + p[0] * s, dy + p[1] * s, B.fr.u * 0.015)); };
    while (!fits() && s > full * 0.4) s -= full * 0.02;
    list.forEach(({ c, at }) => was.set(c, Object.assign(at.map(p => [(dx + p[0] * s - B.mid[0]) / ub[0], (dy + p[1] * s - B.mid[1]) / ub[1], p[2] * s / ub[0], p[3] * s / ub[1]]), { k: B.k })));
    restore(d, key, was);
  }
  // Removes the charges with the given numbers. Those placed or resized by hand stay as they are; the others are arranged again to fill the room.
  function remove(design, key, nos) {
    const coat = H.model.at(design, key), was = placesOf(design, key); coat.charges = coat.charges.filter((_, j) => !nos.includes(j));
    was.forEach((_, c) => { if (!touched(c)) was.delete(c); }); restore(design, key, was);
  }
  // Gives charge i a new arrangement. Its own moves belonged to the old one and are dropped, and so is its size if it had been moved.
  // The other charges stay where they are if they were placed by hand.
  const FEW = { chevron: 3, cross: 5, saltire: 5, circle: 6, orle: 8, orleout: 8 }; // one charge cannot form a figure or follow the edge
  function arrange(design, key, i, arr) {
    const c = H.model.at(design, key).charges[i], was = placesOf(design, key); was.forEach((_, x) => { if (x === c || !touched(x)) was.delete(x); });
    if (c.dx || c.dy || c.pos.some(Boolean)) c.scale = 1;
    Object.assign(c, { arr, dx: 0, dy: 0, pos: [] }); if (c.n === 1 && c.place !== 'mark' && FEW[arr]) c.n = FEW[arr];
    restore(design, key, was);
  }
  // Adds a copy of charge i on the top layer and returns its number. Untouched charges are arranged automatically, as when any charge is added.
  // If something has been moved or resized by hand, everything keeps its place and size instead. The copy never lies exactly on top of the original.
  function duplicate(design, key, i) {
    const coat = H.model.at(design, key), cs = coat.charges, was = cs.some(touched) && placesOf(design, key);
    const k = cs.push(Object.assign(H.model.clone(cs[i]), { z: null })) - 1, x = cs[k]; if (layers(coat)[k] !== k) moveLayer(coat, k, k);
    if (was) { was.set(x, was.get(cs[i])); restore(design, key, was); }
    const a = spots(design, key, i), b = spots(design, key, k);
    if (b.every((p, m) => [0, 1].every(q => Math.abs(p[q] - a[m][q]) < 1))) ['dx', 'dy'].forEach((q, n) => { x[q] += (b.length ? b[0][n] : x[q]) > 70 ? -12 : 12; });
    return k;
  }
  // The outline of one entry from plan(), measured in its own field: a list of { t: the tincture, r: polygons as lists of points }, drawn in that order. The lilies of the tressure are { t, lily: [x, y, degrees, height] }. A point is inside if it lies in an odd number of the polygons
  function outline(e) {
    const P = { fill: t => t }, { fr } = e, out = [], num = s => (s || '').match(/-?[\d.]+/g).map(Number);
    if (e.kind === 'ord' && RIMS.includes(e.ord.id)) { // a chain counts as a plain line of the same width
      const o = e.ord, w = o.w || 1, rim = fr.ring || fr.d, room = fr.d === H.shapes.gonfanon.d ? 28 : 0, edge = k => flat(inward(rim, fr.u * k, room)), far = fr.w + fr.h;
      const compony = () => componyPath(rim, fr.u * 0.1 * w, fr.u * 0.14).split('M').slice(1).map(s => ({ t: o.t2, r: [s.replace('Z', '').split('L').map(p => p.split(' ').map(Number))] }));
      if (o.id === 'bordure') return [{ t: o.t, r: [[[-far, -far], [far, -far], [far, far], [-far, far]], edge(0.1 * w)] }].concat(o.t2 ? compony() : []);
      const lilies = o.id === 'tressureflory' ? along(inward(rim, fr.u * 0.09, room), 16).map((a, i) => ({ t: o.t, lily: [a[0], a[1], a[2] + (i % 2 ? 180 : 0), fr.u * 0.16] })) : [];
      return lilies.concat((lilies.length ? [[0.07, 0.022], [0.11, 0.022]] : rings(o.id, w)).map(([k, b]) => ({ t: o.t, r: [edge(k - b / 2), edge(k + b / 2)] })));
    }
    const F = e.field, free = F && F.free, dx = F ? free ? (F.dx || 0) / 200 * fr.w : 0 : e.dx, dy = F ? free ? (F.dy || 0) / 200 * fr.h : 0 : e.dy;
    let turn = 0, move = [0, 0]; // of the group around the outline
    [...(F ? division(F, fr, P) : drawOrd(e.ord, fr, P, '')).matchAll(/<(\/?g|path)\b[^>]*>/g)].forEach(([s, tag]) => {
      const at = k => (s.match(new RegExp(' ' + k + '="([^"]*)"')) || [])[1], by = at('transform') || '', part = k => num((by.match(new RegExp(k + '\\(([^)]*)')) || [])[1] || '0 0');
      if (tag === '/g') { turn = 0; move = [0, 0]; return; }
      const a = part('rotate')[0] * Math.PI / 180, m = part('translate'); if (tag === 'g') { turn = a; move = m; return; } if (at('fill') === 'none') return; // the line around an ordinary in two tinctures
      const r = [], A = turn + a, M = by ? m : move; let x = 0, y = 0;
      at('d').replace(/([MLHVlhvZ])([^A-Za-z]*)/g, (all, c, n) => {
        if (c === 'Z') return; if (c === 'M') r.push([]); const v = num(n), rel = c > 'Z', C = c.toUpperCase();
        for (let i = 0; i < v.length; i += C === 'H' || C === 'V' ? 1 : 2) { if (C !== 'V') x = v[i] + (rel ? x : 0); if (C !== 'H') y = v[C === 'V' ? i : i + 1] + (rel ? y : 0); r[r.length - 1].push([x, y]); }
      });
      out.push({ t: at('fill'), r: r.map(q => q.map(([x, y]) => [x * Math.cos(A) - y * Math.sin(A) + M[0] + dx, x * Math.sin(A) + y * Math.cos(A) + M[1] + dy])) });
    });
    return out;
  }

  return { svg, outline, chainOf, RIMS, flat, chargeIcon, swatch, accentOf, partOf, follows, measure, plan, cotSize, spots, position, moveTo, shift, touched, reshape, refit, arrange, duplicate, remove, layers, moveLayer, hosts, roles, snap, movable, homeX, halfFrame };
})();
