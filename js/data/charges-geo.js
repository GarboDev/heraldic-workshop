// Geometric shapes, drawn for the program from measurements and angles. They have no outside author and need no credit.
// Added to H.chargeArt in the same format as the downloaded drawings: 1000 units along the longest side, whole numbers and {F}/{L}/{W} as placeholders.
window.H = window.H || {};
H.chargeArt = H.chargeArt || {};

H.ownArt = (function () {
  const ids = [], R = Math.round, E = 4; // E: room for the line
  const poly = P => { const q = P.map(p => p.map(R)); return `M${q[0][0]} ${q[0][1]}l` + q.slice(1).map((p, i) => `${p[0] - q[i][0]} ${p[1] - q[i][1]}`).join(' ') + 'z'; };
  // Ellipse of four arcs; a hole is drawn in the opposite direction
  const oval = (cx, cy, a, b, hole) => { const k = 0.5523, s = hole ? -1 : 1, c = v => v.map(R).join(' '); a = R(a); b = R(b);
    return `M${R(cx) + a} ${R(cy)}c${c([0, s * b * k, a * k - a, s * b, -a, s * b])} ${c([-a * k, 0, -a, s * (b * k - b), -a, -s * b])} ${c([0, -s * b * k, a - a * k, -s * b, a, -s * b])} ${c([a * k, 0, a, s * (b - b * k), a, s * b])}z`; };
  // Corners of a regular polygon or, with r2, a star. The first point is at the top.
  const ngon = (n, r, r2, turn) => Array.from({ length: r2 ? 2 * n : n }, (_, i) => { const m = r2 ? 2 * n : n, q = i % 2 && r2 ? r2 : r, a = 2 * Math.PI * i / m + (turn || 0); return [q * Math.sin(a), -q * Math.cos(a)]; });
  // Scales and moves lists of points so the first fills 1000 units
  const fit = (...L) => { const X = L[0].map(p => p[0]), Y = L[0].map(p => p[1]), x = Math.min(...X), y = Math.min(...Y), w = Math.max(...X) - x, h = Math.max(...Y) - y, k = (1000 - 2 * E) / Math.max(w, h);
    return { w: R(w * k) + 2 * E, h: R(h * k) + 2 * E, L: L.map(P => P.map(p => [(p[0] - x) * k + E, (p[1] - y) * k + E])) }; };
  const put = (id, w, h, d) => { ids.push(id); H.chargeArt[id] = { w, h, s: `<g fill="{F}" stroke="{L}" stroke-width="{W7}"><path d="${d}"/></g>` }; };
  const shape = (id, P, hole) => { const f = fit(...(hole ? [P, hole.slice().reverse()] : [P])); put(id, f.w, f.h, f.L.map(poly).join('')); };
  const scale = (P, k) => P.map(p => [p[0] * k, p[1] * k]);

  const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]], tri = ngon(3, 1), hex = ngon(6, 1), loz = [[0, -3], [2, 0], [0, 3], [-2, 0]];
  shape('delf', sq); shape('delfvoid', sq, scale(sq, 0.6));
  put('billetfess', 1000, 600, poly([[4, 4], [996, 4], [996, 596], [4, 596]]));
  shape('triangle', tri); shape('triangleinv', ngon(3, 1, 0, Math.PI)); shape('trianglevoid', tri, scale(tri, 0.5));
  shape('fusil', [[0, -5], [2, 0], [0, 5], [-2, 0]]);
  const f = fit(loz); put('rustre', f.w, f.h, poly(f.L[0]) + oval(f.w / 2, 500, 150, 150, true));
  put('ringroundel', 1000, 1000, oval(500, 500, 496, 496) + oval(500, 500, 350, 350, true) + oval(500, 500, 210, 210));
  put('halfround', 1000, 504, 'M4 500c0-274 222-496 496-496 274 0 496 222 496 496z');
  put('oval', 700, 1000, oval(350, 500, 346, 496));
  put('goutte', 560, 1000, 'M280 4c20 250 276 440 276 716 0 152-124 276-276 276-152 0-276-124-276-276 0-276 256-466 276-716z');
  shape('pentagon', ngon(5, 1)); shape('hexagon', hex); shape('hexagonvoid', hex, scale(hex, 0.62)); shape('octagon', ngon(8, 1, 0, Math.PI / 8));
  shape('mullet4', ngon(4, 1, 0.36)); shape('mullet8', ngon(8, 1, 0.55)); shape('mullet16', ngon(16, 1, 0.52));

  // Open stars made of straight bands. d: distance from the centre to the outer edge of the bands, t: width of the bands. The holes are the centre and a triangle in each point.
  const open = (id, n, d, t) => { const e = d - t, a = e / d, w = (a - d) * Math.tan(Math.asin(d)), turn = ([x, y], v) => [x * Math.cos(v) - y * Math.sin(v), x * Math.sin(v) + y * Math.cos(v)];
    const tips = Array.from({ length: n }, (_, i) => [[0, -a], [-w, -d], [w, -d]].map(p => turn(p, 2 * Math.PI * i / n)));
    const g = fit(ngon(n, 1, d / Math.cos(Math.PI / n)), ngon(n, e / Math.cos(Math.PI / n), 0, Math.PI / n).reverse(), ...tips); put(id, g.w, g.h, g.L.map(poly).join('')); };
  open('pentagram', 5, Math.cos(Math.PI * 2 / 5), 0.13); open('hexagram', 6, 0.5, 0.13);
  put('shieldplain', 834, 1000, 'M4 4l826 0 0 290c0 330-166 556-413 702-247-146-413-372-413-702z');
  // The small shields of Portugal with five and with ten roundels, and St Olaf's axe. {A} is the detail colour.
  const own = (id, w, h, ...L) => { ids.push(id); H.chargeArt[id] = { w, h, s: L.map(([c, d]) => `<g fill="{${c}}" stroke="{L}" stroke-width="{W7}"><path d="${d}"/></g>`).join('') }; };
  own('quina', 834, 1000, ['F', 'M4 4l826 0 0 290c0 330-166 556-413 702-247-146-413-372-413-702z'], ['A', [[225, 215], [609, 215], [417, 410], [265, 605], [569, 605]].map(p => oval(p[0], p[1], 88, 88)).join('')]);
  own('quina10', 834, 1000, ['F', 'M4 4l826 0 0 290c0 330-166 556-413 702-247-146-413-372-413-702z'], ['A', [[205, 160], [417, 160], [629, 160], [205, 360], [417, 360], [629, 360], [205, 560], [417, 560], [629, 560], [417, 760]].map(p => oval(p[0], p[1], 82, 82)).join('')]);
  own('axeolav', 372, 1000, ['A', 'M304 60l50 0 0 936-50 0z'], ['F', 'M364 130l0 170-74-10c-80 10-160 60-230 150-70-140-70-290 0-420 70 80 150 120 230 120z']);
  return ids;
})();
