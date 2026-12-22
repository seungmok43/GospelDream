/* 꿈꾸는 교리문답 site — reader-selectable themes (2026-12-22).
 * Data: window.KKD_THEMES (assets/themes-data.js, generated from themes.json). The key list is the ONLY allowlist:
 * a value from localStorage or from user_metadata.kkd_theme is used only if it is one of these keys.
 * Choice is kept in localStorage 'kkd_theme' and, for members, in Supabase user_metadata.kkd_theme.
 * All text is set with textContent (via FWLAuth.h); nothing from metadata reaches innerHTML or a URL.
 * Exposes window.KKDTheme = { list, clean, current, apply, picker }. */
(function () {
  'use strict';
  var LIST = Array.isArray(window.KKD_THEMES) ? window.KKD_THEMES : [];
  var KEYS = LIST.map(function (t) { return t.key; });
  var DEF = KEYS[0] || 'almond';
  var html = document.documentElement;
  var A = window.FWLAuth;
  var ASSETS = ((A && A.root) || '') + 'assets/';

  function clean(t) { return typeof t === 'string' && KEYS.indexOf(t) >= 0 ? t : null; }
  function current() { return clean(html.getAttribute('data-theme')) || DEF; }
  function apply(t) {
    t = clean(t); if (!t) return;
    html.setAttribute('data-theme', t);
    try { localStorage.setItem('kkd_theme', t); } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll('input[data-kkd-theme]'), function (i) { i.checked = i.value === t; });
  }

  // element builder (same as FWLAuth.h when present)
  var h = (A && A.h) || function (tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k]; if (v == null || v === false) continue;
      if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null) continue; el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }
    return el;
  };

  var seq = 0;
  // 4 cards (thumbnail, title, artist, 2–3 sentence description). opt.onPick(key) runs on change;
  // opt.preview (default true) applies the theme on this device at once.
  function picker(opt) {
    opt = opt || {};
    var name = 'kkdtp' + (++seq), box = h('fieldset', { class: 'tpicker' }, h('legend', { text: opt.legend || '나의 테마 고르기' }));
    if (opt.hint) box.appendChild(h('p', { class: 'small', text: opt.hint }));
    var grid = h('div', { class: 'tgrid' }), start = clean(opt.value) || current();
    LIST.forEach(function (t) {
      var id = name + '-' + t.key;
      var inp = h('input', { type: 'radio', name: name, id: id, value: t.key, 'data-kkd-theme': '' });
      inp.checked = t.key === start;
      inp.addEventListener('change', function () {
        if (!inp.checked) return;
        if (opt.preview !== false) apply(t.key);
        if (opt.onPick) opt.onPick(t.key);
      });
      grid.appendChild(h('label', { class: 'tcard', for: id }, inp,
        h('img', { src: ASSETS + t.thumb, alt: '', width: '360', height: '203', loading: 'lazy', decoding: 'async' }),
        h('span', { class: 'tt', text: t.title }), h('span', { class: 'ta', text: t.artist }), h('span', { class: 'td', text: t.desc })));
    });
    box.appendChild(grid);
    box.value = function () { var c = box.querySelector('input:checked'); return clean(c && c.value) || DEF; };
    return box;
  }

  // footer: quick preview for visitors who are not logged in (this device only)
  function paintSwitch() {
    var loggedIn = !!(A && A.user && A.user());
    Array.prototype.forEach.call(document.querySelectorAll('[data-theme-switch]'), function (box) {
      box.textContent = '';
      if (loggedIn) { box.appendChild(h('p', { class: 'small' }, '테마는 ', h('a', { href: ((A && A.root) || '') + 'account/#theme', text: '내 정보' }), '에서 바꿉니다.')); return; }
      box.appendChild(h('span', { class: 'tl', text: '테마 ' }));
      LIST.forEach(function (t) {
        box.appendChild(h('button', { type: 'button', class: 'tbtn', 'aria-pressed': t.key === current() ? 'true' : 'false', text: t.title,
          onclick: function () { apply(t.key); paintSwitch(); } }));
      });
    });
  }

  // members: the saved choice on the account wins after login
  function sync() {
    var u = A && A.user && A.user();
    var m = u && u.user_metadata && clean(u.user_metadata.kkd_theme);
    if (m && m !== current()) apply(m);
    paintSwitch();
  }

  window.KKDTheme = { list: LIST, clean: clean, current: current, apply: apply, picker: picker };
  if (A) { A.ready.then(sync); A.onChange(sync); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paintSwitch); else paintSwitch();
})();
