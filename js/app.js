/* App bootstrap: theme, language, haptics, service worker. Global: SG.app */
window.SG = window.SG || {};

SG.app = (function () {
  const S = SG.storage;
  const VERSION = '1.0.0';
  const META = { dark: '#07071a', light: '#fff4ea' };

  let theme = 'dark';
  let haptics = true;

  function applyTheme(tm) {
    theme = (tm === 'light') ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', META[theme]);
  }
  function setTheme(tm) { applyTheme(tm); S.set('theme', theme); }
  function toggleTheme() { setTheme(theme === 'dark' ? 'light' : 'dark'); }

  function setLang(lang) { SG.i18n.set(lang); S.set('lang', SG.i18n.lang); }

  function setHaptics(on) { haptics = !!on; S.set('haptics', haptics); }
  function haptic(pattern) { try { if (haptics && navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} }

  function detectLang() {
    const saved = S.get('lang', null);
    if (saved) return saved;
    const nav = (navigator.language || 'en').toLowerCase();
    return nav.indexOf('zh') === 0 ? 'zh-TW' : 'en';
  }
  function detectTheme() {
    const saved = S.get('theme', null);
    if (saved) return saved;
    try { if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) return 'light'; } catch (e) {}
    return 'dark';
  }

  function init() {
    haptics = S.get('haptics', true);
    SG.i18n.set(detectLang());
    applyTheme(detectTheme());
    SG.ui.go('home');

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(() => {});
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    version: VERSION,
    get theme() { return theme; },
    get haptics() { return haptics; },
    setTheme, toggleTheme, setLang, setHaptics, haptic,
  };
})();
