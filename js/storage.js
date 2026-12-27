// The library in the browser, and import and export of files.
window.H = window.H || {};

H.storage = (function () {
  const KEY = 'heraldisk-vaerksted-v1', DRAFT = KEY + '-kladde';
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const readable = d => { try { return H.model.normalize(d); } catch (e) { return null; } };
  // The user's library must survive changes to the program. Therefore:
  // - KEY must never be changed, and saved data must never be deleted or "tidied up" by the program.
  // - normalize is only used for display. The original data is always written back, including data this version does not understand.
  // - If the storage cannot be read, a copy is set aside before anything new is written.
  function library(store, key) {
    let memory = [], ok = true; // memory is only used when the browser does not allow storage at all
    function load() {
      let text; try { text = store().getItem(key); ok = true; } catch (e) { ok = false; return { raw: memory, broken: null }; }
      if (text === null) return { raw: [], broken: null };
      try { const raw = JSON.parse(text); if (Array.isArray(raw)) return { raw, broken: null }; } catch (e) { /* damaged */ }
      return { raw: [], broken: text };
    }
    function change(fn) {
      const { raw, broken } = load(), next = fn(raw); if (!ok) { memory = next; return false; }
      try { if (broken !== null) store().setItem(key + '-beskadiget-' + newId(), broken); store().setItem(key, JSON.stringify(next)); return true; } catch (e) { return false; }
    }
    // Deleted by the user, but the file in the folder may not have been moved yet
    function gone() { try { const g = JSON.parse(store().getItem(key + '-slettet') || '[]'); return Array.isArray(g) ? g : []; } catch (e) { return []; } }
    function setGone(ids) { try { store().setItem(key + '-slettet', JSON.stringify(ids)); } catch (e) { /* then the design is simply fetched from the folder again */ } }
    // The ids of designs that have been exported to, or imported from, a file. Kept under its own key, so the library itself is not touched
    function copies() { try { const c = JSON.parse(store().getItem(key + '-backed-up') || '[]'); return Array.isArray(c) ? c.map(String) : []; } catch (e) { return []; } }
    const ids = () => load().raw.filter(x => x && x.id && x.design).map(x => String(x.id));
    const list = () => load().raw.map(x => { const design = x && readable(x.design); return design && { id: String(x.id), design }; }).filter(Boolean);
    return {
      list, isOk: () => ok,
      add: designs => change(raw => designs.map(d => ({ id: newId(), design: H.model.clone(d) })).concat(raw)),
      remove(id) { const done = change(raw => raw.filter(x => !x || String(x.id) !== id)); if (done) setGone(gone().concat(id)); return done; },
      // For the folder with JSON files (folder.js)
      entries: () => load().raw.filter(x => x && x.id && x.design),
      restore: xs => change(raw => { const have = new Set(raw.map(x => x && String(x.id))); return xs.filter(x => !have.has(x.id)).concat(raw); }),
      gone, forget: ids => { if (ids.length) setGone(gone().filter(x => !ids.includes(x))); },
      ids, uncopied: () => { const have = new Set(copies()); return ids().filter(id => !have.has(id)); },
      copied(done) { const now = new Set(ids()); try { store().setItem(key + '-backed-up', JSON.stringify([...new Set(copies().concat(done))].filter(id => now.has(id)))); } catch (e) { /* then the reminder is shown again */ } },
      originals: () => load().raw.map(x => x && x.design).filter(Boolean), // unchanged, for export
      // shown: the result of list(), if it has just been fetched
      status: shown => { const { raw, broken } = load(); return { hidden: raw.length - (shown || list()).length, broken: broken !== null }; }
    };
  }
  const lib = library(() => localStorage, KEY);
  // Ask the browser not to clear the storage by itself when space runs low
  function add(designs) { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* not supported */ } return lib.add(designs); }
  function saveDraft(d) { try { localStorage.setItem(DRAFT, JSON.stringify(d)); } catch (e) { /* the draft is only a convenience */ } }
  function loadDraft() { try { const s = localStorage.getItem(DRAFT); return s ? H.model.normalize(JSON.parse(s)) : null; } catch (e) { return null; } }
  // Has the program never been used in this browser? The draft is saved on every redraw, so this is only true the very first time.
  // Read only. If the storage cannot be read, the answer is no, so the welcome does not come back every time.
  function isNew(store) { try { const s = store ? store() : localStorage; return [KEY, DRAFT, DISPLAY].every(k => s.getItem(k) === null); } catch (e) { return false; } }
  // The display settings in the top bar apply to the whole program. If nothing has been chosen yet, those of the open design are used
  const DISPLAY = 'heraldisk-vaerksted-visning';
  function display(v, d) {
    const x = v && typeof v === 'object' ? v : {}, on = k => typeof x[k] === 'boolean' ? x[k] : d[k];
    return { palette: typeof x.palette === 'string' && Object.prototype.hasOwnProperty.call(H.palettes, x.palette) ? x.palette : d.palette, pole: on('pole'), shade: on('shade') };
  }
  function loadDisplay(d) { try { return display(JSON.parse(localStorage.getItem(DISPLAY)), d); } catch (e) { return display(null, d); } }
  function saveDisplay(v) { try { localStorage.setItem(DISPLAY, JSON.stringify(v)); } catch (e) { /* then the choice is not remembered */ } }

  const fileName =(s, ext) => ((s || H.T('vaaben', 'arms')).toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || H.T('vaaben', 'arms')) + '.' + ext;
  function download(content, name, type) {
    const blob = content instanceof Blob ? content : new Blob([content], { type }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  // Draws the SVG on a canvas. Without a background colour the area around the arms stays transparent
  function canvas(svg, width, background) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = width; c.height = Math.round(width * img.naturalHeight / img.naturalWidth);
        if (background) { x.fillStyle = background; x.fillRect(0, 0, c.width, c.height); }
        x.drawImage(img, 0, 0, c.width, c.height); res(c);
      };
      img.onerror = () => rej(new Error(H.T('Billedet kunne ikke tegnes.', 'The image could not be drawn.')));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  const tooBig = () => new Error(H.T('Billedet kunne ikke laves. Prøv en mindre bredde.', 'The image could not be created. Try a smaller width.'));
  const toBlob = (c, type, quality) => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(tooBig()), type, quality));
  const png = async (svg, width) => toBlob(await canvas(svg, width), 'image/png');
  const jpeg = async (svg, width) => toBlob(await canvas(svg, width, '#ffffff'), 'image/jpeg', 0.95);
  // Quality 1 keeps the sharp edges. Browsers that cannot write WebP silently return a PNG instead
  async function webp(svg, width) {
    const b = await toBlob(await canvas(svg, width), 'image/webp', 1); if (b.type !== 'image/webp') throw new Error(H.T('Denne browser kan ikke lave WebP. Brug PNG i stedet.', 'This browser cannot create WebP. Use PNG instead.')); return b;
  }
  // Uncompressed 32-bit TGA with the bottom row first, the variant most programs and games can read
  function tgaBytes({ width: w, height: h, data }) {
    const out = new Uint8Array(18 + w * h * 4); out[2] = 2; out[12] = w & 255; out[13] = w >> 8; out[14] = h & 255; out[15] = h >> 8; out[16] = 32; out[17] = 8; // 8 bits of transparency
    let o = 18; for (let y = h - 1; y >= 0; y--) for (let i = y * w * 4, end = i + w * 4; i < end; i += 4) { out[o++] = data[i + 2]; out[o++] = data[i + 1]; out[o++] = data[i]; out[o++] = data[i + 3]; }
    return out;
  }
  async function tga(svg, width) {
    const c = await canvas(svg, width); let px; try { px = c.getContext('2d').getImageData(0, 0, c.width, c.height); } catch (e) { throw tooBig(); }
    return new Blob([tgaBytes(px)], { type: 'image/x-tga' });
  }
  // Several designs on one sheet
  function sheet(designs) {
    const cols = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(designs.length)))), W = 260, Hh = 330, rows = Math.ceil(designs.length / cols);
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), cut = s => s.length > 34 ? s.slice(0, 33) + '…' : s;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * W} ${rows * Hh}" width="${cols * W}" height="${rows * Hh}"><desc>${esc([...new Set(designs.map(H.creditText).filter(Boolean))].join(' '))}</desc><rect width="100%" height="100%" fill="#ffffff"/>` +
      designs.map((d, i) => { const x = (i % cols) * W, y = Math.floor(i / cols) * Hh;
        return H.render.svg(d, { x: x + 20, y: y + 14, width: W - 40, height: Hh - 60 }).replace(/ height="\d+"( x=)/, '$1') + `<text x="${x + W / 2}" y="${y + Hh - 20}" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#222">${esc(cut(d.name || H.T('Uden navn', 'Untitled')))}</text>`; }).join('') + '</svg>';
  }
  const pack = designs => JSON.stringify({ format: 'heraldisk-vaerksted', version: 1, designs }, null, 2);
  function unpack(text) {
    let o; try { o = JSON.parse(text); } catch (e) { throw new Error(H.T('Filen er ikke gyldig JSON.', 'The file is not valid JSON.')); }
    const xs = Array.isArray(o) ? o : Array.isArray(o.designs) ? o.designs : [o]; const good = xs.map(readable).filter(Boolean); if (!good.length && xs.length) H.model.normalize(xs[0]); // gives the error message
    good.skipped = xs.length - good.length; return good;
  }
  const MAX_FILE = 50e6; // far more than browser storage can hold, so an export of the whole library can always be imported again
  const readFile = f => new Promise((res, rej) => { if (f.size > MAX_FILE) return rej(new Error(H.T('Filen er for stor. Grænsen er 50 MB.', 'The file is too large. The limit is 50 MB.'))); const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(new Error(H.T('Filen kunne ikke læses.', 'The file could not be read.'))); r.readAsText(f); });
  return { KEY, library, list: lib.list, add, remove: lib.remove, originals: lib.originals, status: lib.status, entries: lib.entries, restore: lib.restore, gone: lib.gone, forget: lib.forget, ids: lib.ids, uncopied: lib.uncopied, copied: lib.copied, saveDraft, loadDraft, isNew, display, loadDisplay, saveDisplay, download, png, jpeg, webp, tga, tgaBytes, sheet, pack, unpack, readFile, fileName, isOk: lib.isOk };
})();
