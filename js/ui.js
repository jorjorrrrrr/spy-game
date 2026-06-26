/* UI: screen router + all screens. Global: SG.ui  (depends on SG.app defined in app.js) */
window.SG = window.SG || {};

SG.ui = (function () {
  const t = (k, p) => SG.i18n.t(k, p);
  const G = () => SG.game.get();
  let current = { name: 'home', opts: {} };
  let activeInterval = null;
  let lastFocus = null; // element to restore focus to after an overlay closes

  /* ---------- tiny helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function ic(id, size) {
    size = size || 20;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
  }
  const appEl = () => document.getElementById('app');

  /* ---------- toast ---------- */
  function toast(msg, type) {
    const wrap = document.getElementById('toast');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.innerHTML = (type === 'ok' ? ic('check', 18) : type === 'err' ? ic('x', 18) : '') + '<span>' + esc(msg) + '</span>';
    wrap.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 2100);
  }

  /* ---------- overlay (bottom sheet / dialog) ---------- */
  function closeOverlay() {
    const root = document.getElementById('overlay-root');
    root.innerHTML = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    lastFocus = null;
  }
  function openSheet(innerHtml, opts) {
    opts = opts || {};
    lastFocus = document.activeElement;
    const root = document.getElementById('overlay-root');
    const scrim = document.createElement('div');
    scrim.className = 'scrim' + (opts.dialog ? ' dialog' : '');
    scrim.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" tabindex="-1"' +
      (opts.label ? ' aria-label="' + esc(opts.label) + '"' : '') + '>' +
      (opts.dialog ? '' : '<div class="handle"></div>') + innerHtml + '</div>';
    scrim.addEventListener('click', (e) => { if (e.target === scrim) { closeOverlay(); if (opts.onClose) opts.onClose(); } });
    root.appendChild(scrim);
    const sheet = scrim.querySelector('.sheet');
    const focusables = () => sheet.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
    const first = focusables()[0];
    try { (first || sheet).focus({ preventScroll: true }); } catch (e) {}
    scrim.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeOverlay(); if (opts.onClose) opts.onClose(); return; }
      if (e.key === 'Tab') {
        const items = focusables(); if (!items.length) return;
        const f = items[0], l = items[items.length - 1];
        if (e.shiftKey && document.activeElement === f) { e.preventDefault(); try { l.focus(); } catch (x) {} }
        else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); try { f.focus(); } catch (x) {} }
      }
    });
    return scrim;
  }
  function confirmDialog(o) {
    const html =
      '<h3>' + esc(o.title) + '</h3>' +
      (o.body ? '<p class="note" style="margin:6px 0 18px">' + esc(o.body) + '</p>' : '<div style="height:12px"></div>') +
      '<div class="btn-row">' +
      '<button class="btn btn-ghost" data-x="no">' + esc(o.cancelLabel || t('cancel')) + '</button>' +
      '<button class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-x="yes">' + esc(o.confirmLabel || t('confirm')) + '</button>' +
      '</div>';
    const s = openSheet(html, { dialog: true, label: o.title });
    s.querySelector('[data-x=no]').onclick = () => { closeOverlay(); if (o.onCancel) o.onCancel(); };
    s.querySelector('[data-x=yes]').onclick = () => { closeOverlay(); if (o.onConfirm) o.onConfirm(); };
  }

  /* ---------- confetti ---------- */
  function confetti() {
    const colors = ['#8b7bff', '#36d6e6', '#ff7eb0', '#ffd66e', '#4be3a0'];
    const wrap = document.createElement('div'); wrap.className = 'confetti';
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      wrap.appendChild(p);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 3200);
  }

  /* ---------- chrome (top bar) ---------- */
  function topbar(o) {
    o = o || {};
    const themeIcon = SG.app.theme === 'dark' ? 'sun' : 'moon';
    const left = o.quit
      ? '<button class="iconbtn" data-act="quit" aria-label="' + esc(t('back')) + '">' + ic('x', 22) + '</button>'
      : o.back
        ? '<button class="iconbtn" data-act="back" aria-label="' + esc(t('back')) + '">' + ic('back', 22) + '</button>'
        : '';
    const right = o.right === false ? '' :
      '<button class="iconbtn lang" data-act="lang" aria-label="language">' + ic('globe', 18) + ' <span>' + (SG.i18n.lang === 'zh-TW' ? '中' : 'EN') + '</span></button>' +
      '<button class="iconbtn" data-act="theme" aria-label="theme">' + ic(themeIcon, 21) + '</button>';
    return '<header class="topbar">' + left + '<h1>' + (o.title ? esc(o.title) : '') + '</h1><span class="spacer"></span>' + right + '</header>';
  }

  function shell(o, body) {
    const s = document.createElement('div');
    s.className = 'screen ' + (o.cls || '');
    s.innerHTML = topbar(o) + body;
    const q = (sel) => s.querySelector(sel);
    const lang = q('[data-act=lang]'); if (lang) lang.onclick = () => { SG.app.setLang(SG.i18n.lang === 'zh-TW' ? 'en' : 'zh-TW'); rerender(); };
    const th = q('[data-act=theme]'); if (th) th.onclick = () => { SG.app.toggleTheme(); rerender(); };
    const bk = q('[data-act=back]'); if (bk) bk.onclick = () => go(o.back);
    const qt = q('[data-act=quit]'); if (qt) qt.onclick = () => (o.onQuit ? o.onQuit() : go('home'));
    return s;
  }

  /* ---------- router ---------- */
  const screens = {};
  function clearTimers() { if (activeInterval) { clearInterval(activeInterval); activeInterval = null; } }
  function render() {
    clearTimers();
    const fn = screens[current.name] || screens.home;
    const node = fn(current.opts || {});
    const root = appEl();
    root.innerHTML = '';
    root.appendChild(node);
    try { if (window.scrollTo) window.scrollTo(0, 0); } catch (e) {}
    // move focus to the new screen (container, not an input) so keyboard/SR users follow navigation
    try { node.setAttribute('tabindex', '-1'); node.focus({ preventScroll: true }); } catch (e) {}
  }
  function go(name, opts) { closeOverlay(); current = { name: name, opts: opts || {} }; render(); }
  function rerender() { closeOverlay(); render(); }

  const PHASE_SCREEN = { reveal: 'reveal', discuss: 'discuss', vote: 'vote', result: 'result', over: 'over' };
  function resumeGame() { const st = SG.game.restore(); if (st) go(PHASE_SCREEN[st.phase] || 'home'); }
  function confirmQuit() {
    confirmDialog({
      title: t('confirm_quit'), confirmLabel: t('confirm_quit_yes'), cancelLabel: t('stay'), danger: true,
      onConfirm: () => { SG.game.clear(); go('home'); },
    });
  }

  /* ============================================================ HOME */
  screens.home = function () {
    const saved = SG.game.hasSaved();
    const resumeCard = saved ?
      '<button class="menu-card" data-act="resume"><span class="mc-ic">' + ic('play', 24) + '</span>' +
      '<span class="mc-txt"><b>' + esc(t('home_resume')) + '</b><span>' + esc(t('home_resume_sub')) + '</span></span>' +
      '<span class="chev">' + ic('back', 18) + '</span></button>' : '';
    const item = (goName, icn, title, sub, primary) =>
      '<button class="menu-card ' + (primary ? 'primary' : '') + '" data-go="' + goName + '">' +
      '<span class="mc-ic">' + ic(icn, 24) + '</span>' +
      '<span class="mc-txt"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span>' +
      '<span class="chev">' + ic('back', 18) + '</span></button>';
    const body =
      '<div class="hero"><div class="hero-logo">' + ic('mask', 64) + '</div>' +
      '<h2 class="title-xl grad-text">' + esc(t('appTitle')) + '</h2>' +
      '<p class="subtitle">' + esc(t('tagline')) + '</p></div>' +
      '<div class="home-menu">' + resumeCard +
      item('setup', 'play', t('home_play'), t('home_play_sub'), true) +
      item('wordbank', 'book', t('home_wordbank'), t('home_wordbank_sub')) +
      item('howto', 'eye', t('home_howto'), t('home_howto_sub')) +
      item('settings', 'gear', t('home_settings'), t('home_settings_sub')) +
      '</div>';
    const s = shell({ title: '', cls: 'pop' }, body);
    s.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
    const r = s.querySelector('[data-act=resume]'); if (r) r.onclick = resumeGame;
    return s;
  };

  /* ============================================================ SETUP */
  let setup = null;
  function loadSetup() {
    const saved = SG.storage.get('lastSetup', null);
    setup = saved && saved.names ? saved : { names: ['', '', '', '', '', ''], spyCount: 1, blankCount: 0, categoryId: '__all', timer: 0 };
    if (!Array.isArray(setup.names) || setup.names.length < 4) setup.names = ['', '', '', '', '', ''];
  }
  function saveSetup() { SG.storage.set('lastSetup', setup); }
  function clampRoles() {
    const n = setup.names.length;
    setup.blankCount = Math.max(0, Math.min(setup.blankCount | 0, n - setup.spyCount - 1));
    const maxSpy = Math.max(1, Math.min(n - 1 - setup.blankCount, Math.ceil(n / 2) - 1));
    setup.spyCount = Math.max(1, Math.min(setup.spyCount | 0, maxSpy));
    setup.blankCount = Math.max(0, Math.min(setup.blankCount | 0, n - setup.spyCount - 1));
  }

  screens.setup = function () {
    if (!setup) loadSetup();
    clampRoles();
    const n = setup.names.length;
    const civ = n - setup.spyCount - setup.blankCount;
    const cats = SG.wordbank.categories(SG.i18n.lang);
    if (setup.categoryId !== '__all' && !cats.find((c) => c.id === setup.categoryId)) setup.categoryId = '__all';

    const stepper = (act, valHtml, sub, minusOff, plusOff) =>
      '<div class="stepper"><button data-step="' + act + '-" ' + (minusOff ? 'disabled' : '') + '>−</button>' +
      '<div class="val">' + valHtml + '<small>' + esc(sub) + '</small></div>' +
      '<button data-step="' + act + '+" ' + (plusOff ? 'disabled' : '') + '>+</button></div>';

    const nameRows = setup.names.map((nm, i) =>
      '<div class="player-chip"><span class="num">' + (i + 1) + '</span>' +
      '<input data-name="' + i + '" value="' + esc(nm) + '" aria-label="' + esc(t('player_name_ph', { n: i + 1 })) + '" placeholder="' + esc(t('player_name_ph', { n: i + 1 })) + '" maxlength="16" />' +
      (n > 4 ? '<button class="rm" data-rmname="' + i + '" aria-label="' + esc(t('delete')) + '">' + ic('trash', 18) + '</button>' : '') +
      '</div>').join('');

    const blankComp = setup.blankCount > 0 ? t('composition_blank', { n: setup.blankCount }) : '';
    const catOptions = '<option value="__all"' + (setup.categoryId === '__all' ? ' selected' : '') + '>' + esc(t('category_random')) + '</option>' +
      cats.map((c) => '<option value="' + esc(c.id) + '"' + (setup.categoryId === c.id ? ' selected' : '') + '>' + esc(c.name) + ' · ' + c.pairs.filter((p) => p[0] && p[1]).length + '</option>').join('');

    const timerOpts = [0, 30, 60, 90];
    const timerChips = timerOpts.map((v) =>
      '<button class="tag' + (setup.timer === v ? ' active' : '') + '" data-timer="' + v + '">' +
      (v === 0 ? esc(t('timer_off')) : esc(t('timer_secs', { n: v }))) + '</button>').join('');

    const body =
      '<div class="stack" style="padding-bottom:8px">' +

      // players
      '<div class="card"><div class="row-between" style="margin-bottom:14px">' +
      '<div class="rb-txt"><b>' + esc(t('player_count')) + '</b><span>' + esc(t('players')) + ' 4–15</span></div>' +
      stepper('count', '<span style="font-size:1.6rem">' + n + '</span>', '', n <= 4, n >= 15) +
      '</div><div class="player-list">' + nameRows + '</div>' +
      (n < 15 ? '<button class="btn btn-ghost btn-sm btn-block" data-act="addname" style="margin-top:12px">' + ic('plus', 18) + esc(t('add_player')) + '</button>' : '') +
      '</div>' +

      // roles
      '<div class="card"><p class="eyebrow" style="margin-bottom:12px">' + esc(t('roles_section')) + '</p>' +
      '<div class="row-between" style="margin-bottom:14px"><div class="rb-txt"><b>' + esc(t('spies')) + '</b><span>' + esc(t('spy_count')) + '</span></div>' +
      stepper('spy', setup.spyCount, '', false, false) + '</div>' +
      '<div class="row-between"><div class="rb-txt"><b>' + esc(t('blanks')) + '</b><span>' + esc(t('blank_hint')) + '</span></div>' +
      stepper('blank', setup.blankCount, '', setup.blankCount <= 0, false) + '</div>' +
      '<div class="banner" style="margin-top:14px">' + ic('users', 22) + '<div class="bt"><b>' + esc(t('composition', { civ: civ, spy: setup.spyCount, blank: blankComp })) + '</b></div></div>' +
      '</div>' +

      // options
      '<div class="card"><p class="eyebrow" style="margin-bottom:12px">' + esc(t('options_section')) + '</p>' +
      '<div class="field" style="margin-bottom:14px"><label>' + esc(t('category')) + '</label><select class="select" data-act="cat">' + catOptions + '</select></div>' +
      '<div class="field"><label>' + esc(t('timer')) + '</label><div class="chips-inline">' + timerChips + '</div></div>' +
      '</div>' +

      '</div>' +
      '<div class="actions"><button class="btn btn-primary btn-lg btn-block" data-act="start">' + ic('play', 22) + esc(t('start_game')) + '</button></div>';

    const s = shell({ back: 'home', title: t('setup_title') }, body);

    s.querySelectorAll('[data-name]').forEach((inp) => inp.oninput = () => { setup.names[+inp.dataset.name] = inp.value; saveSetup(); });
    s.querySelectorAll('[data-rmname]').forEach((b) => b.onclick = () => { setup.names.splice(+b.dataset.rmname, 1); saveSetup(); rerender(); });
    const add = s.querySelector('[data-act=addname]'); if (add) add.onclick = () => { if (setup.names.length < 15) { setup.names.push(''); saveSetup(); rerender(); } };
    s.querySelectorAll('[data-step]').forEach((b) => b.onclick = () => {
      const k = b.dataset.step; const d = k.slice(-1) === '+' ? 1 : -1; const key = k.slice(0, -1);
      if (key === 'count') { if (d > 0 && setup.names.length < 15) setup.names.push(''); if (d < 0 && setup.names.length > 4) setup.names.pop(); }
      if (key === 'spy') setup.spyCount += d;
      if (key === 'blank') setup.blankCount += d;
      saveSetup(); rerender();
    });
    s.querySelector('[data-act=cat]').onchange = (e) => { setup.categoryId = e.target.value; saveSetup(); };
    s.querySelectorAll('[data-timer]').forEach((b) => b.onclick = () => { setup.timer = +b.dataset.timer; saveSetup(); rerender(); });
    s.querySelector('[data-act=start]').onclick = () => {
      const names = setup.names.map((nm, i) => (String(nm || '').trim()) || t('player_name_ph', { n: i + 1 }));
      const res = SG.game.create({ names: names, spyCount: setup.spyCount, blankCount: setup.blankCount, lang: SG.i18n.lang, categoryId: setup.categoryId, timer: setup.timer });
      if (res && res.error) { toast(t(res.error), 'err'); return; }
      G().categoryId = setup.categoryId; SG.game.persist();
      go('reveal');
    };
    return s;
  };

  /* ============================================================ REVEAL */
  screens.reveal = function () {
    const st = G(); if (!st) return go('home'), document.createElement('div');
    const p = SG.game.revealCurrent();
    const total = st.players.length;
    const idx = st.revealIndex;
    const dots = st.players.map((_, i) => '<span class="pass-dot ' + (i < idx ? 'done' : i === idx ? 'cur' : '') + '"></span>').join('');

    const isBlank = p.role === 'blank';
    const front =
      '<div class="rc-face rc-front">' +
      '<span class="role-eyebrow">' + esc(t('reveal_word_label')) + '</span>' +
      (isBlank
        ? '<div class="word blank">' + esc(t('reveal_blank_word')) + '</div><p class="sub">' + esc(t('reveal_blank_hint')) + '</p>'
        : '<div class="word">' + esc(p.word) + '</div><p class="sub">' + esc(t('reveal_word_hint')) + '</p>') +
      '<span class="cat">' + esc(t('reveal_category', { c: st.category })) + '</span>' +
      '</div>';
    const back =
      '<div class="rc-face rc-back">' + ic('mask', 64) +
      '<div class="tap">' + esc(t('reveal_tap')) + '</div>' +
      '<div class="hint">' + esc(t('reveal_privacy')) + '</div></div>';

    const body =
      '<div class="pass-wrap">' +
      '<p class="muted">' + esc(t('reveal_pass_to')) + '</p>' +
      '<p class="pass-name grad-text">' + esc(p.name) + '</p>' +
      '<div class="reveal-card" data-act="flip"><div class="rc-inner">' + back + front + '</div></div>' +
      '<div class="pass-progress">' + dots + '</div>' +
      '<p class="faint" style="margin-top:4px">' + esc(t('reveal_progress', { x: idx, n: total })) + '</p>' +
      '<div data-slot="next" style="width:100%;max-width:360px;margin-top:18px"></div>' +
      '</div>';

    const s = shell({ quit: true, onQuit: confirmQuit, title: t('reveal_title') }, body);
    const card = s.querySelector('[data-act=flip]');
    const slot = s.querySelector('[data-slot=next]');
    let flipped = false;
    card.onclick = () => {
      if (flipped) return;
      flipped = true; card.classList.add('flipped'); SG.app.haptic(12);
      const last = idx >= total - 1;
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary btn-lg btn-block';
      btn.innerHTML = ic(last ? 'play' : 'eye', 22) + (last ? esc(t('reveal_start_discuss')) : esc(t('reveal_got_it')));
      btn.onclick = () => {
        const done = SG.game.revealAdvance();
        if (done) { SG.game.toDiscuss(); go('discuss'); } else { go('reveal'); }
      };
      slot.appendChild(btn);
    };
    return s;
  };

  /* ============================================================ DISCUSS */
  let disc = null;
  screens.discuss = function () {
    const st = G(); if (!st) return go('home'), document.createElement('div');
    if (!disc || disc.round !== st.round) disc = { round: st.round, idx: 0, remaining: st.timer, running: false };
    const speakers = SG.game.orderedSpeakers();
    const aliveN = SG.game.alive().length;

    const orderHtml = speakers.map((p, i) =>
      '<div class="order-item' + (st.timer > 0 && i === disc.idx ? ' cur' : '') + '" style="animation-delay:' + (i * 40) + 'ms">' +
      '<span class="ord">' + (i + 1) + '</span><span class="nm">' + esc(p.name) + '</span>' +
      (st.timer > 0 && i === disc.idx ? '<span class="round-pill">' + ic('clock', 15) + esc(t('discuss_timer_turn', { name: '' })).trim() + '</span>' : '') +
      '</div>').join('');

    let timerHtml = '';
    if (st.timer > 0) {
      const cur = speakers[disc.idx] || speakers[0];
      const pct = st.timer ? Math.round(((st.timer - disc.remaining) / st.timer) * 100) : 0;
      timerHtml =
        '<div class="card"><div class="timer-wrap">' +
        '<p class="muted">' + esc(t('discuss_timer_turn', { name: cur ? cur.name : '' })) + '</p>' +
        '<div class="timer-ring" style="--p:' + pct + '"><span class="t">' + disc.remaining + '</span></div>' +
        '<div class="btn-row" style="width:100%">' +
        '<button class="btn btn-ghost btn-sm" data-act="reset">' + esc(t('discuss_reset')) + '</button>' +
        '<button class="btn btn-primary btn-sm" data-act="toggle">' + esc(disc.running ? t('discuss_pause') : t('discuss_start_timer')) + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="nextsp">' + esc(t('discuss_next_speaker')) + '</button>' +
        '</div></div></div>';
    }

    const body =
      '<div class="stack">' +
      '<div class="row-between"><span class="round-pill">' + ic('vote', 15) + esc(t('round', { n: st.round })) + '</span>' +
      '<span class="round-pill alive-count">' + ic('users', 15) + esc(t('alive', { n: aliveN })) + '</span></div>' +
      '<div class="banner">' + ic('eye', 22) + '<div class="bt"><b>' + esc(t('discuss_order')) + '</b><span>' + esc(t('discuss_hint')) + '</span></div></div>' +
      timerHtml +
      '<div class="order-grid">' + orderHtml + '</div>' +
      '</div>' +
      '<div class="actions"><button class="btn btn-primary btn-lg btn-block" data-act="vote">' + ic('vote', 22) + esc(t('discuss_to_vote')) + '</button></div>';

    const s = shell({ quit: true, onQuit: confirmQuit, title: t('discuss_title') }, body);
    s.querySelector('[data-act=vote]').onclick = () => { clearTimers(); SG.game.toVote(); go('vote'); };

    if (st.timer > 0) {
      const ring = s.querySelector('.timer-ring');
      const tEl = s.querySelector('.timer-ring .t');
      const toggleBtn = s.querySelector('[data-act=toggle]');
      function paint() {
        const pct = Math.round(((st.timer - disc.remaining) / st.timer) * 100);
        ring.style.setProperty('--p', pct); tEl.textContent = disc.remaining;
      }
      function startInterval() {
        clearTimers();
        activeInterval = setInterval(() => {
          disc.remaining--; paint();
          if (disc.remaining <= 0) { disc.running = false; clearTimers(); SG.app.haptic([40, 60, 40]); toggleBtn.textContent = t('discuss_start_timer'); }
        }, 1000);
      }
      toggleBtn.onclick = () => {
        if (disc.remaining <= 0) disc.remaining = st.timer;
        disc.running = !disc.running;
        toggleBtn.textContent = disc.running ? t('discuss_pause') : t('discuss_start_timer');
        if (disc.running) startInterval(); else clearTimers();
        paint();
      };
      s.querySelector('[data-act=reset]').onclick = () => { disc.running = false; disc.remaining = st.timer; clearTimers(); rerender(); };
      s.querySelector('[data-act=nextsp]').onclick = () => { disc.idx = (disc.idx + 1) % speakers.length; disc.running = false; disc.remaining = st.timer; clearTimers(); rerender(); };
      if (disc.running) startInterval();
    }
    return s;
  };

  /* ============================================================ VOTE */
  let voteSel = null;
  screens.vote = function () {
    const st = G(); if (!st) return go('home'), document.createElement('div');
    voteSel = null;
    const aliveP = SG.game.alive();
    const cards = aliveP.map((p) =>
      '<button class="vote-card" data-vote="' + p.id + '"><span class="av">' + esc(p.name.slice(0, 1).toUpperCase()) + '</span>' +
      '<div class="nm">' + esc(p.name) + '</div></button>').join('');
    const body =
      '<div class="stack">' +
      '<div class="row-between"><span class="round-pill">' + ic('vote', 15) + esc(t('round', { n: st.round })) + '</span>' +
      '<span class="round-pill alive-count">' + ic('users', 15) + esc(t('alive', { n: aliveP.length })) + '</span></div>' +
      '<div class="banner">' + ic('vote', 22) + '<div class="bt"><b>' + esc(t('vote_who')) + '</b><span>' + esc(t('vote_sub')) + '</span></div></div>' +
      '<div class="vote-grid">' + cards + '</div>' +
      '</div>' +
      '<div class="actions">' +
      '<button class="btn btn-primary btn-lg btn-block" data-act="confirm" disabled>' + ic('check', 22) + '<span data-slot="lbl">' + esc(t('vote_who')) + '</span></button>' +
      '<button class="btn btn-ghost btn-block" data-act="tie">' + esc(t('vote_tie')) + '</button>' +
      '</div>';
    const s = shell({ quit: true, onQuit: confirmQuit, title: t('vote_title') }, body);
    const confirmBtn = s.querySelector('[data-act=confirm]');
    const lbl = s.querySelector('[data-slot=lbl]');
    s.querySelectorAll('[data-vote]').forEach((c) => c.onclick = () => {
      s.querySelectorAll('[data-vote]').forEach((x) => x.classList.remove('sel'));
      c.classList.add('sel'); voteSel = c.dataset.vote;
      confirmBtn.disabled = false;
      const p = SG.game.byId(voteSel);
      lbl.textContent = t('vote_confirm', { name: p.name });
      SG.app.haptic(8);
    });
    confirmBtn.onclick = () => { if (!voteSel) return; SG.game.eliminate(voteSel); go('result'); };
    s.querySelector('[data-act=tie]').onclick = () => { SG.game.eliminate(null); go('result'); };
    return s;
  };

  /* ============================================================ RESULT */
  function roleLabel(role) { return role === 'spy' ? t('role_spy') : role === 'blank' ? t('role_blank') : t('role_civilian'); }
  function roleClass(role) { return role === 'spy' ? 'spy' : role === 'blank' ? 'blank' : 'civ'; }

  screens.result = function () {
    const st = G(); if (!st) return go('home'), document.createElement('div');
    let body;
    if (st.lastWasTie || !st.lastEliminated) {
      body =
        '<div class="screen pop"></div>' +
        '<div class="result-hero"><div class="hero-logo" style="width:96px;height:96px;border-radius:24px">' + ic('users', 44) + '</div>' +
        '<h2 class="title-lg" style="margin-top:18px">' + esc(t('result_no_elim')) + '</h2>' +
        '<p class="subtitle">' + esc(t('result_no_elim_sub')) + '</p></div>' +
        '<div class="actions"><button class="btn btn-primary btn-lg btn-block" data-act="next">' + ic('play', 22) + esc(t('result_next_round')) + '</button></div>';
    } else {
      const p = SG.game.byId(st.lastEliminated);
      if (!p) { go('home'); return document.createElement('div'); }
      const rc = roleClass(p.role);
      const wordLine = p.role === 'blank'
        ? '<span>' + esc(t('role_blank')) + '</span>'
        : '<span>' + esc(t('result_word_was')) + '：<b style="color:var(--text)">' + esc(p.word) + '</b></span>';
      const over = !!st.winner;
      body =
        '<div class="result-hero">' +
        '<div class="role-reveal-card" style="justify-content:center;flex-direction:column;text-align:center;padding:26px;gap:10px">' +
        '<div class="av ' + rc + '" style="width:72px;height:72px;font-size:1.8rem">' + esc(p.name.slice(0, 1).toUpperCase()) + '</div>' +
        '<h2 class="title-lg">' + esc(t('result_eliminated', { name: p.name })) + '</h2>' +
        '<span class="role-tag ' + rc + '" style="font-size:.85rem;padding:6px 16px">' + esc(roleLabel(p.role)) + '</span>' +
        '<p class="subtitle" style="margin-top:4px">' + wordLine + '</p>' +
        '</div></div>' +
        '<div class="actions"><button class="btn btn-primary btn-lg btn-block" data-act="' + (over ? 'over' : 'next') + '">' +
        (over ? ic('trophy', 22) + esc(t('result_see_winner')) : ic('play', 22) + esc(t('result_next_round'))) + '</button></div>';
    }
    const s = shell({ title: t('result_title'), right: true, cls: 'pop' }, body);
    const nx = s.querySelector('[data-act=next]'); if (nx) nx.onclick = () => { SG.game.nextRound(); go('discuss'); };
    const ov = s.querySelector('[data-act=over]'); if (ov) ov.onclick = () => { SG.game.toOver(); go('over'); };
    return s;
  };

  /* ============================================================ GAME OVER */
  screens.over = function () {
    const st = G(); if (!st) return go('home'), document.createElement('div');
    const civWin = st.winner === 'civilians';
    const list = st.players.map((p) =>
      '<div class="role-reveal-card ' + (p.eliminated ? 'out' : '') + '">' +
      '<span class="av ' + roleClass(p.role) + '">' + esc(p.name.slice(0, 1).toUpperCase()) + '</span>' +
      '<div class="info"><b>' + esc(p.name) + '</b><span>' + (p.role === 'blank' ? esc(t('role_blank')) : esc(p.word)) + '</span></div>' +
      '<span class="role-tag ' + roleClass(p.role) + '">' + esc(roleLabel(p.role)) + '</span></div>').join('');
    const body =
      '<div class="result-hero">' +
      '<div class="verdict-badge ' + (civWin ? 'civ' : 'spy') + '">' + ic('trophy', 20) + (civWin ? esc(t('over_civ_win')) : esc(t('over_spy_win'))) + '</div>' +
      '<p class="subtitle">' + esc(civWin ? t('over_civ_sub') : t('over_spy_sub')) + '</p>' +
      '<div class="words-compare">' +
      '<div class="wc civ"><small>' + esc(t('over_civ_word')) + '</small><b>' + esc(st.civilianWord) + '</b></div>' +
      '<div class="wc spy"><small>' + esc(t('over_spy_word')) + '</small><b>' + esc(st.spyWord) + '</b></div>' +
      '</div></div>' +
      '<p class="eyebrow" style="margin:6px 0 12px">' + esc(t('over_reveal_all')) + '</p>' +
      '<div class="stack-sm">' + list + '</div>' +
      '<div class="actions" style="margin-top:22px">' +
      '<button class="btn btn-primary btn-lg btn-block" data-act="again">' + ic('dice', 22) + esc(t('over_play_again')) + '</button>' +
      '<div class="btn-row"><button class="btn btn-ghost" data-act="new">' + esc(t('over_new_game')) + '</button>' +
      '<button class="btn btn-ghost" data-act="home">' + ic('home', 20) + esc(t('over_home')) + '</button></div>' +
      '</div>';
    const s = shell({ title: t('over_title'), cls: 'pop' }, body);
    confetti();
    s.querySelector('[data-act=again]').onclick = () => {
      const names = st.players.map((p) => p.name);
      const res = SG.game.create({ names: names, spyCount: st.counts.spy, blankCount: st.counts.blank, lang: st.lang, categoryId: st.categoryId || '__all', timer: st.timer });
      if (res && res.error) { toast(t(res.error), 'err'); return; }
      G().categoryId = st.categoryId || '__all'; SG.game.persist();
      go('reveal');
    };
    s.querySelector('[data-act=new]').onclick = () => { SG.game.clear(); go('setup'); };
    s.querySelector('[data-act=home]').onclick = () => { SG.game.clear(); go('home'); };
    return s;
  };

  /* ============================================================ WORD BANK */
  screens.wordbank = function () {
    const lang = SG.i18n.lang;
    const builtin = SG.wordbank.categories(lang).filter((c) => !c.custom);
    const custom = SG.wordbank.getCustom().filter((c) => c.lang === lang);

    const catRow = (c, isCustom) =>
      '<div class="cat-item" data-cat="' + esc(c.id) + '" data-custom="' + (isCustom ? 1 : 0) + '">' +
      '<span class="ci-ic">' + ic('book', 20) + '</span>' +
      '<div class="ci-tx"><b>' + esc(c.name) + (isCustom ? ' <span class="badge-custom">' + esc(t('wb_custom')) + '</span>' : '') + '</b>' +
      '<span>' + esc(t('wb_pairs', { n: (c.pairs || []).filter((p) => p[0] && p[1]).length })) + '</span></div>' +
      (isCustom ? '<button class="rm iconbtn" data-del="' + esc(c.id) + '" aria-label="' + esc(t('delete')) + '">' + ic('trash', 18) + '</button>' :
        '<span class="chev faint">' + ic('back', 16) + '</span>') + '</div>';

    const body =
      '<div class="stack">' +
      '<div class="card stack-sm">' +
      '<button class="btn btn-primary btn-block" data-act="addcat">' + ic('plus', 20) + esc(t('wb_add_cat')) + '</button>' +
      '<div class="btn-row"><button class="btn btn-ghost" data-act="import">' + ic('upload', 18) + esc(t('wb_import')) + '</button>' +
      '<button class="btn btn-ghost" data-act="template">' + ic('download', 18) + esc(t('wb_template')) + '</button></div>' +
      '</div>' +
      '<div><p class="eyebrow" style="margin:4px 0 10px">' + esc(t('wb_custom')) + '</p>' +
      (custom.length ? '<div class="stack-sm">' + custom.map((c) => catRow(c, true)).join('') + '</div>'
        : '<div class="empty-state">' + ic('book', 48) + '<p>' + esc(t('wb_custom_empty')) + '</p></div>') + '</div>' +
      '<div><p class="eyebrow" style="margin:4px 0 10px">' + esc(t('wb_builtin')) + '</p>' +
      '<div class="stack-sm">' + builtin.map((c) => catRow(c, false)).join('') + '</div></div>' +
      '</div>';

    const s = shell({ back: 'home', title: t('wb_title') }, body);
    s.querySelector('[data-act=addcat]').onclick = () => go('catEditor', { id: null });
    s.querySelector('[data-act=import]').onclick = () => go('import');
    s.querySelector('[data-act=template]').onclick = () => { SG.importer.downloadTemplate(); toast(t('toast_template'), 'ok'); };
    s.querySelectorAll('[data-del]').forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      const id = b.dataset.del; const bank = SG.wordbank.getBank(id);
      confirmDialog({ title: t('wb_delete_cat'), body: t('wb_delete_cat_sub', { name: bank ? bank.name : '' }), danger: true, confirmLabel: t('delete'),
        onConfirm: () => { SG.wordbank.deleteBank(id); toast(t('toast_deleted'), 'ok'); rerender(); } });
    });
    s.querySelectorAll('[data-cat]').forEach((row) => row.onclick = () => {
      const id = row.dataset.cat; const isCustom = row.dataset.custom === '1';
      if (isCustom) go('catEditor', { id: id });
      else viewCategory(SG.wordbank.getCategory(lang, id));
    });
    return s;
  };

  function viewCategory(cat) {
    if (!cat) return;
    const rows = cat.pairs.filter((p) => p[0] && p[1]).map((p) =>
      '<div class="pair-row"><span class="pw">' + esc(p[0]) + '</span><span class="vs">VS</span><span class="pw">' + esc(p[1]) + '</span></div>').join('');
    openSheet('<h3>' + esc(cat.name) + '</h3><p class="note" style="margin-bottom:10px">' + esc(t('wb_pairs', { n: cat.pairs.filter((p) => p[0] && p[1]).length })) + '</p>' + rows, { label: cat.name });
  }

  /* ============================================================ CATEGORY EDITOR */
  let catDraft = null;
  screens.catEditor = function (opts) {
    const editing = opts && opts.id;
    if (!catDraft || catDraft._id !== (opts.id || '__new')) {
      const bank = editing ? SG.wordbank.getBank(opts.id) : null;
      catDraft = bank
        ? { _id: bank.id, id: bank.id, name: bank.name, lang: bank.lang, pairs: bank.pairs.map((p) => [p[0], p[1]]) }
        : { _id: '__new', id: null, name: '', lang: SG.i18n.lang, pairs: [['', '']] };
    }
    if (!catDraft.pairs.length) catDraft.pairs.push(['', '']);

    const pairRows = catDraft.pairs.map((p, i) =>
      '<div class="pair-row"><input class="pw" data-pa="' + i + '" value="' + esc(p[0]) + '" aria-label="' + esc(t('wb_word_a')) + '" placeholder="' + esc(t('wb_pair_ph_a')) + '" />' +
      '<span class="vs" aria-hidden="true">VS</span>' +
      '<input class="pw" data-pb="' + i + '" value="' + esc(p[1]) + '" aria-label="' + esc(t('wb_word_b')) + '" placeholder="' + esc(t('wb_pair_ph_b')) + '" />' +
      '<button class="rm" data-rmp="' + i + '" aria-label="' + esc(t('delete')) + '">' + ic('x', 16) + '</button></div>').join('');

    const body =
      '<div class="stack">' +
      '<div class="card">' +
      '<div class="field" style="margin-bottom:14px"><label>' + esc(t('wb_cat_name')) + '</label>' +
      '<input class="input" data-act="name" value="' + esc(catDraft.name) + '" placeholder="' + esc(t('wb_cat_name')) + '" maxlength="20" /></div>' +
      '<div class="field"><label>' + esc(t('wb_cat_lang')) + '</label><div class="segmented" data-act="lang">' +
      '<button data-l="zh-TW" class="' + (catDraft.lang === 'zh-TW' ? 'active' : '') + '">中文</button>' +
      '<button data-l="en" class="' + (catDraft.lang === 'en' ? 'active' : '') + '">English</button></div></div>' +
      '</div>' +
      '<div class="card"><div class="row-between" style="margin-bottom:10px"><div class="rb-txt"><b>' + esc(t('wb_pairs_label')) + '</b><span>' + esc(t('wb_pair_hint')) + '</span></div></div>' +
      '<div class="list">' + pairRows + '</div>' +
      '<button class="btn btn-ghost btn-sm btn-block" data-act="addpair" style="margin-top:12px">' + ic('plus', 18) + esc(t('wb_add_pair')) + '</button></div>' +
      '</div>' +
      '<div class="actions"><button class="btn btn-primary btn-lg btn-block" data-act="save">' + ic('check', 22) + esc(t('wb_save_cat')) + '</button></div>';

    const s = shell({ back: 'wordbank', title: editing ? t('wb_edit_title') : t('wb_new_title') }, body);
    s.querySelector('[data-act=name]').oninput = (e) => { catDraft.name = e.target.value; };
    s.querySelectorAll('[data-act=lang] button').forEach((b) => b.onclick = () => { catDraft.lang = b.dataset.l; rerender(); });
    s.querySelectorAll('[data-pa]').forEach((inp) => inp.oninput = () => { catDraft.pairs[+inp.dataset.pa][0] = inp.value; });
    s.querySelectorAll('[data-pb]').forEach((inp) => inp.oninput = () => { catDraft.pairs[+inp.dataset.pb][1] = inp.value; });
    s.querySelectorAll('[data-rmp]').forEach((b) => b.onclick = () => { catDraft.pairs.splice(+b.dataset.rmp, 1); rerender(); });
    s.querySelector('[data-act=addpair]').onclick = () => { catDraft.pairs.push(['', '']); rerender(); };
    s.querySelector('[data-act=save]').onclick = () => {
      if (!catDraft.name.trim()) { toast(t('wb_name_required'), 'err'); return; }
      const valid = catDraft.pairs.filter((p) => String(p[0]).trim() && String(p[1]).trim());
      if (!valid.length) { toast(t('wb_need_pair'), 'err'); return; }
      SG.wordbank.saveBank({ id: catDraft.id, name: catDraft.name, lang: catDraft.lang, pairs: catDraft.pairs });
      catDraft = null; toast(t('toast_saved'), 'ok'); go('wordbank');
    };
    return s;
  };

  /* ============================================================ IMPORT */
  screens.import = function () {
    const body =
      '<div class="stack">' +
      '<div class="card" style="text-align:center;padding:28px">' + ic('upload', 44) +
      '<p class="subtitle" style="margin:12px 0 16px">' + esc(t('import_choose')) + '</p>' +
      '<button class="btn btn-primary btn-block" data-act="choose">' + ic('upload', 20) + esc(t('import_choose')) + '</button>' +
      '<input type="file" accept=".csv,.xlsx,.xls" data-act="file" aria-label="' + esc(t('import_choose')) + '" hidden />' +
      '<p class="faint" data-slot="status" style="margin-top:12px"></p></div>' +
      '<div class="card"><p class="eyebrow" style="margin-bottom:10px">' + esc(t('import_format_title')) + '</p>' +
      '<p class="note">' + esc(t('import_format_desc')) + '</p>' +
      '<p class="kbd" style="display:block;margin:10px 0;padding:10px;white-space:pre-wrap">' + esc(t('import_cols')) + '</p>' +
      '<p class="note">' + esc(t('import_example')) + '：</p>' +
      '<p class="kbd" style="display:block;margin:8px 0;padding:10px;white-space:pre-wrap">飲料, 可樂, 雪碧, zh-TW\nAnimals, Tiger, Lion, en</p>' +
      '<button class="btn btn-ghost btn-sm btn-block" data-act="template" style="margin-top:8px">' + ic('download', 18) + esc(t('wb_template')) + '</button>' +
      '</div></div>';
    const s = shell({ back: 'wordbank', title: t('import_title') }, body);
    const file = s.querySelector('[data-act=file]');
    const status = s.querySelector('[data-slot=status]');
    s.querySelector('[data-act=choose]').onclick = () => file.click();
    s.querySelector('[data-act=template]').onclick = () => { SG.importer.downloadTemplate(); toast(t('toast_template'), 'ok'); };
    file.onchange = async () => {
      const f = file.files && file.files[0]; if (!f) return;
      const isXlsx = /\.xlsx?$/i.test(f.name);
      status.textContent = isXlsx ? t('import_xlsx_loading') : t('import_loading');
      try {
        const { banks, pairs } = await SG.importer.parseFile(f, SG.i18n.lang);
        if (!banks.length) { status.textContent = ''; toast(t('import_none'), 'err'); return; }
        const saved = SG.wordbank.importBanks(banks);
        if (!saved.ok) { status.textContent = ''; toast(t('err_storage'), 'err'); return; }
        toast(t('import_success', { pairs: pairs, cats: banks.length }), 'ok');
        go('wordbank');
      } catch (err) {
        status.textContent = '';
        toast(t('import_fail', { err: (err && err.message) || err }), 'err');
      }
    };
    return s;
  };

  /* ============================================================ SETTINGS */
  screens.settings = function () {
    const body =
      '<div class="stack">' +
      '<div class="card"><p class="eyebrow" style="margin-bottom:12px">' + esc(t('set_appearance')) + '</p>' +
      '<div class="field" style="margin-bottom:14px"><label>' + esc(t('set_language')) + '</label><div class="segmented" data-act="lang">' +
      '<button data-l="zh-TW" class="' + (SG.i18n.lang === 'zh-TW' ? 'active' : '') + '">繁體中文</button>' +
      '<button data-l="en" class="' + (SG.i18n.lang === 'en' ? 'active' : '') + '">English</button></div></div>' +
      '<div class="field"><label>' + esc(t('set_theme')) + '</label><div class="segmented" data-act="theme">' +
      '<button data-th="dark" class="' + (SG.app.theme === 'dark' ? 'active' : '') + '">' + ic('moon', 17) + esc(t('theme_dark')) + '</button>' +
      '<button data-th="light" class="' + (SG.app.theme === 'light' ? 'active' : '') + '">' + ic('sun', 17) + esc(t('theme_light')) + '</button></div></div>' +
      '</div>' +
      '<div class="card"><p class="eyebrow" style="margin-bottom:6px">' + esc(t('set_gameplay')) + '</p>' +
      '<label class="row-between" style="cursor:pointer"><div class="rb-txt"><b>' + esc(t('set_haptics')) + '</b><span>' + esc(t('set_haptics_sub')) + '</span></div>' +
      '<span class="switch"><input type="checkbox" data-act="haptics" ' + (SG.app.haptics ? 'checked' : '') + ' /><span class="track"><span class="thumb"></span></span></span></label>' +
      '</div>' +
      '<div class="card"><p class="eyebrow" style="margin-bottom:10px">' + esc(t('set_data')) + '</p>' +
      '<button class="btn btn-danger btn-block" data-act="reset">' + ic('trash', 18) + esc(t('set_reset')) + '</button>' +
      '<p class="note" style="margin-top:8px">' + esc(t('set_reset_sub')) + '</p></div>' +
      '<div class="card center"><div class="hero-logo" style="width:64px;height:64px;border-radius:18px;margin-bottom:12px;animation:none">' + ic('mask', 32) + '</div>' +
      '<b>' + esc(t('appTitle')) + '</b><p class="note">' + esc(t('set_version', { v: SG.app.version })) + '</p>' +
      '<p class="note" style="margin-top:6px">' + esc(t('set_made')) + '</p></div>' +
      '</div>';
    const s = shell({ back: 'home', title: t('set_title') }, body);
    s.querySelectorAll('[data-act=lang] button').forEach((b) => b.onclick = () => { SG.app.setLang(b.dataset.l); rerender(); });
    s.querySelectorAll('[data-act=theme] button').forEach((b) => b.onclick = () => { SG.app.setTheme(b.dataset.th); rerender(); });
    s.querySelector('[data-act=haptics]').onchange = (e) => { SG.app.setHaptics(e.target.checked); };
    s.querySelector('[data-act=reset]').onclick = () => confirmDialog({
      title: t('set_reset_confirm'), body: t('set_reset_confirm_sub'), danger: true, confirmLabel: t('set_reset'),
      onConfirm: () => { SG.storage.clearAll(); SG.game.clear(); setup = null; toast(t('toast_reset'), 'ok'); setTimeout(() => location.reload(), 600); },
    });
    return s;
  };

  /* ============================================================ HOW TO */
  screens.howto = function () {
    const step = (icn, title, txt) =>
      '<div class="card card-row" style="align-items:flex-start"><span class="ci-ic" style="background:var(--accent-soft);color:var(--accent)">' + ic(icn, 22) + '</span>' +
      '<div><b>' + esc(title) + '</b><p class="note" style="margin-top:3px">' + esc(txt) + '</p></div></div>';
    const winRow = (cls, label, txt) =>
      '<div class="card-row" style="align-items:flex-start;gap:10px">' +
      '<span class="role-tag ' + cls + '" style="margin-top:2px;flex:none">' + esc(label) + '</span>' +
      '<p class="note" style="flex:1;margin:0">' + esc(txt) + '</p></div>';
    const winCard =
      '<div class="card"><div class="card-row" style="margin-bottom:14px">' +
      '<span class="ci-ic" style="background:var(--accent-soft);color:var(--accent)">' + ic('trophy', 22) + '</span>' +
      '<b style="font-size:1.05rem">' + esc(t('howto_win_title')) + '</b></div>' +
      '<div class="stack-sm">' +
      winRow('civ', t('role_civilian'), t('howto_win_civ')) +
      winRow('spy', t('role_spy'), t('howto_win_spy')) +
      winRow('blank', t('role_blank'), t('howto_win_blank')) +
      '</div>' +
      '<p class="note" style="margin-top:14px">' + esc(t('howto_win_note')) + '</p></div>';
    const body =
      '<div class="stack">' +
      '<div class="banner">' + ic('mask', 22) + '<div class="bt"><span>' + esc(t('howto_intro')) + '</span></div></div>' +
      step('eye', t('howto_s1_t'), t('howto_s1')) +
      step('users', t('howto_s2_t'), t('howto_s2')) +
      step('vote', t('howto_s3_t'), t('howto_s3')) +
      winCard +
      '<div class="banner" style="background:var(--accent-soft)">' + ic('dice', 22) + '<div class="bt"><span>' + esc(t('howto_tip')) + '</span></div></div>' +
      '</div>' +
      '<div class="actions"><button class="btn btn-primary btn-lg btn-block" data-go="setup">' + ic('play', 22) + esc(t('home_play')) + '</button></div>';
    const s = shell({ back: 'home', title: t('howto_title') }, body);
    s.querySelector('[data-go]').onclick = () => go('setup');
    return s;
  };

  /* ---------- public ---------- */
  return { go, rerender, render, toast, resumeGame, current: () => current };
})();
