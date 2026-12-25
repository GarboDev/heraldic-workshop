// The library as real JSON files in a folder chosen by the user (Chrome and Edge).
// The subfolder is called "Deleted" in both languages, so the same folder is always used.
// The program never overwrites or deletes a file. When a design is deleted from the library, its file is moved to the subfolder "Deleted".
window.H = window.H || {};

H.folder = (function () {
  const TRASH = 'Deleted';
  // The browser remembers the folder in IndexedDB
  function idb(name, mode, fn) {
    return new Promise((res, rej) => {
      const o = indexedDB.open(name, 1); o.onupgradeneeded = () => o.result.createObjectStore('h'); o.onerror = () => rej(o.error);
      o.onsuccess = () => { const db = o.result, t = db.transaction('h', mode), q = fn(t.objectStore('h')); t.oncomplete = () => { db.close(); res(q.result); }; t.onerror = t.onabort = () => { db.close(); rej(t.error); }; };
    });
  }
  async function write(dir, name, text) { const w = await (await dir.getFileHandle(name, { create: true })).createWritable(); await w.write(text); await w.close(); }
  async function scan(dir) {
    const files = [];
    for await (const h of dir.values()) {
      if (h.kind !== 'file' || !/\.json$/i.test(h.name)) continue;
      const text = await (await h.getFile()).text();
      try { const o = JSON.parse(text); if (o.format === 'heraldisk-vaerksted' && typeof o.id === 'string' && Array.isArray(o.designs) && o.designs[0]) files.push({ name: h.name, text, id: o.id, design: o.designs[0] }); } catch (e) { /* not one of our files */ }
    }
    return files;
  }
  // Makes folder and library match: whatever is missing in one place is fetched from the other
  async function sync(dir, lib) {
    const files = await scan(dir), gone = lib.gone(), dead = files.filter(f => gone.includes(f.id)), live = files.filter(f => !gone.includes(f.id));
    for (const f of dead) { await write(await dir.getDirectoryHandle(TRASH, { create: true }), f.name, f.text); await dir.removeEntry(f.name); }
    lib.forget(gone);
    const have = new Set(lib.entries().map(x => String(x.id))), fetched = live.filter((f, i) => !have.has(f.id) && live.findIndex(q => q.id === f.id) === i);
    if (fetched.length && !lib.restore(fetched.map(f => ({ id: f.id, design: f.design })))) throw new Error(H.T('Browseren kunne ikke gemme designs fra mappen.', 'The browser could not save the designs from the folder.'));
    const onDisk = new Set(live.map(f => f.id)), missing = lib.entries().filter(x => !onDisk.has(String(x.id)));
    for (const x of missing) {
      const id = String(x.id), n = typeof x.design.name === 'string' ? x.design.name : '';
      await write(dir, H.storage.fileName(n + '-' + id, 'json'), JSON.stringify({ format: 'heraldisk-vaerksted', version: 1, id, designs: [x.design] }, null, 2));
    }
    return { fetched: fetched.length, written: missing.length, trashed: dead.length };
  }
  // state: none (no folder), prompt (needs permission), ready, error
  function create(lib, dbName) {
    let dir = null, state = 'none', error = '', queue = Promise.resolve();
    const run = () => queue = queue.then(async () => {
      try { const r = await sync(dir, lib); state = 'ready'; error = ''; return r; }
      catch (e) { state = e.name === 'NotAllowedError' ? 'prompt' : 'error'; error = e.name === 'NotFoundError' ? H.T('Mappen findes ikke længere.', 'The folder no longer exists.') : e.message; return null; }
    });
    return {
      supported: () => typeof window.showDirectoryPicker === 'function',
      info: () => ({ state, error, name: dir ? dir.name : '' }),
      async init() {
        try { dir = await idb(dbName, 'readonly', s => s.get('dir')) || null; } catch (e) { dir = null; }
        if (!dir) return null;
        state = await dir.queryPermission({ mode: 'readwrite' }) === 'granted' ? 'ready' : 'prompt'; return state === 'ready' ? run() : null;
      },
      async choose() {
        const d = await window.showDirectoryPicker({ id: 'heraldik', mode: 'readwrite', startIn: 'documents' }); await queue; dir = d;
        const r = await run(); try { await idb(dbName, 'readwrite', s => s.put(d, 'dir')); } catch (e) { /* then the folder must be chosen again next time */ } return r;
      },
      // Called from a click, so the browser may ask for permission. null = it failed
      async save() {
        if (!dir) return null;
        if (state === 'prompt' && await dir.requestPermission({ mode: 'readwrite' }) !== 'granted') return null;
        return run();
      }
    };
  }
  return Object.assign(create(H.storage, 'heraldisk-vaerksted-mappe'), { create, sync });
})();
