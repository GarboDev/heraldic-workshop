// Tinctures: metals, colours and furs. `hist` is documented use, `tolk` is later symbolic interpretation.
window.H = window.H || {};

H.tinctures = {
  or:       { kind: 'metal',  da: 'guld',   en: 'Or',       af: 'guld',   felt: 'guldfelt', from: 1130,
              hist: 'Et af heraldikkens to metaller, almindeligt fra begyndelsen.', tolk: 'gavmildhed og ophøjethed' },
  argent:   { kind: 'metal',  da: 'sølv',   en: 'Argent',   af: 'sølv',   felt: 'sølvfelt', from: 1130,
              hist: 'Et af heraldikkens to metaller; gengives ofte som hvidt.', tolk: 'renhed og fred' },
  gules:    { kind: 'colour', da: 'rød',    en: 'Gules',    af: 'rødt',   felt: 'rødt felt', from: 1130,
              hist: 'Den hyppigste farve i mange middelalderlige våbenruller.', tolk: 'mod og krigerånd' },
  azure:    { kind: 'colour', da: 'blå',    en: 'Azure',    af: 'blåt',   felt: 'blåt felt', from: 1130,
              hist: 'Særligt udbredt i Frankrig, hvor kongen førte blåt felt.', tolk: 'troskab og sandhed' },
  sable:    { kind: 'colour', da: 'sort',   en: 'Sable',    af: 'sort',   felt: 'sort felt', from: 1130,
              hist: 'Hyppig i tyske og nederlandske områder.', tolk: 'standhaftighed eller sorg' },
  vert:     { kind: 'colour', da: 'grøn',   en: 'Vert',     af: 'grønt',  felt: 'grønt felt', from: 1130,
              hist: 'Forholdsvis sjælden i middelalderens våben.', tolk: 'håb og glæde' },
  purpure:  { kind: 'colour', da: 'purpur', en: 'Purpure',  af: 'purpur', felt: 'purpurfelt', from: 1200,
              hist: 'Sjælden; kendt fra bl.a. løven i León.', tolk: 'kongelighed og retfærdighed' },
  sanguine: { kind: 'colour', rare: true, da: 'blodrød', en: 'Sanguine', af: 'blodrødt', felt: 'blodrødt felt', from: 1400,
              hist: 'Bruges mest i sen, især britisk heraldik.', tolk: 'tålmodighed i kamp' },
  tenne:    { kind: 'colour', rare: true, da: 'orange', en: 'Tenné', af: 'orange', felt: 'orange felt', from: 1400,
              hist: 'Meget sjælden; optræder mest i sene kilder og livréfarver.', tolk: 'ærgerrighed' },
  ermine:   { kind: 'fur', base: 'argent', spot: 'sable', da: 'hermelin', en: 'Ermine', af: 'hermelin', felt: 'hermelinsfelt', from: 1130,
              hist: 'Pelsværk; hele våbnet for hertugerne af Bretagne fra 1316.', tolk: 'værdighed' },
  ermines:  { kind: 'fur', base: 'sable', spot: 'argent', da: 'kontrahermelin', en: 'Ermines', af: 'kontrahermelin', felt: 'kontrahermelinsfelt', from: 1300,
              hist: 'Sort variant af hermelin, forholdsvis sjælden.', tolk: 'værdighed' },
  vair:     { kind: 'fur', base: 'argent', spot: 'azure', da: 'gråværk (vair)', en: 'Vair', af: 'gråværk', felt: 'gråværksfelt', from: 1130,
              hist: 'Pelsværk efter egernskind; tidligt og udbredt i Frankrig og Flandern.', tolk: 'rang' },
  countervair: { kind: 'fur', base: 'argent', spot: 'azure', da: 'kontragråværk', en: 'Counter-Vair', af: 'kontragråværk', felt: 'kontragråværksfelt', from: 1300,
              hist: 'Gråværk, hvor klokker i samme farve står fod mod fod. Sjældent.', tolk: 'rang' },
  potent:   { kind: 'fur', base: 'argent', spot: 'azure', da: 'krykkeværk (potent)', en: 'Potent', af: 'krykkeværk', felt: 'krykkeværksfelt', from: 1300,
              hist: 'Variant af gråværk med former som krykker. Sjælden.', tolk: 'rang' },
  kursch:   { kind: 'fur', base: 'brown', spot: 'brownDark', da: 'kürsch (brunt pelsværk)', en: 'Kürsch', af: 'kürsch', felt: 'kürschfelt', from: 1300,
              hist: 'Tysk pelsværk, der vises som brun, lodden pels.', tolk: '' }
};

