/* 첫 화면 '화면으로 살펴보기' — 탭을 누르면 해당 앱 화면으로 바뀐다 (2026-12-07) */
(function () {
  var tabs = document.querySelectorAll('.shot-tab');
  var imgs = document.querySelectorAll('.shot-img');
  var cap = document.querySelector('.shot-cap');
  var cur = 0;
  if (!tabs.length) return;
  function setCap() { if (cap) cap.textContent = tabs[cur].querySelector('span').textContent; }
  function show(i) {
    cur = i;
    tabs.forEach(function (t, k) { t.classList.toggle('is-on', k === i); t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === i); });
    var phone = imgs[i] && imgs[i].parentElement;
    if (phone) phone.classList.toggle('is-bare', imgs[i].classList.contains('shot-scene'));
    setCap();
    var t = tabs[i];
    var row = t.parentElement;
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: t.offsetLeft - (row.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
  }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { show(i); }); });
  document.addEventListener('site-lang', setCap);
  setCap();
  /* 한가할 때 나머지 화면을 미리 받아 둔다 */
  var warm = function () { imgs.forEach(function (im) { im.loading = 'eager'; }); };
  if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1500);
})();
