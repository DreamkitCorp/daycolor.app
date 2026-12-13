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

  var seq = 0;
  function load() {
    var lang = window.SITE_LANG === 'ko' ? 'ko' : 'en';
    // 공지 글 언어 (2026-12-13 레인 '앱 지원 언어 전체로 번역'): 화면 글자는 한국어·영어 그대로, 내용은 기기 언어 번역
    //   ?nl=ja 처럼 앱이 알려 주면 그것, 아니면 영어 화면에서는 브라우저(앱 안 화면이면 기기) 언어. [English] 를 직접 눌렀으면 영어.
    var contentLang = lang;
    if (lang !== 'ko') {
      var forced = new URLSearchParams(location.search).get('nl');
      var saved = null;
      try { saved = localStorage.getItem('site-lang'); } catch (e) {}
      var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
      if (forced && /^[A-Za-z]{2,3}([-_][A-Za-z0-9]{2,8})*$/.test(forced)) contentLang = forced;
      else if (saved !== 'en' && !/^ko/i.test(nav)) contentLang = nav;
    }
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