// sortFigur: black on charges has its own shade, always lighter than the fully black lines, so the lines in the drawing can still be seen.
H.palettes = {
  klar:      { da: 'Klar',      or: '#f4c300', argent: '#f7f7f3', gules: '#c8102e', azure: '#1b4fa0', sable: '#18181b', sortFigur: '#232327', vert: '#0b7a3b', purpure: '#6b2c7e', sanguine: '#7a1322', tenne: '#cc6a1a', brown: '#8a5a34', brownDark: '#55341c' },
  daempet:   { da: 'Dæmpet',    or: '#d8a72c', argent: '#e9e7df', gules: '#a02828', azure: '#2f4f7f', sable: '#25252a', sortFigur: '#27272c', vert: '#3b6b45', purpure: '#63406f', sanguine: '#66222a', tenne: '#b0652f', brown: '#7d583a', brownDark: '#503521' },
  pergament: { da: 'Pergament', or: '#c99c40', argent: '#efe3c6', gules: '#97382a', azure: '#48607b', sable: '#38302a', sortFigur: '#2e2722', vert: '#5d7046', purpure: '#725068', sanguine: '#6c2f2a', tenne: '#ad6c3c', brown: '#8b6a49', brownDark: '#5b412b' }
};

/* ---------- Free colours ---------- */
// A tincture can also be a free colour written as "#rrggbb". H.tin gives information about both kinds.
// kind is 'free', so the rule of tincture does not apply; tone says whether the colour is light like a metal or dark like a colour.
H.isFree = t => typeof t === 'string' && /^#[0-9a-f]{6}$/.test(t);
H.tin = (function () {
  const known = {};
  // [upper hue in degrees, Danish, Danish neuter, English]
  const HUES = [[12, 'rød', 'rødt', 'Red'], [42, 'orange', 'orange', 'Orange'], [68, 'gul', 'gult', 'Yellow'], [95, 'gulgrøn', 'gulgrønt', 'Yellow-Green'], [160, 'grøn', 'grønt', 'Green'], [195, 'turkis', 'turkis', 'Turquoise'],
    [255, 'blå', 'blåt', 'Blue'], [290, 'violet', 'violet', 'Violet'], [340, 'pink', 'pink', 'Pink'], [361, 'rød', 'rødt', 'Red']];
  function make(hex) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), c = hi - lo, l = (hi + lo) / 2, s = c ? c / (1 - Math.abs(2 * l - 1)) : 0;
    const h = !c ? 0 : (60 * (hi === r ? (g - b) / c : hi === g ? 2 + (b - r) / c : 4 + (r - g) / c) + 360) % 360;
    let n; if (l > 0.96) n = ['hvid', 'hvidt', 'White']; else if (l < 0.06) n = ['sort', 'sort', 'Black'];
    else {
      n = s < 0.12 || c < 0.05 ? ['grå', 'gråt', 'Grey'] : h >= 12 && h < 48 && l < 0.4 ? ['brun', 'brunt', 'Brown'] : HUES.find(x => h < x[0]).slice(1);
      const k = l > 0.72 ? ['lyse', 'Light '] : l < 0.25 ? ['mørke', 'Dark '] : null; if (k) n = [k[0] + n[0], k[0] + n[1], k[1] + n[2]];
    }
    const x = ` (${hex})`; return { kind: 'free', tone: H.luminance(hex) > 0.4 ? 'metal' : 'colour', da: n[0] + x, af: n[1] + x, en: n[2] + x, felt: 'et felt af ' + n[1] + x, from: 0, hist: '', tolk: '' };
  }
  return t => H.isFree(t) ? known[t] || (known[t] = make(t)) : H.tinctures[t];
})();
// The classic tincture that is most similar
H.nearest = function (t) {
  if (!H.isFree(t)) return t;
  const v = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), a = v(t), p = H.palettes.klar, far = k => v(p[k]).reduce((s, q, i) => s + (q - a[i]) ** 2, 0);
  return ['or', 'argent', 'gules', 'azure', 'sable', 'vert', 'purpure'].sort((x, y) => far(x) - far(y))[0];
};

// The dominant colour of a tincture (furs are represented by their background colour).
H.hex = function (t, palette) {
  if (H.isFree(t)) return t;
  const p = H.palettes[palette] || H.palettes.klar, d = H.tinctures[t];
  return p[d && d.base ? d.base : t];
};
H.luminance = function (hex) {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
H.contrast = function (a, b) {
  const x = H.luminance(a), y = H.luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
