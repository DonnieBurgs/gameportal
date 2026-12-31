/* 播放页：全屏 iframe 承载游戏本体 */
(function () {
  var U = window.GPUI;
  var slug = U.qs('id');
  var g = U.bySlug(slug);
  var stage = document.getElementById('stage');
  var title = document.getElementById('title');
  var back = document.getElementById('backLink');
  var openNew = document.getElementById('openNew');
  var tip = document.getElementById('tip');

  if (!g) {
    title.textContent = '找不到这款游戏';
    stage.remove();
    document.querySelector('.frame-wrap').innerHTML =
      '<div class="empty" style="color:#f5f5f7;padding-top:120px"><b>没有找到这款游戏</b>' +
      '<a href="index.html" style="color:#0a84ff">回到商店首页</a></div>';
    return;
  }

  document.title = g.name + ' · 正在玩 · GamePortal';
  title.textContent = g.name + ' · ' + g.tagline;
  back.href = U.appHref(g);
  openNew.href = g.entry;
  stage.src = g.entry;

  /* 提示条：加载完成后短暂出现 */
  stage.addEventListener('load', function () {
    tip.classList.add('show');
    setTimeout(function () { tip.classList.remove('show'); }, 3200);
  });

  document.getElementById('reload').addEventListener('click', function () {
    stage.src = g.entry + (g.entry.indexOf('?') > -1 ? '&' : '?') + 'r=' + Date.now();
    tip.classList.add('show');
    setTimeout(function () { tip.classList.remove('show'); }, 2600);
  });

  document.getElementById('fullscreen').addEventListener('click', function () {
    var el = document.querySelector('.frame-wrap');
    if (document.fullscreenElement) { document.exitFullscreen(); }
    else if (el.requestFullscreen) { el.requestFullscreen(); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'f' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      document.getElementById('fullscreen').click();
    }
  });
})();
