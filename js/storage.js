/* localStorage persistence (graceful if unavailable). Global: SG.storage */
window.SG = window.SG || {};

SG.storage = (function () {
  const NS = 'spygame:';
  let mem = {}; // fallback when localStorage is blocked (private mode / file:// quirks)
  let ok = true;
  try { const k = NS + '__t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); }
  catch (e) { ok = false; }

  function get(key, fallback) {
    try {
      const raw = ok ? localStorage.getItem(NS + key) : mem[key];
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function set(key, val) {
    const raw = JSON.stringify(val);
    // returns true when the value is durably stored; false when it only landed in
    // the volatile in-memory fallback after a real localStorage write failed (e.g. quota).
    try { if (ok) localStorage.setItem(NS + key, raw); else mem[key] = raw; return true; }
    catch (e) { mem[key] = raw; return false; }
  }
  function remove(key) {
    try { if (ok) localStorage.removeItem(NS + key); else delete mem[key]; } catch (e) {}
  }
  function clearAll() {
    try {
      if (ok) {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.indexOf(NS) === 0) keys.push(k);
        }
        keys.forEach((k) => localStorage.removeItem(k));
      }
    } catch (e) {}
    mem = {};
  }

  return { get, set, remove, clearAll };
})();
