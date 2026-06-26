/* Word bank: merges built-in + custom banks, random draw, CRUD. Global: SG.wordbank */
window.SG = window.SG || {};

SG.wordbank = (function () {
  const S = SG.storage;
  const KEY = 'customBanks';

  function getCustom() {
    const list = S.get(KEY, []);
    return Array.isArray(list) ? list : [];
  }
  function setCustom(list) { return S.set(KEY, list); }

  function newId() { return 'c_' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

  function builtin(lang) {
    const arr = (SG.defaultWords && SG.defaultWords[lang]) || [];
    return arr.map((c) => ({ id: c.id, name: c.name, lang, pairs: c.pairs.slice(), custom: false }));
  }

  /* all categories for a language (built-in + custom of that language) */
  function categories(lang) {
    const custom = getCustom().filter((c) => c.lang === lang)
      .map((c) => ({ id: c.id, name: c.name, lang: c.lang, pairs: c.pairs, custom: true }));
    return builtin(lang).concat(custom);
  }

  function getCategory(lang, id) {
    return categories(lang).find((c) => c.id === id) || null;
  }

  /* random pair from a category (or all categories of the language). returns {wordA, wordB, category} or null */
  function randomPair(lang, categoryId) {
    let pool = [];
    if (categoryId && categoryId !== '__all') {
      const cat = getCategory(lang, categoryId);
      if (cat) cat.pairs.forEach((p) => pool.push({ p, cat: cat.name }));
    } else {
      categories(lang).forEach((cat) => cat.pairs.forEach((p) => pool.push({ p, cat: cat.name })));
    }
    pool = pool.filter((x) => x.p && x.p[0] && x.p[1]);
    if (!pool.length) return null;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return { wordA: pick.p[0], wordB: pick.p[1], category: pick.cat };
  }

  function countPairs(lang) {
    return categories(lang).reduce((s, c) => s + c.pairs.filter((p) => p[0] && p[1]).length, 0);
  }

  /* CRUD for custom banks */
  function saveBank(bank) {
    const list = getCustom();
    const clean = {
      id: bank.id || newId(),
      name: (bank.name || '').trim(),
      lang: bank.lang || 'zh-TW',
      pairs: (bank.pairs || []).map((p) => [String(p[0] || '').trim(), String(p[1] || '').trim()])
                               .filter((p) => p[0] && p[1]),
    };
    const i = list.findIndex((b) => b.id === clean.id);
    if (i >= 0) list[i] = clean; else list.push(clean);
    setCustom(list);
    return clean;
  }
  function deleteBank(id) { setCustom(getCustom().filter((b) => b.id !== id)); }
  function getBank(id) { return getCustom().find((b) => b.id === id) || null; }

  /* merge imported banks: rows grouped into {name, lang, pairs}. Append (don't overwrite). */
  function importBanks(banks) {
    const list = getCustom();
    let addedPairs = 0;
    banks.forEach((b) => {
      const pairs = (b.pairs || []).map((p) => [String(p[0] || '').trim(), String(p[1] || '').trim()])
                                   .filter((p) => p[0] && p[1]);
      if (!pairs.length) return;
      // merge into existing custom of same name+lang, else create
      let existing = list.find((x) => x.name === b.name && x.lang === b.lang);
      if (existing) { existing.pairs = existing.pairs.concat(pairs); }
      else { list.push({ id: newId(), name: b.name, lang: b.lang, pairs }); }
      addedPairs += pairs.length;
    });
    const ok = setCustom(list);
    return { pairs: addedPairs, ok: ok };
  }

  return { categories, getCategory, randomPair, countPairs, getCustom, saveBank, deleteBank, getBank, importBanks, newId };
})();
