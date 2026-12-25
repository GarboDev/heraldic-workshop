// Turns selected areas of the drawings into colourable parts (eyes, tongue, beak etc.). Used by parts.html.
// The lines of the drawing bound the areas. Each area is traced and laid as a shape on top of the drawing.
window.Parts = (function () {
  const Z = 2; // pixels per unit
  async function raster(id) {
    const D = H.charges[id], w = D.w * Z, h = D.h * Z, plain = H.chargeArt[id].s;
    const draw = async A => {
      const art = plain.replace(/\{F\}/g, '#0f0').replace(/\{A\}/g, A).replace(/\{L\}/g, '#000').replace(/\{W(\d+)\}/g, '$1');
      const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${D.w} ${D.h}"><rect width="${D.w}" height="${D.h}" fill="#000"/><g stroke-linejoin="round" stroke-linecap="round">${art}</g></svg>`); await im.decode();
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, w, h).data;
    };
    const px = await draw('#0f0'), pa = plain.includes('{A}') ? await draw('#f00') : null, m = new Uint8Array(w * h);
    for (let i = 0; i < m.length; i++) m[i] = px[i * 4 + 1] > 120 ? (pa && pa[i * 4] > 120 ? 2 : 1) : 0;
    return { w, h, m };
  }
  function comps({ w, h, m }) {
    const lab = new Int32Array(w * h), list = [null], st = [];
    for (let i = 0; i < m.length; i++) if (m[i] && !lab[i]) {
      const k = list.length, c = { n: 0, x0: w, y0: h, x1: 0, y1: 0 }; list.push(c); lab[i] = k; st.push(i);
      const go = q => { if (m[q] && !lab[q]) { lab[q] = k; st.push(q); } };
      while (st.length) { const p = st.pop(), x = p % w, y = (p - x) / w; c.n++; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
        if (x) go(p - 1); if (x < w - 1) go(p + 1); if (y) go(p - w); if (y < h - 1) go(p + w); }
    }
    return { lab, list };
  }
  const inside = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
  // Selection: "x,y" = the area at the point; "#x0,y0,x1,y1" = all areas entirely within the box;
  // "(x,y x,y ...)" = clip with a polygon; "A#x0,y0,x1,y1" = the detail colour within the box
  function pick(R, C, spec, small, taken, say) {
    const { w, h, m } = R, out = new Uint8Array(w * h), cap = small ? w * h * 0.012 : Infinity, use = new Set(), nums = t => t.match(/[\d.]+/g).map(v => v * Z);
    const area = (a, ok) => { for (let y = Math.max(0, a[1] | 0); y < Math.min(h, a[3]); y++) for (let x = Math.max(0, a[0] | 0); x < Math.min(w, a[2]); x++) { const i = y * w + x; if (m[i] && !taken[i] && ok(x, y, i)) out[i] = 1; } };
    for (const t of spec.match(/A#[\d.,]+|#[\d.,]+|\([^)]*\)|[\d.]+,[\d.]+/g)) {
      const v = nums(t);
      if (t[0] === 'A') area(v, (x, y, i) => m[i] === 2);
      else if (t[0] === '#') { let n = 0; C.list.forEach((c, k) => { if (c && c.n <= cap && c.x0 >= v[0] && c.y0 >= v[1] && c.x1 <= v[2] && c.y1 <= v[3]) { use.add(k); n++; } }); if (!n) say(t + ' empty'); }
      else if (t[0] === '(') { const P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i], v[i + 1]]); const X = P.map(p => p[0]), Y = P.map(p => p[1]); area([Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], (x, y) => inside(P, x + 0.5, y + 0.5)); }
      else { let best = 0, bd = 1e9; const r = 22 * Z;
        for (let y = Math.max(0, v[1] - r | 0); y < Math.min(h, v[1] + r); y++) for (let x = Math.max(0, v[0] - r | 0); x < Math.min(w, v[0] + r); x++) { const k = C.lab[y * w + x]; if (!k || C.list[k].n > cap || C.list[k].n < 12) continue; const d = (x - v[0]) ** 2 + (y - v[1]) ** 2; if (d < bd && d < r * r) { bd = d; best = k; } }
        if (best) use.add(best); else say(t + ' hit nothing'); }
    }
    for (let i = 0; i < out.length; i++) { if (use.has(C.lab[i]) && !taken[i]) out[i] = 1; if (out[i]) taken[i] = 1; }
    return out;
  }
  // Expands half a unit in under the line, so the base colour does not show through at the edge
  function grow(b, w, h) { const o = b.slice(); for (let i = 0; i < b.length; i++) if (b[i]) { const x = i % w; if (x) o[i - 1] = 1; if (x < w - 1) o[i + 1] = 1; if (i >= w) o[i - w] = 1; if (i < b.length - w) o[i + w] = 1; } return o; }
  // Removes points that are almost on a straight line
  function dp(P) {
    if (P.length < 3) return P;
    const a = P[0], b = P[P.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let k = 0, m = 0;
    for (let i = 1; i < P.length - 1; i++) { const d = L < 1e-6 ? Math.hypot(P[i][0] - a[0], P[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - P[i][1]) - (a[0] - P[i][0]) * (b[1] - a[1])) / L; if (d > m) { m = d; k = i; } }
    return m > 0.55 ? dp(P.slice(0, k + 1)).slice(0, -1).concat(dp(P.slice(k))) : [a, b];
  }
  function trace(b, w, h) {
    const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && b[y * w + x], next = new Map(), W = w + 1, add = (a, c) => { const q = next.get(a); if (q) q.push(c); else next.set(a, [c]); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (b[y * w + x]) { const p = y * W + x; if (!at(x, y - 1)) add(p, p + 1); if (!at(x + 1, y)) add(p + 1, p + 1 + W); if (!at(x, y + 1)) add(p + 1 + W, p + W); if (!at(x - 1, y)) add(p + W, p); }
    let d = '';
    for (const s of [...next.keys()]) while (next.get(s).length) {
      const L = []; let p = s; do { L.push(p); p = next.get(p).pop(); } while (p !== s);
      const mid = L.map((q, i) => { const r = L[(i + 1) % L.length]; return [(q % W + r % W) / 2 / Z, (Math.floor(q / W) + Math.floor(r / W)) / 2 / Z]; });
      const from = q => Math.hypot(q[0] - mid[0][0], q[1] - mid[0][1]); let far = 0; mid.forEach((q, i) => { if (from(q) > from(mid[far])) far = i; });
      const P = dp(mid.slice(0, far + 1)).slice(0, -1).concat(dp(mid.slice(far).concat([mid[0]])).slice(0, -1)).map(q => q.map(Math.round)).filter((q, i, a) => !i || q[0] !== a[i - 1][0] || q[1] !== a[i - 1][1]);
      if (P.length < 3) continue; let a = 0; P.forEach((q, i) => { const r = P[(i + 1) % P.length]; a += q[0] * r[1] - r[0] * q[1]; }); if (Math.abs(a) < 24) continue;
      d += `M${P[0][0]} ${P[0][1]}l` + P.slice(1).map((q, i) => `${q[0] - P[i][0]} ${q[1] - P[i][1]}`).join(' ').replace(/ -/g, '-') + 'z';
    }
    return d;
  }
  async function build(id, spec) {
    const R = await raster(id), C = comps(R), taken = new Uint8Array(R.m.length), parts = {}, err = [], own = []; let left = 0, all = 0;
    for (const p in spec) { const b = pick(R, C, spec[p], /^(eye|claws|teeth)$/.test(p), taken, e => err.push(`${id}.${p}: ${e}`)), d = trace(grow(b, R.w, R.h), R.w, R.h); let n = 0, a = 0; b.forEach((v, i) => { if (v) { n++; if (R.m[i] === 2) a++; } }); if (a * 2 > n) own.push(p); if (d) parts[p] = d; else err.push(`${id}.${p}: no shape`); }
    for (let i = 0; i < taken.length; i++) if (R.m[i] === 2) { all++; if (!taken[i]) left++; }
    return { parts, err, own, rest: all ? left / all : null }; // rest: how much of the drawing's own detail colour the parts do not cover
  }
  return { build };
})();
