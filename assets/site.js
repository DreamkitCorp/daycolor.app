/* 공통: 언어(ko/en)·테마·앱 안 보기 (2026-12-02)
 *  ?lang=ko|en   언어 고정 (없으면 기기 언어, 한국어가 아니면 영어)
 *  ?theme=dark|light  앱이 다크 모드 설정을 알려 줄 때
 *  ?app=1        앱 안 사파리 화면 — 머리줄(홈 링크)을 숨긴다
 * 글은 각 페이지의 window.I18N = { ko: {...}, en: {...} } 에서 data-i18n 키로 넣는다 (textContent 만).
 */
(function () {
  var q = new URLSearchParams(location.search);
  var root = document.documentElement;
  var theme = q.get('theme');
  if (theme === 'dark' || theme === 'light') root.setAttribute('data-theme', theme);
  if (q.get('app') === '1') root.classList.add('in-app');

  function pickLang() {
    var forced = q.get('lang');
    if (forced === 'ko' || forced === 'en') return forced;
    try { var saved = localStorage.getItem('site-lang'); if (saved === 'ko' || saved === 'en') return saved; } catch (e) {}
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
    return nav.toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en';
  }

  var lang = pickLang();
  window.SITE_LANG = lang;

  function apply() {
    var dict = (window.I18N || {})[lang] || {};
    root.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = dict[el.getAttribute('data-i18n')];
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var v = dict[el.getAttribute('data-i18n-aria')];
      if (v != null) el.setAttribute('aria-label', v);
    });
    if (dict._title) document.title = dict._title;
    /* 같은 언어로 하위 페이지를 열도록 */
    document.querySelectorAll('a[data-keep-lang]').forEach(function (a) {
      var u = new URL(a.getAttribute('href'), location.href);
      u.searchParams.set('lang', lang);
      if (root.classList.contains('in-app')) u.searchParams.set('app', '1');
      if (theme) u.searchParams.set('theme', theme);
      a.href = u.pathname + u.search;
    });
    var btn = document.querySelector('.lang-btn');
    if (btn) btn.textContent = lang === 'ko' ? 'English' : '한국어';
    document.dispatchEvent(new CustomEvent('site-lang', { detail: lang }));
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.lang-btn');
    if (btn) btn.addEventListener('click', function () {
      lang = lang === 'ko' ? 'en' : 'ko';
      window.SITE_LANG = lang;
      try { localStorage.setItem('site-lang', lang); } catch (e) {}
      apply();
    });
    var y = document.querySelector('[data-year]');
    if (y) y.textContent = String(new Date().getFullYear());
    apply();
  });
})();
