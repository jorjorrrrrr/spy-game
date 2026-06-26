/* Import word banks from xlsx / csv, and CSV template export. Global: SG.importer
   Expected columns (first row = header): category, wordA, wordB, language(optional) */
window.SG = window.SG || {};

SG.importer = (function () {
  /* lazy-load the vendored SheetJS only when an xlsx file is imported */
  function loadXLSX() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'vendor/xlsx.full.min.js';
      s.onload = () => window.XLSX ? resolve(window.XLSX) : reject(new Error('xlsx unavailable'));
      s.onerror = () => reject(new Error('xlsx parser failed to load'));
      document.head.appendChild(s);
    });
  }

  /* minimal RFC-4180-ish CSV parser → array of arrays */
  function parseCSV(text) {
    text = text.replace(/^﻿/, ''); // strip BOM
    const rows = []; let row = []; let field = ''; let i = 0; let inQ = false;
    while (i < text.length) {
      const ch = text[i];
      if (inQ) {
        if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i += 2; continue; } inQ = false; i++; continue; }
        field += ch; i++; continue;
      }
      if (ch === '"') { inQ = true; i++; continue; }
      if (ch === ',') { row.push(field); field = ''; i++; continue; }
      if (ch === '\r') { i++; continue; }
      if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; continue; }
      field += ch; i++;
    }
    row.push(field); rows.push(row);
    return rows.filter((r) => r.some((c) => String(c).trim() !== ''));
  }

  function normLang(v) {
    const s = String(v || '').trim().toLowerCase();
    if (!s) return null;
    if (s.indexOf('zh') === 0 || s.indexOf('中') >= 0 || s.indexOf('繁') === 0 || s === 'tw') return 'zh-TW';
    if (s.indexOf('en') === 0 || s.indexOf('英') >= 0) return 'en';
    return null;
  }

  function looksLikeHeader(row) {
    const a = String(row[0] || '').trim().toLowerCase();
    return ['category', 'cat', '分類', '類別', '類別名稱', '分類名稱'].indexOf(a) >= 0;
  }

  var MAX_PAIRS = 5000; // hard cap to keep imports from exhausting storage

  /* rows (array of arrays) → list of { name, lang, pairs:[[a,b]] } grouped by (category, lang) */
  function processRows(rows, defaultLang) {
    if (!rows || !rows.length) return [];
    let start = 0;
    if (looksLikeHeader(rows[0])) start = 1;
    const groups = {}; // key = name|lang
    let total = 0;
    for (let r = start; r < rows.length && total < MAX_PAIRS; r++) {
      const row = rows[r];
      const name = String(row[0] == null ? '' : row[0]).trim().slice(0, 40);
      const a = String(row[1] == null ? '' : row[1]).trim().slice(0, 60);
      const b = String(row[2] == null ? '' : row[2]).trim().slice(0, 60);
      const lang = normLang(row[3]) || defaultLang;
      if (!name || !a || !b) continue;
      const key = name + '||' + lang;
      if (!groups[key]) groups[key] = { name, lang, pairs: [] };
      groups[key].pairs.push([a, b]);
      total++;
    }
    return Object.keys(groups).map((k) => groups[k]).filter((g) => g.pairs.length);
  }

  /* main entry: File → Promise<{banks, pairs}> */
  async function parseFile(file, defaultLang) {
    if (file && file.size && file.size > 8 * 1024 * 1024) throw new Error('file too large (max 8MB)');
    const name = (file.name || '').toLowerCase();
    let rows;
    if (name.endsWith('.csv') || file.type === 'text/csv') {
      const text = await file.text();
      rows = parseCSV(text);
    } else {
      const XLSX = await loadXLSX();
      const buf = new Uint8Array(await file.arrayBuffer());
      const wb = XLSX.read(buf, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false, defval: '' });
    }
    const banks = processRows(rows, defaultLang || 'zh-TW');
    const pairs = banks.reduce((s, b) => s + b.pairs.length, 0);
    return { banks, pairs };
  }

  /* build & download a CSV template (UTF-8 BOM so Excel reads Chinese correctly) */
  function downloadTemplate() {
    const rows = [
      ['category', 'wordA', 'wordB', 'language'],
      ['飲料', '可樂', '雪碧', 'zh-TW'],
      ['飲料', '紅茶', '綠茶', 'zh-TW'],
      ['動物', '老虎', '獅子', 'zh-TW'],
      ['Drinks', 'Coke', 'Sprite', 'en'],
      ['Animals', 'Tiger', 'Lion', 'en'],
    ];
    const csv = rows.map((r) => r.map((c) => {
      const s = String(c);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\r\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'spy-game-wordbank-template.csv';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
  }

  return { parseFile, downloadTemplate, parseCSV, processRows };
})();
