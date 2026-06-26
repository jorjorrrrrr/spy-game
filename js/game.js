/* Core game state machine & logic. Global: SG.game
   Roles: 'civilian' (majority), 'spy' (minority, similar word), 'blank' (no word, civilian-aligned).
   Win: all spies out -> civilians win; spies >= non-spies alive -> spies win. */
window.SG = window.SG || {};

SG.game = (function () {
  const S = SG.storage;
  const SAVE_KEY = 'currentGame';
  let state = null;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function persist() { if (state) S.set(SAVE_KEY, state); }
  function get() { return state; }

  /* config: { names:[], spyCount, blankCount, lang, categoryId, timer } -> state | {error} */
  function create(config) {
    const n = config.names.length;
    const spy = Math.max(0, config.spyCount | 0);
    const blank = Math.max(0, config.blankCount | 0);
    const civ = n - spy - blank;
    if (n < 4) return { error: 'err_min_players' };
    if (n > 15) return { error: 'err_max_players' };
    if (spy < 1 || civ < 1 || spy >= civ + blank) return { error: 'err_too_many_spies' };

    const pair = SG.wordbank.randomPair(config.lang, config.categoryId);
    if (!pair) return { error: 'err_no_words' };

    // randomly decide which side of the pair is the civilian word
    const flip = Math.random() < 0.5;
    const civilianWord = flip ? pair.wordA : pair.wordB;
    const spyWord = flip ? pair.wordB : pair.wordA;

    const roles = [];
    for (let i = 0; i < civ; i++) roles.push('civilian');
    for (let i = 0; i < spy; i++) roles.push('spy');
    for (let i = 0; i < blank; i++) roles.push('blank');
    const shuffledRoles = shuffle(roles);

    const players = config.names.map((nm, i) => {
      const role = shuffledRoles[i];
      return {
        id: 'p' + i,
        name: (String(nm || '').trim()) || ('#' + (i + 1)),
        role,
        word: role === 'spy' ? spyWord : (role === 'blank' ? null : civilianWord),
        alive: true,
        eliminated: false,
      };
    });

    state = {
      phase: 'reveal',
      lang: config.lang,
      category: pair.category,
      civilianWord, spyWord,
      counts: { civ, spy, blank, n },
      players,
      round: 1,
      revealIndex: 0,
      speakingOrder: shuffle(players.map((p) => p.id)),
      lastEliminated: null,
      lastWasTie: false,
      winner: null,
      timer: config.timer | 0,
    };
    persist();
    return state;
  }

  /* ---- reveal phase (pass the phone, seat order) ---- */
  function revealCurrent() { return state.players[state.revealIndex] || null; }
  function revealAdvance() {
    state.revealIndex++;
    persist();
    return state.revealIndex >= state.players.length;
  }
  function revealDone() { return state.revealIndex >= state.players.length; }

  /* ---- phase transitions ---- */
  function toDiscuss() {
    state.phase = 'discuss';
    state.speakingOrder = shuffle(alive().map((p) => p.id));
    persist();
  }
  function toVote() { state.phase = 'vote'; persist(); }

  /* ---- voting / elimination ---- */
  function eliminate(playerId) {
    if (!playerId) { // tie / no elimination
      state.lastEliminated = null;
      state.lastWasTie = true;
    } else {
      const p = byId(playerId);
      if (!p) { // invalid id -> treat as no elimination instead of corrupting state
        state.lastEliminated = null; state.lastWasTie = true; state.phase = 'result'; persist(); return;
      }
      p.alive = false; p.eliminated = true;
      state.lastEliminated = playerId;
      state.lastWasTie = false;
      state.winner = checkWinner();
    }
    state.phase = 'result';
    persist();
  }

  function nextRound() {
    state.round++;
    state.phase = 'discuss';
    state.speakingOrder = shuffle(alive().map((p) => p.id));
    persist();
  }
  function toOver() { state.phase = 'over'; persist(); }

  /* ---- helpers ---- */
  function byId(id) { return state.players.find((p) => p.id === id); }
  function alive() { return state.players.filter((p) => p.alive); }
  function spiesAlive() { return alive().filter((p) => p.role === 'spy').length; }
  function othersAlive() { return alive().filter((p) => p.role !== 'spy').length; }
  function checkWinner() {
    if (spiesAlive() === 0) return 'civilians';
    if (spiesAlive() >= othersAlive()) return 'spies';
    return null;
  }
  function orderedSpeakers() { return state.speakingOrder.map(byId).filter(Boolean); }

  /* ---- persistence / resume ---- */
  function clear() { state = null; S.remove(SAVE_KEY); }
  function hasSaved() {
    const s = S.get(SAVE_KEY, null);
    return s && s.phase && s.phase !== 'over' && s.players && s.players.length >= 4 ? s : null;
  }
  function restore() { const s = hasSaved(); if (s) { state = s; } return state; }

  return {
    create, get, persist,
    revealCurrent, revealAdvance, revealDone,
    toDiscuss, toVote, eliminate, nextRound, toOver,
    byId, alive, spiesAlive, othersAlive, checkWinner, orderedSpeakers,
    clear, hasSaved, restore, shuffle,
  };
})();
