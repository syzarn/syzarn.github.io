/* Helpers shared by the terminal, the GUI and the workbench. */
(function () {
  'use strict';

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Themes and fonts are body classes (see style.css). The choice is stored, so it
  // carries between the terminal and the GUI.
  const THEMES = ['matrix', 'catppuccin', 'nord', 'dracula', 'gruvbox', 'cyberpunk', 'amber', 'monokai', 'light'];
  const FONTS = ['tx02', 'jetbrains', 'cartograph', 'system'];
  const FONT_ALIASES = { 'tx-02': 'tx02' };

  function setBodyClass(prefix, name) {
    document.body.className = document.body.className.replace(new RegExp(`${prefix}-[a-z0-9-]+`, 'g'), '');
    document.body.classList.add(`${prefix}-${name}`);
  }

  function remember(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) { }
  }

  function recall(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  // both return false and change nothing for an unknown name
  function applyTheme(name) {
    if (!THEMES.includes(name)) return false;
    setBodyClass('theme', name);
    remember('syzarn_theme', name);
    return true;
  }

  function applyFont(name) {
    const font = FONT_ALIASES[name] || name;
    if (!FONTS.includes(font)) return false;
    setBodyClass('font', font);
    remember('syzarn_font', name);
    return true;
  }

  const savedTheme = () => recall('syzarn_theme');
  const savedFont = () => {
    const name = recall('syzarn_font');
    return FONT_ALIASES[name] || name;
  };

  window.SiteCommon = { escapeHTML, THEMES, FONTS, applyTheme, applyFont, savedTheme, savedFont };
})();
