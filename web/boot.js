// Apply the language before paint; boot-theme.js owns the theme.
// i18n.js replaces lfT. Boot must still render the right language if that
// script fails to load.
(() => {
  const root = document.documentElement;
  // English is the default interface language; Chinese is an explicit choice.
  let lang = 'en';
  try {
    lang = localStorage.getItem('loopforge.lang') === 'zh' ? 'zh' : 'en';
  } catch (_) { /* Restricted storage still permits the default interface. */ }
  root.dataset.lang = lang;
  root.lang = lang === 'zh' ? 'zh-CN' : 'en';
  const t = (zh, en) => (lang === 'zh' || en === undefined ? zh : en);
  window.lfT = window.lfT || t;
  try {
    if (sessionStorage.getItem('loopforge.lang.motion') === 'in') {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) sessionStorage.removeItem('loopforge.lang.motion');
      else root.classList.add('lang-enter');
    }
  } catch (_) { /* Enter animation is optional when storage is blocked. */ }
})();
