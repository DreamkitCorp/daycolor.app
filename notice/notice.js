/*
 * 데이컬러 공지사항 — 웍스 어드민(works.dreamkit.me/daycolor/admin)에서 게시한 공지를 읽어 보여 준다 (2026-12-02).
 * 앱 더보기 '공지사항'이 이 페이지(/notice/?lang=ko&theme=dark&app=1)를 연다. 공지를 고치면 1분 안에 바뀐다.
 * 글은 textContent 로만 넣는다 (HTML 을 해석하지 않음). https:// 주소만 링크로 바꾼다.
 * ?demo=1 은 디자인 확인용 예시 공지.
 */
(function () {
  var API = 'https://works.dreamkit.me/api/public/notices';
  var PROJECT = 'daycolor';
  var root = document.getElementById('notices');
  var demo = new URLSearchParams(location.search).get('demo') === '1';

  function t(key) { var d = (window.I18N || {})[window.SITE_LANG] || window.I18N.en; return d[key]; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function appendLinked(parent, line) {
    var re = /https?:\/\/[^\s<>"']+/g, last = 0, m;
    while ((m = re.exec(line))) {
      if (m.index > last) parent.appendChild(document.createTextNode(line.slice(last, m.index)));
      var url = m[0].replace(/[.,)]+$/, '');
      var a = el('a', null, url);
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      parent.appendChild(a);
      last = m.index + url.length;
    }
    if (last < line.length) parent.appendChild(document.createTextNode(line.slice(last)));
  }

  function skeleton() {
    root.innerHTML = '';
    for (var i = 0; i < 4; i++) root.appendChild(el('div', 'sk' + (i % 2 ? ' short' : '')));
  }

  function render(list) {
    root.innerHTML = '';
    if (!list.length) { root.appendChild(el('p', 'state', t('empty'))); return; }
    list.forEach(function (n) {
      var d = el('details');
      var s = el('summary');
      s.appendChild(el('span', 'q', n.title));
      s.appendChild(el('span', 'd', (n.date || '').replace(/-/g, '.')));
      d.appendChild(s);
      if (n.body) {
        var b = el('div', 'a');
        n.body.split('\n').forEach(function (line, idx) {
          if (idx) b.appendChild(document.createElement('br'));
          appendLinked(b, line);
        });
        d.appendChild(b);
      }
      root.appendChild(d);
    });
  }

  var DEMO = {
    ko: [{ title: '데이컬러 2.0.0 업데이트 안내', date: '2026-12-02', body: '최신 iOS 에 맞춰 앱을 새로 다듬었어요.\n· 35개 언어 지원\n· 일기 글꼴은 더보기 › 글꼴 관리에서 받아요\n· 앱 더보기 › \'1:1 문의\'에서 바로 남길 수 있어요' }],
    en: [{ title: 'DayColor 2.0.0 is here', date: '2026-12-02', body: 'Refreshed for the latest iOS.\n· 35 languages\n· Download diary fonts from More › Fonts\n· Contact us right inside the app' }]
  };

  /*
   * 오른쪽 위 언어 셀렉트박스 (2026-12-13 레인): 번역을 준비한 모든 언어(앱 지원 35개)에서 고른다.
   *   한국어 → ?lang=ko, English → ?lang=en, 그 밖 → ?lang=en&nl=<언어> (화면 글자는 한국어·영어 그대로, 공지 내용만 그 언어)
   *   목록은 웍스 shared/carddiary-notices.ts NOTICE_TARGET_LANGS·카드 다이어리 사이트 notice.js 와 같게.
   */
  var LANGS = [
    ['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh-Hans', '简体中文'], ['zh-Hant', '繁體中文'],
    ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['pt-BR', 'Português (Brasil)'],
    ['ru', 'Русский'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['tr', 'Türkçe'], ['vi', 'Tiếng Việt'],
    ['th', 'ไทย'], ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'], ['hi', 'हिन्दी'], ['ar', 'العربية'],
    ['he', 'עברית'], ['fa', 'فارسی'], ['uk', 'Українська'], ['cs', 'Čeština'], ['sk', 'Slovenčina'],
    ['hu', 'Magyar'], ['ro', 'Română'], ['bg', 'Български'], ['hr', 'Hrvatski'], ['el', 'Ελληνικά'],
    ['sv', 'Svenska'], ['da', 'Dansk'], ['fi', 'Suomi'], ['nn-NO', 'Norsk'], ['ca', 'Català']
  ];
  /* 기기·주소 언어 → 목록 언어 (웍스 noticeViewerLang 과 같은 규칙) */
  function normLang(raw) {
    var v = String(raw || '').trim().replace(/_/g, '-').toLowerCase();
    if (!v) return 'en';
    if (v.indexOf('ko') === 0) return 'ko';
    if (v.indexOf('zh') === 0) return /hant|tw|hk|mo/.test(v) ? 'zh-Hant' : 'zh-Hans';
    if (v.indexOf('pt') === 0) return 'pt-BR';
    if (v === 'no' || v.indexOf('nb') === 0 || v.indexOf('nn') === 0 || v.indexOf('no-') === 0) return 'nn-NO';
    var i;
    for (i = 0; i < LANGS.length; i++) if (LANGS[i][0].toLowerCase() === v) return LANGS[i][0];
    var base = v.split('-')[0];
    if (base === 'iw') return 'he';
    if (base === 'in') return 'id';
    for (i = 0; i < LANGS.length; i++) if (LANGS[i][0].toLowerCase() === base) return LANGS[i][0];
    return 'en';
  }
  var VALID = /^[A-Za-z]{2,3}([-_][A-Za-z0-9]{2,8})*$/;

  /* 공지 글 언어: 주소 ?nl= → 이 페이지에서 고른 언어(notice-lang) → [English] 고름(site-lang=en) → 브라우저(앱 안이면 기기) 언어 */
  function contentLangFor(lang) {
    if (lang === 'ko') return 'ko';
    var forced = new URLSearchParams(location.search).get('nl');
    if (forced && VALID.test(forced)) return forced;
    try {
      var picked = localStorage.getItem('notice-lang');
      if (picked && picked !== 'ko' && VALID.test(picked)) return picked;
      if (localStorage.getItem('site-lang') === 'en') return 'en';
    } catch (e) {}
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
    return /^ko/i.test(nav) ? 'en' : nav;
  }

  var select = document.querySelector('.page-top .lang-select');
  function fitSelect() {
    if (!select || !select.options.length) return;
    var probe = document.createElement('span');
    var cs = getComputedStyle(select);
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + cs.font;
    probe.textContent = select.options[select.selectedIndex].textContent;
    document.body.appendChild(probe);
    var w = probe.getBoundingClientRect().width;
    document.body.removeChild(probe);
    select.style.width = Math.ceil(w + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 2) + 'px';
  }
  function setupSelect(shown) {
    if (!select) return;
    if (!select.options.length) {
      LANGS.forEach(function (l) {
        var opt = document.createElement('option');
        opt.value = l[0];
        opt.textContent = l[1];
        opt.lang = l[0];
        select.appendChild(opt);
      });
      select.addEventListener('change', function () {
        var code = select.value;
        var q = new URLSearchParams(location.search);
        q.set('lang', code === 'ko' ? 'ko' : 'en');
        q.delete('nl');
        if (code !== 'ko' && code !== 'en') q.set('nl', code);
        try {
          localStorage.setItem('notice-lang', code);
          localStorage.setItem('site-lang', code === 'ko' ? 'ko' : 'en');
        } catch (e) {}
        location.href = location.pathname + '?' + q.toString();
      });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSelect);
    }
    select.value = shown;
    fitSelect();
  }

  var seq = 0;
  function load() {
    var lang = window.SITE_LANG === 'ko' ? 'ko' : 'en';
    var contentLang = contentLangFor(lang);
    setupSelect(lang === 'ko' ? 'ko' : normLang(contentLang));
    var mine = ++seq;
    root.setAttribute('aria-busy', 'true');
    skeleton();
    if (demo) { render(DEMO[lang]); root.removeAttribute('aria-busy'); return; }
    fetch(API + '?project=' + PROJECT + '&lang=' + encodeURIComponent(contentLang), { credentials: 'omit' })
      .then(function (res) { if (!res.ok) throw new Error(String(res.status)); return res.json(); })
      .then(function (data) { if (mine === seq) render(Array.isArray(data.notices) ? data.notices : []); })
      .catch(function () {
        if (mine !== seq) return;
        root.innerHTML = '';
        var p = el('p', 'state', t('error') + ' ');
        var again = el('button', 'retry', t('retry'));
        again.type = 'button';
        again.addEventListener('click', load);
        p.appendChild(again);
        root.appendChild(p);
      })
      .then(function () { root.removeAttribute('aria-busy'); });
  }

  document.addEventListener('site-lang', load);
})();
