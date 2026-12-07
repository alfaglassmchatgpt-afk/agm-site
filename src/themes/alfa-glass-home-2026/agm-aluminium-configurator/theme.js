/* Use the same preference keys as the site's shared theme layer. */
(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'alfaglass-theme-mode';
  const legacyKey = 'alfaglass-home-theme';
  const media = matchMedia('(prefers-color-scheme: dark)');
  const read = name => { try { return localStorage.getItem(name); } catch (_) { return null; } };
  function savedMode() {
    const mode = read(key);
    if (['light', 'dark', 'system'].includes(mode)) return mode;
    const legacy = read(legacyKey);
    return ['light', 'dark'].includes(legacy) ? legacy : 'system';
  }
  let mode = savedMode();
  function apply() {
    const resolved = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode;
    root.dataset.theme = resolved;
    root.dataset.themeMode = mode;
    root.style.colorScheme = resolved;
    document.body?.classList.toggle('dark', resolved === 'dark');
    const button = document.getElementById('theme');
    if (button) {
      button.setAttribute('aria-pressed', String(resolved === 'dark'));
      button.setAttribute('aria-label', resolved === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
    }
  }
  const style = document.createElement('style');
  style.textContent = 'html[data-theme=dark]{--bg:#0c1820;--card:#13242e;--ink:#e6f1f5;--muted:#9cb0bc;--line:#2a404e;--blue:#6ac9e7;--soft:#1c3442;--warn:#ecc689;--warnbg:#322c23;--stage:#dce5e7}#quote-drawer,#quote-checkout{background:var(--card);color:var(--ink);border-color:var(--line)}#quote-drawer button,#quote-checkout button,#quote-checkout input,#quote-checkout textarea,#quote-checkout select,#quote-checkout .quote-order{background:var(--soft);color:var(--ink);border-color:var(--line)}#quote-drawer a,#quote-checkout a,#quote-drawer summary{color:var(--blue)}';
  style.textContent += "body.framed-mirror-mode #quote-drawer,body.framed-mirror-mode #quote-checkout{background:var(--card);color:var(--ink);border-color:var(--line)}body.framed-mirror-mode #quote-drawer button,body.framed-mirror-mode #quote-checkout button,body.framed-mirror-mode #quote-drawer nav a,body.framed-mirror-mode #quote-checkout .quote-order,body.framed-mirror-mode #quote-checkout input:not([type=checkbox]),body.framed-mirror-mode #quote-checkout textarea,body.framed-mirror-mode #quote-checkout select{background:var(--soft);color:var(--ink);border-color:var(--muted)}body.framed-mirror-mode #quote-drawer a,body.framed-mirror-mode #quote-checkout a,body.framed-mirror-mode #quote-drawer summary,body.framed-mirror-mode #quote-checkout summary{color:var(--blue)}body.framed-mirror-mode #quote-drawer .quote-actions button:first-child,body.framed-mirror-mode #quote-checkout button[type=submit]{background:var(--blue);color:var(--bg);border-color:var(--blue)}body.framed-mirror-mode #quote-checkout input::placeholder,body.framed-mirror-mode #quote-checkout textarea::placeholder{color:var(--muted);opacity:1}body.framed-mirror-mode #quote-drawer .quote-error{color:var(--warn)}body.framed-mirror-mode #quote-drawer button:focus-visible,body.framed-mirror-mode #quote-checkout :is(button,input,textarea,select,a):focus-visible{outline:2px solid var(--blue);outline-offset:3px}";
  document.head.append(style);
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme');
    if (button) button.addEventListener('click', event => {
      event.preventDefault();event.stopImmediatePropagation();
      mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, mode); localStorage.setItem(legacyKey, mode); } catch (_) {}
      apply();
    }, true);
    apply();
  }, { once: true });
  const refresh = () => { mode = savedMode(); apply(); };
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === legacyKey || event.key === null) refresh();
  });
  const systemChanged = () => { if (mode === 'system') apply(); };
  if (media.addEventListener) media.addEventListener('change', systemChanged);
  else media.addListener(systemChanged);
})();
