/* 公共工具：图标、尺寸、评分、路由参数 */
(function () {
  var GP = window.GP;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function bySlug(slug) {
    for (var i = 0; i < GP.games.length; i++) if (GP.games[i].slug === slug) return GP.games[i];
    return null;
  }

  function fmtSize(mb) {
    if (mb >= 1) return mb.toFixed(mb >= 10 ? 0 : 1) + ' MB';
    return Math.round(mb * 1024) + ' KB';
  }

  /* 渐变 squircle 图标：无外部图片依赖，随卡片尺寸缩放 */
  function iconHTML(g, size) {
    var cls = 'icon ' + (size || 'md');
    var fs = '';
    var glyph = (g.glyph || g.name || '?');
    if (glyph.length > 2) fs = ' style="font-size:0.42em"';
    else if (glyph.length === 2) fs = ' style="font-size:0.62em"';
    return '<div class="' + cls + '" style="background:linear-gradient(145deg,' + g.icon[0] + ',' + g.icon[1] + ')">' +
      '<span' + fs + '>' + glyph + '</span></div>';
  }

  function ratingText(r) { return Number(r).toFixed(1); }

  function qs(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(location.search);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function playHref(g) { return 'play.html?id=' + encodeURIComponent(g.slug); }
  function appHref(g) { return 'app.html?id=' + encodeURIComponent(g.slug); }

  /* 首页卡片通用的“获取”按钮 */
  function getBtn(g, extra) {
    return '<a class="btn ' + (extra || '') + '" href="' + playHref(g) + '">开始玩</a>';
  }

  window.GPUI = {
    $: $, $$: $$, bySlug: bySlug, fmtSize: fmtSize, iconHTML: iconHTML,
    ratingText: ratingText, qs: qs, esc: esc, playHref: playHref, appHref: appHref, getBtn: getBtn
  };
})();
