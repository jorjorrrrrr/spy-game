/* i18n — Traditional Chinese (zh-TW) + English (en). Global: SG.i18n */
window.SG = window.SG || {};

SG.i18n = (function () {
  const dict = {
    'zh-TW': {
      appTitle: '誰是臥底', tagline: '找出潛伏在你身邊的臥底',
      back: '返回', next: '下一步', start: '開始', cancel: '取消', confirm: '確認',
      save: '儲存', delete: '刪除', edit: '編輯', add: '新增', done: '完成', close: '關閉',
      ok: '好', random: '隨機', optional: '選用',

      // home
      home_play: '開始新遊戲', home_play_sub: '4–15 人 · 主持人投票',
      home_wordbank: '題庫管理', home_wordbank_sub: '內建分類 · 自訂 · 匯入 xlsx/csv',
      home_settings: '設定', home_settings_sub: '語言 · 主題 · 資料',
      home_howto: '遊戲規則', home_howto_sub: '第一次玩？看這裡',
      home_resume: '繼續上一場', home_resume_sub: '有一場進行中的遊戲',

      // setup
      setup_title: '遊戲設定',
      players: '玩家', player_count: '玩家人數', add_player: '新增玩家',
      player_name_ph: '玩家 {n}', drag_hint: '留空會自動命名',
      roles_section: '角色配置',
      spies: '臥底', spy_count: '臥底人數', civilians: '平民',
      blanks: '白板', blank_count: '白板人數',
      blank_hint: '白板沒有提示詞，要靠演技矇混過關',
      composition: '本局：{civ} 平民 · {spy} 臥底{blank}',
      composition_blank: ' · {n} 白板',
      options_section: '其他選項',
      category: '題庫分類', category_random: '🎲 隨機（全部）',
      timer: '發言計時器', timer_off: '關閉', timer_secs: '{n} 秒',
      start_game: '開始遊戲',
      err_min_players: '至少需要 4 位玩家', err_max_players: '最多 15 位玩家',
      err_too_many_spies: '臥底太多了，平民必須多於臥底',
      err_no_words: '所選分類沒有題目，請改選其他分類或匯入題庫',
      err_storage: '儲存空間不足，匯入未能保存',

      // reveal
      reveal_title: '查看身份',
      reveal_pass_to: '把手機交給', reveal_tap: '點我查看你的詞',
      reveal_privacy: '確認旁邊沒有人偷看', reveal_hint_before: '輪到你時，用一句話形容你的詞',
      reveal_word_label: '你的詞', reveal_blank_word: '白板', reveal_blank_hint: '你沒有提示詞——仔細聽別人，試著矇混！',
      reveal_word_hint: '別說出這個詞，用一句話描述它', reveal_category: '分類：{c}',
      reveal_got_it: '我記住了，傳給下一位', reveal_progress: '{x} / {n} 已查看',
      reveal_start_discuss: '全員看完，開始形容', reveal_seen: '✓ 已查看',

      // discuss
      discuss_title: '形容 & 討論', round: '第 {n} 回合', alive: '{n} 位存活',
      discuss_order: '發言順序', discuss_hint: '依序用「一句話」形容自己的詞，不能直接說出來。聽完所有人後開始投票。',
      discuss_timer_turn: '輪到：{name}', discuss_start_timer: '開始計時', discuss_next_speaker: '下一位',
      discuss_pause: '暫停', discuss_resume: '繼續', discuss_reset: '重設',
      discuss_to_vote: '進入投票', discuss_skip: '跳過計時',

      // vote
      vote_title: '主持人投票', vote_sub: '統計全場票數，點選「得票最高」的玩家淘汰。',
      vote_who: '誰被票出局？', vote_confirm: '確認淘汰 {name}',
      vote_tie: '平手 — 本回合不淘汰', vote_pick_first: '先選一位玩家',

      // result
      result_title: '回合結果',
      result_eliminated: '{name} 被淘汰', result_identity: '身份揭曉',
      result_no_elim: '本回合無人淘汰', result_no_elim_sub: '遊戲繼續，進入下一回合',
      result_word_was: '他的詞是', result_next_round: '進入下一回合', result_see_winner: '查看結果',

      // roles
      role_spy: '臥底', role_civilian: '平民', role_blank: '白板',

      // game over
      over_title: '遊戲結束',
      over_civ_win: '平民獲勝！', over_civ_sub: '臥底已被揪出 🎉',
      over_spy_win: '臥底獲勝！', over_spy_sub: '臥底成功生存到最後 😎',
      over_words: '本局詞語', over_civ_word: '平民詞', over_spy_word: '臥底詞',
      over_reveal_all: '全員身份', over_play_again: '再玩一局（同一批玩家）',
      over_new_game: '重新設定', over_home: '回首頁',

      // wordbank
      wb_title: '題庫管理',
      wb_actions: '新增題庫', wb_add_cat: '手動新增分類', wb_import: '匯入 xlsx / csv', wb_template: '下載範本 (csv)',
      wb_builtin: '內建題庫', wb_custom: '自訂題庫', wb_pairs: '{n} 組詞',
      wb_lang_label: '語言：{l}', wb_custom_empty: '尚無自訂題庫。手動新增或匯入檔案。',
      wb_view: '查看 / 編輯', wb_delete_cat: '刪除此分類？', wb_delete_cat_sub: '「{name}」將被永久刪除。',
      wb_cat_name: '分類名稱', wb_cat_lang: '分類語言', wb_word_a: '詞 A（平民詞）', wb_word_b: '詞 B（臥底詞）',
      wb_pairs_label: '詞語配對', wb_add_pair: '新增一組', wb_pair_ph_a: '例如：可樂', wb_pair_ph_b: '例如：雪碧',
      wb_pair_hint: '每組填兩個「相似但不同」的詞', wb_save_cat: '儲存分類', wb_name_required: '請輸入分類名稱',
      wb_need_pair: '至少需要一組完整的詞', wb_edit_title: '編輯分類', wb_new_title: '新增分類',

      // import
      import_title: '匯入題庫', import_choose: '選擇 .xlsx 或 .csv 檔案',
      import_format_title: '檔案格式', import_format_desc: '第一列為標題，欄位順序：',
      import_cols: '分類, 詞A, 詞B, 語言(選填)',
      import_example: '範例', import_loading: '解析中…',
      import_success: '已匯入 {pairs} 組詞，共 {cats} 個分類', import_none: '檔案中找不到有效的資料',
      import_fail: '匯入失敗：{err}', import_xlsx_loading: '載入 xlsx 解析器…',

      // settings
      set_title: '設定', set_appearance: '外觀', set_language: '語言', set_theme: '主題',
      theme_dark: '夜晚', theme_light: '早晨',
      set_gameplay: '遊戲', set_haptics: '震動回饋', set_haptics_sub: '查看身份／投票時輕震',
      set_data: '資料', set_reset: '清除所有資料', set_reset_sub: '刪除自訂題庫、設定與進度',
      set_reset_confirm: '確定要清除全部資料嗎？', set_reset_confirm_sub: '此動作無法復原。',
      set_about: '關於', set_version: '版本 {v}',
      set_made: '純離線 · 開源 · 可安裝到主畫面',

      // howto
      howto_title: '怎麼玩',
      howto_intro: '大多數人是「平民」，拿到同一個詞；少數「臥底」拿到一個相似但不同的詞。沒有人知道自己是哪一邊！',
      howto_s1_t: '1 · 查看身份', howto_s1: '手機輪流傳給每位玩家，偷偷看自己的詞。白板則沒有詞。',
      howto_s2_t: '2 · 輪流形容', howto_s2: '依發言順序，每人用「一句話」形容自己的詞，不能直接說出來。',
      howto_s3_t: '3 · 主持人投票', howto_s3: '討論後大家投票，主持人在手機上點選得票最高者淘汰，並揭曉其身份。',
      howto_s4_t: '4 · 勝負', howto_s4: '揪出所有臥底→平民勝；臥底活到與平民人數相等→臥底勝。',
      howto_win_title: '勝負條件',
      howto_win_civ: '所有臥底都被票出局，平民方立刻獲勝。',
      howto_win_spy: '只要存活的臥底人數 ≥ 存活的非臥底（平民＋白板）人數，臥底方獲勝。例如場上剩 1 臥底＋1 平民時，臥底就贏了。',
      howto_win_blank: '白板屬於平民陣營：沒有提示詞，目標是混過去並幫忙揪出臥底。',
      howto_win_note: '每回合由主持人淘汰得票最高者；若臥底還沒被抓完，就進入下一回合繼續。',
      howto_tip: '小撇步：形容詞別太精準（會暴露），也別太模糊（會被當臥底）。',

      // toasts / misc
      toast_saved: '已儲存', toast_deleted: '已刪除', toast_imported: '匯入成功',
      toast_copied: '已複製', toast_reset: '資料已清除', toast_template: '範本已下載',
      resume_discarded: '已捨棄進行中的遊戲',
      confirm_quit: '離開遊戲？目前進度會遺失。', confirm_quit_yes: '離開', stay: '留下',
    },

    en: {
      appTitle: 'Who is the Spy', tagline: 'Find the spy hiding among you',
      back: 'Back', next: 'Next', start: 'Start', cancel: 'Cancel', confirm: 'Confirm',
      save: 'Save', delete: 'Delete', edit: 'Edit', add: 'Add', done: 'Done', close: 'Close',
      ok: 'OK', random: 'Random', optional: 'optional',

      home_play: 'New Game', home_play_sub: '4–15 players · host voting',
      home_wordbank: 'Word Banks', home_wordbank_sub: 'Built-in · custom · import xlsx/csv',
      home_settings: 'Settings', home_settings_sub: 'Language · theme · data',
      home_howto: 'How to Play', home_howto_sub: 'First time? Start here',
      home_resume: 'Resume Game', home_resume_sub: 'A game is in progress',

      setup_title: 'Game Setup',
      players: 'Players', player_count: 'Number of players', add_player: 'Add player',
      player_name_ph: 'Player {n}', drag_hint: 'Leave blank to auto-name',
      roles_section: 'Roles',
      spies: 'Spies', spy_count: 'Number of spies', civilians: 'Civilians',
      blanks: 'Blanks', blank_count: 'Number of blanks',
      blank_hint: 'A blank gets no word and must bluff their way through',
      composition: 'This game: {civ} civilians · {spy} spies{blank}',
      composition_blank: ' · {n} blanks',
      options_section: 'Options',
      category: 'Word category', category_random: '🎲 Random (all)',
      timer: 'Speaking timer', timer_off: 'Off', timer_secs: '{n}s',
      start_game: 'Start Game',
      err_min_players: 'Need at least 4 players', err_max_players: 'Max 15 players',
      err_too_many_spies: 'Too many spies — civilians must outnumber spies',
      err_no_words: 'No words in this category. Pick another or import a word bank.',
      err_storage: 'Storage is full — the import could not be saved',

      reveal_title: 'Reveal Roles',
      reveal_pass_to: 'Pass the phone to', reveal_tap: 'Tap to see your word',
      reveal_privacy: 'Make sure nobody else can see', reveal_hint_before: "Describe your word in one sentence on your turn",
      reveal_word_label: 'Your word', reveal_blank_word: 'BLANK', reveal_blank_hint: 'You have no word — listen closely and blend in!',
      reveal_word_hint: "Don't say it out loud — describe it in one line", reveal_category: 'Category: {c}',
      reveal_got_it: 'Got it — pass to next', reveal_progress: '{x} / {n} seen',
      reveal_start_discuss: 'Everyone ready — start describing', reveal_seen: '✓ Seen',

      discuss_title: 'Describe & Discuss', round: 'Round {n}', alive: '{n} alive',
      discuss_order: 'Speaking order', discuss_hint: 'In order, describe your word in ONE sentence without saying it. Then move to voting.',
      discuss_timer_turn: 'Up: {name}', discuss_start_timer: 'Start timer', discuss_next_speaker: 'Next',
      discuss_pause: 'Pause', discuss_resume: 'Resume', discuss_reset: 'Reset',
      discuss_to_vote: 'Go to Vote', discuss_skip: 'Skip timer',

      vote_title: 'Host Voting', vote_sub: 'Tally everyone\'s votes, then tap the player with the most votes to eliminate.',
      vote_who: 'Who is voted out?', vote_confirm: 'Eliminate {name}',
      vote_tie: 'Tie — no elimination', vote_pick_first: 'Pick a player first',

      result_title: 'Round Result',
      result_eliminated: '{name} is eliminated', result_identity: 'Identity revealed',
      result_no_elim: 'No one eliminated', result_no_elim_sub: 'The game continues to the next round',
      result_word_was: 'Their word was', result_next_round: 'Next round', result_see_winner: 'See result',

      role_spy: 'Spy', role_civilian: 'Civilian', role_blank: 'Blank',

      over_title: 'Game Over',
      over_civ_win: 'Civilians Win!', over_civ_sub: 'The spies were caught 🎉',
      over_spy_win: 'Spies Win!', over_spy_sub: 'The spies survived to the end 😎',
      over_words: 'The words', over_civ_word: 'Civilian word', over_spy_word: 'Spy word',
      over_reveal_all: 'Everyone', over_play_again: 'Play again (same players)',
      over_new_game: 'New setup', over_home: 'Home',

      wb_title: 'Word Banks',
      wb_actions: 'Add words', wb_add_cat: 'Add category manually', wb_import: 'Import xlsx / csv', wb_template: 'Download template (csv)',
      wb_builtin: 'Built-in', wb_custom: 'Custom', wb_pairs: '{n} pairs',
      wb_lang_label: 'Language: {l}', wb_custom_empty: 'No custom word banks yet. Add one or import a file.',
      wb_view: 'View / edit', wb_delete_cat: 'Delete this category?', wb_delete_cat_sub: '“{name}” will be permanently removed.',
      wb_cat_name: 'Category name', wb_cat_lang: 'Category language', wb_word_a: 'Word A (civilian)', wb_word_b: 'Word B (spy)',
      wb_pairs_label: 'Word pairs', wb_add_pair: 'Add a pair', wb_pair_ph_a: 'e.g. Coke', wb_pair_ph_b: 'e.g. Sprite',
      wb_pair_hint: 'Each pair: two similar-but-different words', wb_save_cat: 'Save category', wb_name_required: 'Enter a category name',
      wb_need_pair: 'Add at least one complete pair', wb_edit_title: 'Edit category', wb_new_title: 'New category',

      import_title: 'Import Words', import_choose: 'Choose a .xlsx or .csv file',
      import_format_title: 'File format', import_format_desc: 'First row is a header. Column order:',
      import_cols: 'category, wordA, wordB, language(optional)',
      import_example: 'Example', import_loading: 'Parsing…',
      import_success: 'Imported {pairs} pairs across {cats} categories', import_none: 'No valid rows found in the file',
      import_fail: 'Import failed: {err}', import_xlsx_loading: 'Loading xlsx parser…',

      set_title: 'Settings', set_appearance: 'Appearance', set_language: 'Language', set_theme: 'Theme',
      theme_dark: 'Night', theme_light: 'Morning',
      set_gameplay: 'Gameplay', set_haptics: 'Haptic feedback', set_haptics_sub: 'Subtle buzz on reveal / vote',
      set_data: 'Data', set_reset: 'Clear all data', set_reset_sub: 'Removes custom banks, settings & progress',
      set_reset_confirm: 'Clear all data?', set_reset_confirm_sub: 'This cannot be undone.',
      set_about: 'About', set_version: 'Version {v}',
      set_made: 'Fully offline · open source · installable',

      howto_title: 'How to Play',
      howto_intro: 'Most players are “civilians” and get the same word. A few “spies” get a similar but different word. Nobody is told which side they are on!',
      howto_s1_t: '1 · Reveal', howto_s1: 'Pass the phone around so each player secretly sees their word. A blank gets no word.',
      howto_s2_t: '2 · Describe', howto_s2: 'In speaking order, each player describes their word in ONE sentence, without saying it.',
      howto_s3_t: '3 · Host vote', howto_s3: 'After discussion everyone votes. The host taps the most-voted player to eliminate and reveal their role.',
      howto_s4_t: '4 · Winning', howto_s4: 'Catch every spy → civilians win. Spies survive until they equal the civilians → spies win.',
      howto_win_title: 'Winning & Losing',
      howto_win_civ: 'Once every spy has been voted out, the civilians win immediately.',
      howto_win_spy: 'As soon as the surviving spies are no fewer than the surviving non-spies (civilians + blanks), the spies win. Example: with 1 spy and 1 civilian left, the spies win.',
      howto_win_blank: 'Blanks are on the civilians\' side: they get no word and try to blend in while helping catch the spies.',
      howto_win_note: 'Each round the host eliminates the most-voted player; if any spy remains, another round begins.',
      howto_tip: 'Tip: don\'t describe too precisely (you\'ll expose yourself) or too vaguely (you\'ll look like the spy).',

      toast_saved: 'Saved', toast_deleted: 'Deleted', toast_imported: 'Imported',
      toast_copied: 'Copied', toast_reset: 'Data cleared', toast_template: 'Template downloaded',
      resume_discarded: 'Game in progress discarded',
      confirm_quit: 'Quit the game? Current progress will be lost.', confirm_quit_yes: 'Quit', stay: 'Stay',
    },
  };

  let current = 'zh-TW';

  function t(key, params) {
    const table = dict[current] || dict['zh-TW'];
    let s = (table[key] != null) ? table[key] : (dict['zh-TW'][key] != null ? dict['zh-TW'][key] : key);
    if (params) for (const k in params) s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), params[k]);
    return s;
  }

  return {
    t,
    get lang() { return current; },
    set(lang) {
      if (dict[lang]) current = lang;
      document.documentElement.setAttribute('lang', current === 'zh-TW' ? 'zh-Hant' : 'en');
      return current;
    },
    langs: ['zh-TW', 'en'],
    labelOf: { 'zh-TW': '繁體中文', en: 'English' },
  };
})();
