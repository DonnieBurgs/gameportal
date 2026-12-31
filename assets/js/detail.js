/* 详情页渲染 */
(function () {
  var G = window.GP, U = window.GPUI;
  var slug = U.qs('id');
  var g = U.bySlug(slug);
  var main = document.getElementById('detailMain');
  var bg = document.getElementById('detailBg');

  if (!g) {
    document.title = '找不到这个游戏 · GamePortal';
    bg.innerHTML = '';
    main.innerHTML =
      '<div class="empty" style="padding-top:120px"><b>没有找到这款游戏</b>' +
      '链接可能过期了。<a href="index.html" style="color:var(--blue)">回到商店首页</a></div>';
    return;
  }

  document.title = g.name + ' · GamePortal';
  var desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', g.name + '：' + g.tagline + '。' + g.intro[0].slice(0, 60));

  bg.innerHTML = '<img src="' + g.shot + '" alt="">';

  var shots = [g.shot].concat(g.extraShots || []);

  main.innerHTML =
    '<div class="app-head">' +
      U.iconHTML(g, 'xl') +
      '<div class="info">' +
        '<h1>' + U.esc(g.name) + '</h1>' +
        '<p class="sub">' + U.esc(g.tagline) +'</p>' +
        '<div class="chips">' +
          '<span class="chip rate">★ ' + U.ratingText(g.rating) + ' 编辑评分</span>' +
          '<span class="chip">' + U.esc(g.category) + '</span>' +
          '<span class="chip">' + U.esc(g.en) + '</span>' +
          '<span class="chip">' + U.fmtSize(g.size) + '</span>' +
          '<span class="chip">' + U.esc(g.licenseText) + '</span>' +
        '</div>' +
        '<div class="app-actions">' +
          '<a class="btn lg" href="' + U.playHref(g) + '">▶ 开始玩</a>' +
          '<button class="btn lg ghost" id="copyLink">复制链接</button>' +
          '<span style="font-size:13px;color:var(--ink3)">无需下载 · 直接在浏览器里运行</span>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="facts">' +
      '<div class="fact"><small>编辑评分</small><b>★ ' + U.ratingText(g.rating) + '</b></div>' +
      '<div class="fact"><small>分类</small><b>' + U.esc(g.category) + '</b></div>' +
      '<div class="fact"><small>体积</small><b>' + U.fmtSize(g.size) + '</b></div>' +
      '<div class="fact"><small>版本</small><b>' + U.esc(g.version) + '</b></div>' +
    '</div>' +

    '<section class="section" style="margin-top:36px">' +
      '<div class="section-head"><h2>预览</h2><span style="font-size:13px;color:var(--ink3)">共 ' + shots.length + ' 张 · 左右滑动</span></div>' +
      '<div class="shots">' + shots.map(function (s) {
        return '<div class="shot"><img src="' + s + '" alt="' + U.esc(g.name) + ' 预览图" loading="lazy"></div>';
      }).join('') + '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><h2>简介</h2></div>' +
      '<div class="prose">' + g.intro.map(function (p) { return '<p>' + U.esc(p) + '</p>'; }).join('') +
        (g.feat && g.feat.length ? '<h3>亮点</h3><ul style="margin:0;padding-left:20px;color:#333336;font-size:15px;line-height:1.9">' +
          g.feat.map(function (f) { return '<li>' + U.esc(f) + '</li>'; }).join('') + '</ul>' : '') +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><h2>怎么玩</h2></div>' +
      '<table class="controls-table">' + g.howto.map(function (r) {
        return '<tr><td>' + U.esc(r[0]) + '</td><td>' + U.esc(r[1]) + '</td></tr>';
      }).join('') + '</table>' +
      '<p style="font-size:12.5px;color:var(--ink3);margin-top:12px">具体按键以游戏画面内提示为准；手机端支持触控的游戏会自适应。</p>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><h2>信息</h2></div>' +
      '<div class="kv">' +
        '<div class="kv-row"><div class="k">开发者</div><div class="v">' + U.esc(g.developer) + '</div></div>' +
        '<div class="kv-row"><div class="k">分类</div><div class="v">' + U.esc(g.category) + ' · ' + (g.tags || []).map(U.esc).join(' / ') + '</div></div>' +
        '<div class="kv-row"><div class="k">技术栈</div><div class="v">' + U.esc(g.tech) + '</div></div>' +
        '<div class="kv-row"><div class="k">许可证</div><div class="v">' + U.esc(g.licenseText) + (g.source ? ' · <a href="' + g.source + '" target="_blank" rel="noopener">上游仓库</a>' : '') + '</div></div>' +
        '<div class="kv-row"><div class="k">上架时间</div><div class="v">' + U.esc(g.released) + '</div></div>' +
        '<div class="kv-row"><div class="k">最近更新</div><div class="v">' + U.esc(g.updated) + ' · ' + U.esc(g.version) + '</div></div>' +
        '<div class="kv-row"><div class="k">体积</div><div class="v">' + U.fmtSize(g.size) + '（含全部离线素材）</div></div>' +
        '<div class="kv-row"><div class="k">入口文件</div><div class="v"><code style="font-size:12.5px">' + U.esc(g.entry) + '</code></div></div>' +
      '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><h2>更新记录</h2></div>' +
      '<div class="updates">' + (g.updates || []).map(function (u) {
        return '<div class="update"><div class="ver">' + U.esc(u[0]) + '</div>' +
          '<div class="date">' + U.esc(u[1]) + '</div>' +
          '<div class="note">' + U.esc(u[2]) + '</div></div>';
      }).join('') + '</div>' +
    '</section>' +

    '<section class="section">' +
      '<div class="section-head"><h2>同类推荐</h2><a class="more" href="index.html#all">全部游戏 ›</a></div>' +
      '<div class="card-grid" id="related"></div>' +
    '</section>';

  /* 同类推荐：先同分类，再按评分补足 3 个 */
  var pool = G.games.filter(function (x) { return x.slug !== g.slug; });
  var same = pool.filter(function (x) { return x.category === g.category; });
  var rest = pool.filter(function (x) { return x.category !== g.category; })
    .sort(function (a, b) { return b.rating - a.rating; });
  var related = same.concat(rest).slice(0, 3);
  document.getElementById('related').innerHTML = related.map(function (x) {
    return '<a class="tile" href="' + U.appHref(x) + '">' +
      '<div class="tile-shot"><img src="' + x.shot + '" alt="' + U.esc(x.name) + '" loading="lazy"></div>' +
      '<div class="tile-body">' + U.iconHTML(x, 'sm') +
        '<div class="txt"><div class="name">' + U.esc(x.name) + '</div>' +
        '<div class="sub">' + U.esc(x.tagline) + '</div></div></div></a>';
  }).join('');

  /* 复制链接 */
  var copyBtn = document.getElementById('copyLink');
  copyBtn.addEventListener('click', function () {
    var url = location.href;
    function done(ok) {
      copyBtn.textContent = ok ? '已复制' : '复制失败';
      setTimeout(function () { copyBtn.textContent = '复制链接'; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = url; document.body.appendChild(ta); ta.select();
      try { done(document.execCommand('copy')); } catch (e) { done(false); }
      document.body.removeChild(ta);
    }
  });

  /* 顶栏搜索跳转 */
  var q = document.getElementById('q');
  if (q) q.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && q.value.trim()) location.href = 'index.html?q=' + encodeURIComponent(q.value.trim());
  });
})();
