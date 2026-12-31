/* 首页渲染 */
(function () {
  var G = window.GP, U = window.GPUI;
  var games = G.games;

  /* ---------- Hero ---------- */
  (function renderHero() {
    var g = U.bySlug(G.hero);
    var el = document.getElementById('hero');
    el.href = U.appHref(g);
    el.innerHTML =
      '<div class="hero-copy">' +
        '<div class="eyebrow">编辑精选 · 今日游戏</div>' +
        '<h1>' + U.esc(g.name) + '</h1>' +
        '<p>' + U.esc(g.tagline) + '。' + U.esc(g.intro[0].slice(0, 58)) + '…</p>' +
        '<div class="hero-actions">' +
          '<span class="btn lg">开始玩</span>' +
          '<span class="btn lg light">查看详情</span>' +
        '</div>' +
        '<div class="hero-meta">★ ' + U.ratingText(g.rating) + ' · ' + g.version + ' · ' + U.fmtSize(g.size) + ' · ' + U.esc(g.category) + '</div>' +
      '</div>' +
      '<div class="hero-art"><img src="' + g.shot + '" alt="' + U.esc(g.name) + ' 画面" loading="eager"></div>';
  })();

  /* ---------- 横排卡片 ---------- */
  (function renderRails() {
    var host = document.getElementById('rails');
    var html = G.rails.map(function (rail) {
      var cards = rail.items.map(function (slug) {
        var g = U.bySlug(slug);
        if (!g) return '';
        return '<a class="rail-card" href="' + U.appHref(g) + '">' +
          U.iconHTML(g, 'md') +
          '<div class="txt">' +
            '<div class="name">' + U.esc(g.name) + '</div>' +
            '<div class="sub">' + U.esc(g.tagline) + '</div>' +
            '<div class="foot"><span>★ ' + U.ratingText(g.rating) + '</span><span>·</span><span>' + U.esc(g.category) + '</span>' +
              '<span class="btn get">开始玩</span></div>' +
          '</div>' +
        '</a>';
      }).join('');
      return '<section class="section" id="' + rail.key + '">' +
        '<div class="section-head"><h2>' + U.esc(rail.title) + '</h2><a class="more" href="#all">全部 ›</a></div>' +
        '<p class="section-sub">' + U.esc(rail.sub) + '</p>' +
        '<div class="rail">' + cards + '</div>' +
      '</section>';
    }).join('');
    host.innerHTML = html;
  })();

  /* ---------- 榜单 ---------- */
  (function renderBoard() {
    var list = games.slice().sort(function (a, b) { return b.rating - a.rating; }).slice(0, 8);
    document.getElementById('boardList').innerHTML = list.map(function (g, i) {
      return '<a class="board-row" href="' + U.appHref(g) + '">' +
        '<span class="board-rank">' + (i + 1) + '</span>' +
        U.iconHTML(g, 'sm') +
        '<div class="txt"><div class="name">' + U.esc(g.name) + '</div>' +
          '<div class="sub">' + U.esc(g.category) + ' · ' + U.esc(g.developer) + ' · ' + U.fmtSize(g.size) + '</div></div>' +
        '<span class="score"><span class="star">★</span>' + U.ratingText(g.rating) + '</span>' +
        '<span class="btn get" style="margin-left:14px">开始玩</span>' +
      '</a>';
    }).join('');
  })();

  /* ---------- 分类 ---------- */
  (function renderCats() {
    var host = document.getElementById('catGrid');
    host.innerHTML = G.categories.map(function (c) {
      var n = games.filter(function (g) { return g.category === c.key; }).length;
      return '<a class="cat" href="#all" data-cat="' + U.esc(c.key) + '" ' +
        'style="background:linear-gradient(145deg,' + c.color[0] + ',' + c.color[1] + ')">' +
        '<i>' + c.glyph + '</i><b>' + U.esc(c.key) + '</b><small>' + n + ' 款游戏</small></a>';
    }).join('');
    host.addEventListener('click', function (e) {
      var a = e.target.closest('[data-cat]');
      if (a) setFilter(a.getAttribute('data-cat'));
    });
  })();

  /* ---------- 全部游戏 + 过滤 ---------- */
  var currentCat = '全部';
  var homeMain = document.getElementById('homeMain');
  var resultSec = document.getElementById('resultSec');
  var allGrid = document.getElementById('allGrid');
  var resultGrid = document.getElementById('resultGrid');

  function cardHTML(g) {
    return '<a class="all-card" href="' + U.appHref(g) + '">' +
      U.iconHTML(g, 'sm') +
      '<div class="txt"><div class="name">' + U.esc(g.name) + '</div>' +
      '<div class="sub">' + U.esc(g.category) + ' · ' + U.fmtSize(g.size) + '</div></div></a>';
  }

  function renderChips() {
    var cats = ['全部'].concat(G.categories.map(function (c) { return c.key; }));
    document.getElementById('filterChips').innerHTML = cats.map(function (c) {
      var n = c === '全部' ? games.length : games.filter(function (g) { return g.category === c; }).length;
      return '<button class="chip' + (c === currentCat ? ' rate' : '') + '" data-f="' + U.esc(c) + '">' +
        U.esc(c) + ' <span style="opacity:.6">' + n + '</span></button>';
    }).join('');
  }

  function renderAll() {
    var list = games.slice().sort(function (a, b) {
      return b.rating - a.rating;
    }).filter(function (g) {
      return currentCat === '全部' || g.category === currentCat;
    });
    allGrid.innerHTML = list.map(cardHTML).join('');
    document.getElementById('allCount').textContent = list.length + ' 款';
    document.getElementById('allCount').style.color = 'var(--ink3)';
  }

  function setFilter(cat) {
    currentCat = cat;
    renderChips();
    renderAll();
  }

  document.getElementById('filterChips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-f]');
    if (b) setFilter(b.getAttribute('data-f'));
  });

  renderChips();
  renderAll();
  document.getElementById('footCount').textContent = games.length;

  /* ---------- 搜索 ---------- */
  var qInput = document.getElementById('q');

  function search(q) {
    q = q.trim().toLowerCase();
    if (!q) {
      resultSec.hidden = true;
      homeMain.hidden = false;
      return;
    }
    var hits = games.filter(function (g) {
      var hay = [g.name, g.en, g.category, g.tagline, g.developer].concat(g.tags || []).join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    homeMain.hidden = true;
    resultSec.hidden = false;
    document.getElementById('resultTitle').textContent = '搜索“' + q + '” · ' + hits.length + ' 个结果';
    resultGrid.innerHTML = hits.length
      ? hits.map(function (g) {
          return '<a class="all-card" href="' + U.appHref(g) + '">' + U.iconHTML(g, 'sm') +
            '<div class="txt"><div class="name">' + U.esc(g.name) + '</div>' +
            '<div class="sub">' + U.esc(g.tagline) + '</div></div></a>';
        }).join('')
      : '<div class="empty" style="grid-column:1/-1"><b>没有匹配的游戏</b>换个关键词试试，比如“经营”“射击”“2048”。</div>';
  }

  qInput.addEventListener('input', function () { search(qInput.value); });

  /* 支持从详情页/外部带参进来 */
  var initialQ = U.qs('q');
  if (initialQ) { qInput.value = initialQ; search(initialQ); }

  document.getElementById('clearQ').addEventListener('click', function (e) {
    e.preventDefault();
    qInput.value = '';
    search('');
    qInput.focus();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== qInput) { e.preventDefault(); qInput.focus(); }
    if (e.key === 'Escape' && document.activeElement === qInput) { qInput.value = ''; search(''); qInput.blur(); }
  });

  /* ---------- 顶栏高亮 ---------- */
  var links = U.$$('.nav-links a[href^="#"]');
  function syncNav() {
    var y = window.scrollY + 120, best = links[0];
    links.forEach(function (a) {
      var t = document.querySelector(a.getAttribute('href'));
      if (t && t.offsetTop <= y) best = a;
    });
    links.forEach(function (a) { a.classList.toggle('on', a === best); });
  }
  window.addEventListener('scroll', syncNav, { passive: true });
  syncNav();
})();
