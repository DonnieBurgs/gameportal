/* Cloudrail original procedural artwork. No external images, fonts, or runtime assets.
 * Art frame: rounded ink silhouettes, sea-glass sky, cream enamel, copper mechanics,
 * amber windows; scenery sits behind the train and foreground clouds below its rail.
 */
(function () {
  'use strict';

  const P = {
    ink: '#355e63', sky: '#b8dce1', skyDeep: '#72afb9', cloud: '#f4faf3',
    cream: '#fff0cc', creamShade: '#e7d5aa', copper: '#b7774b', copperDark: '#80563d',
    gold: '#f2bc59', orange: '#f3aa57', teal: '#518e91', sea: '#87babe',
    pale: '#dcece4', grass: '#91b29a', wood: '#aa7950', dark: '#384b4e',
  };
  const STATIONS = ['风邮港', '棉风镇', '铜铃岛', '云顶集市', '晴空站'];
  const ROUTES = [
    { id: 'wind-cotton', from: 0, to: 1, bend: -0.018 }, { id: 'wind-copper', from: 0, to: 2, bend: 0.10 },
    { id: 'cotton-copper', from: 1, to: 2, bend: 0.005 }, { id: 'cotton-crest', from: 1, to: 3, bend: -0.065 },
    { id: 'copper-crest', from: 2, to: 3, bend: -0.006 }, { id: 'copper-sky', from: 2, to: 4, bend: 0.065 },
    { id: 'crest-sky', from: 3, to: 4, bend: -0.017 }, { id: 'crest-sky-scenic', from: 3, to: 4, bend: 0.038 },
  ];

  function create(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('CloudrailScene requires a Canvas 2D context.');
    const G = window.CloudrailMap; if (!G) throw new Error('CloudrailMap is required.');
    let worldLayout = null, curves = [];
    const media = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    let reduced = !!(media && media.matches);
    let width = 1, height = 1, dpr = 1, background = null;
    let visualTime = 0, lastTime = null, disposed = false;
    const onMotion = event => { reduced = event.matches; };
    if (media && media.addEventListener) media.addEventListener('change', onMotion);

    function round(c, x, y, w, h, radius) {
      const r = Math.min(radius, w / 2, h / 2);
      c.beginPath();
      c.moveTo(x + r, y); c.lineTo(x + w - r, y);
      c.quadraticCurveTo(x + w, y, x + w, y + r);
      c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
      c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
    }
    function box(c, x, y, w, h, color, radius = 4, outline = P.ink) {
      round(c, x, y, w, h, radius); c.fillStyle = color; c.fill();
      if (outline) { c.strokeStyle = outline; c.lineWidth = 2; c.stroke(); }
    }
    function ellipse(c, x, y, rx, ry, color, outline) {
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      if (color) { c.fillStyle = color; c.fill(); }
      if (outline) { c.strokeStyle = outline; c.stroke(); }
    }
    function line(c, points, color, lineWidth = 2) {
      c.beginPath(); c.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
      c.strokeStyle = color; c.lineWidth = lineWidth; c.stroke();
    }
    function cloud(c, x, y, size, alpha = 1) {
      c.save(); c.translate(x, y); c.scale(size, size); c.globalAlpha *= alpha;
      c.beginPath(); c.moveTo(-68, 12);
      c.bezierCurveTo(-96, 10, -91, -13, -64, -14);
      c.bezierCurveTo(-62, -37, -25, -44, -11, -23);
      c.bezierCurveTo(3, -51, 42, -41, 44, -17);
      c.bezierCurveTo(69, -31, 93, -10, 82, 7);
      c.bezierCurveTo(115, 14, 101, 33, 77, 32);
      c.bezierCurveTo(30, 34, -35, 34, -68, 28);
      c.bezierCurveTo(-83, 25, -85, 15, -68, 12);
      c.fillStyle = P.cloud; c.fill();
      c.beginPath(); c.moveTo(-59, 25); c.bezierCurveTo(-8, 31, 46, 28, 73, 26);
      c.strokeStyle = '#c7e0dc'; c.lineWidth = 1.6; c.stroke(); c.restore();
    }
    function star(c, x, y, radius, color) {
      c.beginPath();
      for (let n = 0; n < 8; n++) {
        const a = n * Math.PI / 4 - Math.PI / 2, r = n % 2 ? radius * 0.28 : radius;
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (n === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fillStyle = color; c.fill();
    }
    function seed(n) {
      const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v);
    }

    function buildBackground() {
      background = document.createElement('canvas');
      background.width = Math.round(width * dpr); background.height = Math.round(height * dpr);
      const c = background.getContext('2d'); c.scale(dpr, dpr);
      const sky = c.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#d7eae8'); sky.addColorStop(0.5, '#a7cfd4'); sky.addColorStop(1, '#82b7bd');
      c.fillStyle = sky; c.fillRect(0, 0, width, height);
      const sun = c.createRadialGradient(width * 0.78, height * 0.24, 0, width * 0.78, height * 0.24, width * 0.47);
      sun.addColorStop(0, 'rgba(255,245,211,.55)'); sun.addColorStop(1, 'rgba(255,245,211,0)');
      c.fillStyle = sun; c.fillRect(0, 0, width, height);
      const s = Math.min(width / 900, height / 650);
      cloud(c, width * 0.91, height * 0.47, s * 1.5, 0.34);
      cloud(c, width * 0.11, height * 0.55, s * 1.9, 0.36);
      cloud(c, width * 0.43, height * 0.39, s * 1.45, 0.25);
      // Sparse paper grain is generated once per size rather than once per frame.
      for (let i = 0; i < Math.min(2400, width * height / 180); i++) {
        c.fillStyle = i % 3 ? 'rgba(47,94,99,.035)' : 'rgba(255,251,224,.12)';
        c.fillRect(seed(i + 1) * width, seed(i + 4100) * height, 0.8, 0.8);
      }
      c.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const x = seed(i + 8100) * width, y = height * (0.43 + seed(i + 9500) * 0.28);
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 3, x + 28, y);
        c.strokeStyle = 'rgba(244,250,243,.18)'; c.lineWidth = 1; c.stroke();
      }
    }

    function resize() {
      if (disposed) return;
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(1, rect.width), nextH = Math.max(1, rect.height);
      const nextDpr = Math.min(2, window.devicePixelRatio || 1);
      if (width === nextW && height === nextH && dpr === nextDpr && background) return;
      width = nextW; height = nextH; dpr = nextDpr;
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      worldLayout = G.layout(width, height); curves = ROUTES.map(route => G.sample(route, worldLayout));
      buildBackground();
      const base = background.getContext('2d'); base.setTransform(dpr, 0, 0, dpr, 0, 0); drawWorldBase(base);
    }

    function mapPoint(index) { return worldLayout.points[index]; }
    function curveFor(route) { return curves.find(c => c.route.id === route.id); }
    function routeStroke(c, route, color, lineWidth, start = 0, end = 1) {
      c.beginPath();
      const n = Math.max(2, Math.ceil(90 * (end - start)));
      for (let i = 0; i <= n; i++) {
        const p = G.point(route, start + (end - start) * i / n, worldLayout);
        if (i === 0) c.moveTo(p.x, p.y); else c.lineTo(p.x, p.y);
      }
      c.strokeStyle = color; c.lineWidth = lineWidth; c.stroke();
    }
    function findRoute(leg) {
      if (!leg) return null;
      const id = leg.id || (typeof leg.route === 'string' ? leg.route : null);
      return ROUTES.find(route => route.id === id) || ROUTES.find(route => route.from === leg.from && route.to === leg.to && (!leg.scenic || route.id.endsWith('scenic'))) || null;
    }
    function drawWorldBase(c) {
      const mobile = worldLayout.mobile;
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      // Each bridge and its sleepers are drawn once, beneath the island platforms.
      for (const route of ROUTES) {
        routeStroke(c, route, '#5d9da31d', mobile ? 11 : 17);
        routeStroke(c, route, '#b1c7b8', mobile ? 6 : 10);
        const curve = curveFor(route), spacing = mobile ? 10 : 14, half = mobile ? 3.5 : 5;
        for (let d = 7; d < curve.length - 7; d += spacing) {
          const p = G.atDistance(curve, d, worldLayout), nx = -Math.sin(p.angle), ny = Math.cos(p.angle);
          line(c, [[p.x - nx * half, p.y - ny * half], [p.x + nx * half, p.y + ny * half]], '#e9d6ae', mobile ? 2.1 : 3.3);
        }
        routeStroke(c, route, '#547e82', mobile ? 1.3 : 1.8);
        c.setLineDash([2, mobile ? 6 : 8]); routeStroke(c, route, '#f7edc9', mobile ? 1 : 1.3); c.setLineDash([]);
      }
      const scale = Math.min(mobile ? .15 : .36, width * .0005, height * .0006);
      for (let i = 0; i < 5; i++) {
        const p = mapPoint(i);
        island(c, i, p.x, p.y + 4, scale, 1, 0);
        // A small platform fascia makes the train's stopping line recognizable.
        box(c, p.x - 24 * scale, p.y - 3, 48 * scale, mobile ? 4 : 5, '#e3c996', 2, '#7b9b8a');
      }
      const scenic = ROUTES.find(r => r.id === 'crest-sky-scenic'), p = G.point(scenic, .5, worldLayout);
      c.font = `${mobile ? 8 : 10}px "Microsoft YaHei",sans-serif`; c.textAlign = 'center'; c.fillStyle = '#73938b';
      c.fillText('景观线', p.x, p.y + (mobile ? 15 : 19));
      c.restore();
    }
    function drawMap(run, progress) {
      const mobile = worldLayout.mobile, fontSize = mobile ? 10 : 12;
      const path = Array.isArray(run.path) ? run.path : [], traveled = new Set();
      (run.legs || []).forEach(leg => { const route = findRoute(leg); if (route) traveled.add(route.id); });
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const route of ROUTES) if (traveled.has(route.id)) routeStroke(ctx, route, '#b68451', mobile ? 2.2 : 3.4);
      if (run.leg) {
        const route = findRoute(run.leg);
        if (route) {
          routeStroke(ctx, route, '#fff1bf7d', mobile ? 6 : 10);
          ctx.setLineDash([5, 6]); routeStroke(ctx, route, '#a6855291', mobile ? 1.5 : 2); ctx.setLineDash([]);
          routeStroke(ctx, route, P.gold, mobile ? 3 : 4.5, 0, progress);
        }
      }
      for (let i = 0; i < 5; i++) {
        const p = mapPoint(i), current = i === run.station && !run.leg, target = run.leg && run.leg.to === i, visited = path.includes(i);
        const scale = Math.min(mobile ? .15 : .36, width * .0005, height * .0006), labelY = p.y + Math.max(mobile ? 24 : 35, 116 * scale);
        ctx.font = `${current || target ? 700 : 500} ${fontSize}px "Microsoft YaHei",sans-serif`;
        const textW = ctx.measureText(STATIONS[i]).width, labelW = textW + 16;
        round(ctx, p.x - labelW / 2, labelY, labelW, fontSize + 13, 7);
        ctx.fillStyle = current ? '#fff0ca' : target ? '#fff6d7' : visited ? '#e9eee0' : '#edf4e7d9'; ctx.fill();
        ctx.strokeStyle = current || target ? '#c39b58a6' : '#77998d50'; ctx.lineWidth = 1; ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = current || target ? '#8f6e43' : '#557d77';
        ctx.fillText(STATIONS[i], p.x, labelY + (fontSize + 13) / 2);
        if (current || target) {
          const flagX = p.x + (mobile ? 20 : 34), flagY = p.y - (mobile ? 16 : 29);
          line(ctx, [[flagX, flagY], [flagX, flagY + 16]], '#8d7755', 1);
          ctx.beginPath(); ctx.moveTo(flagX, flagY); ctx.lineTo(flagX + 10, flagY + 4); ctx.lineTo(flagX, flagY + 8); ctx.closePath();
          ctx.fillStyle = current ? '#cd925c' : '#e1b860'; ctx.fill();
        }
      }
      ctx.restore();
    }

    function tree(c, x, y, s = 1) {
      c.save(); c.translate(x, y); c.scale(s, s);
      line(c, [[0, 0], [0, -30]], '#65856d', 3);
      ellipse(c, -4, -30, 14, 18, '#92b49a'); ellipse(c, 7, -37, 13, 15, '#a4c0a1');
      line(c, [[0, -13], [-8, -24]], '#65856d', 1); c.restore();
    }
    function house(c, x, y, s, color = P.cream, roof = P.teal) {
      c.save(); c.translate(x, y); c.scale(s, s);
      box(c, -22, -37, 44, 37, color, 2, '#68858a');
      c.beginPath(); c.moveTo(-27, -35); c.lineTo(0, -58); c.lineTo(27, -35); c.closePath();
      c.fillStyle = roof; c.fill(); c.strokeStyle = '#557a7f'; c.lineWidth = 1.7; c.stroke();
      box(c, -13, -26, 9, 12, P.orange, 2, '#799091'); box(c, 5, -26, 9, 12, P.orange, 2, '#799091');
      box(c, -4, -12, 9, 12, '#90aaa0', 2, null);
      line(c, [[-20, -4], [-10, -4]], '#c8bc98', 1); c.restore();
    }
    function island(c, station, x, y, scale, alpha = 1, t = 0) {
      c.save(); c.translate(x, y); c.scale(scale, scale); c.globalAlpha *= alpha;
      // Soft cloud bed, then a hand-shaped mineral underside and grass cap.
      cloud(c, 0, 38, 1.7, 0.6);
      c.beginPath(); c.moveTo(-136, 2); c.bezierCurveTo(-114, 47, -63, 45, -28, 77);
      c.lineTo(-5, 105); c.lineTo(21, 65); c.bezierCurveTo(66, 55, 112, 46, 134, 2); c.closePath();
      c.fillStyle = '#94adb0'; c.fill(); c.strokeStyle = '#7d9b9e'; c.lineWidth = 2; c.stroke();
      line(c, [[-96, 18], [-65, 49], [-54, 47]], '#b7c8c0', 2);
      line(c, [[17, 20], [-5, 76], [-5, 93]], '#6e9197', 2);
      line(c, [[76, 14], [52, 49]], '#b8cbc4', 3);
      ellipse(c, 0, 1, 139, 25, '#8faf9a', '#688e87');
      ellipse(c, -4, -4, 129, 19, '#bdcda8');
      c.beginPath(); c.moveTo(-79, 8); c.bezierCurveTo(-36, 10, -34, -9, 18, -10); c.bezierCurveTo(48, -9, 68, -3, 112, 4);
      c.strokeStyle = '#eddfb5'; c.lineWidth = 9; c.stroke();
      tree(c, -103, -4, 0.85); tree(c, 113, -2, 0.7);
      house(c, -60, -3, 0.85, '#f5e8c4', '#839c90');
      house(c, 55, -5, 0.73, '#dde3c0', '#bb906a');
      if (station === 0) {
        // The mail-port lighthouse carries a wind-pulled copper pennant.
        box(c, -16, -96, 33, 88, '#f6ecd3', 4, '#6c898c');
        box(c, -20, -99, 41, 18, '#81aaa5', 3, '#66878a');
        box(c, -13, -95, 27, 12, P.gold, 2, null);
        c.beginPath(); c.moveTo(-23, -100); c.lineTo(0, -117); c.lineTo(23, -100); c.closePath(); c.fillStyle = P.copper; c.fill();
        box(c, -5, -53, 10, 17, '#a7c8c1', 4, null); line(c, [[0, -116], [0, -145]], '#6b8c8c', 2);
        c.beginPath(); c.moveTo(1, -144); c.quadraticCurveTo(18, -151 + Math.sin(t) * 2, 31, -140); c.lineTo(1, -133); c.closePath(); c.fillStyle = '#d89b6b'; c.fill();
        box(c, -98, -24, 17, 22, P.copper, 3, '#738c86');
        line(c, [[-95, -18], [-85, -18]], P.cream, 2);
      } else if (station === 1) {
        c.beginPath(); c.moveTo(-23, -4); c.lineTo(-12, -79); c.lineTo(16, -79); c.lineTo(28, -4); c.closePath(); c.fillStyle = '#eee5c9'; c.fill(); c.strokeStyle = '#6e8d8c'; c.stroke();
        ellipse(c, 2, -78, 13, 13, P.copper);
        c.save(); c.translate(2, -78); c.rotate(t * 0.1);
        for (let i = 0; i < 4; i++) {
          c.rotate(Math.PI / 2); line(c, [[0, 0], [0, -48]], '#718a88', 3);
          box(c, -8, -50, 13, 28, '#e2ecd4', 2, '#78938e');
          line(c, [[-8, -42], [5, -42]], '#a4b9a5', 1);
        } c.restore(); ellipse(c, 2, -78, 5, 5, P.gold, '#6e8d8c');
        for (let i = 0; i < 6; i++) { line(c, [[70 + i * 6, 5], [71 + i * 6, -10]], '#7d9d84', 1); ellipse(c, 70 + i * 6, -10, 5, 4, '#eef0d5'); }
      } else if (station === 2) {
        box(c, -22, -86, 43, 75, '#f0dbb5', 4, '#718d8b');
        box(c, -29, -93, 57, 11, '#bd865c', 3, '#79908a');
        c.beginPath(); c.moveTo(-31, -94); c.lineTo(0, -120); c.lineTo(31, -94); c.closePath(); c.fillStyle = '#88a79c'; c.fill();
        box(c, -13, -78, 25, 26, '#709395', 9, null);
        c.beginPath(); c.moveTo(-7, -62); c.quadraticCurveTo(-8, -77, 0, -77); c.quadraticCurveTo(8, -77, 8, -62); c.lineTo(11, -58); c.lineTo(-11, -58); c.closePath(); c.fillStyle = P.gold; c.fill();
        ellipse(c, 0, -55, 2, 3, P.copperDark);
        box(c, -5, -36, 10, 15, P.orange, 2, null);
      } else if (station === 3) {
        for (let i = 0; i < 3; i++) {
          const bx = -44 + i * 40, by = i === 1 ? -16 : -4;
          box(c, bx - 15, by - 29, 30, 29, '#eadab4', 2, '#718e88');
          c.beginPath(); c.moveTo(bx - 20, by - 30); c.lineTo(bx, by - 60); c.lineTo(bx + 20, by - 30); c.closePath(); c.fillStyle = i % 2 ? '#73a6a0' : '#d99c73'; c.fill();
          line(c, [[bx, by - 59], [bx, by - 72]], '#688985', 1.5);
          c.beginPath(); c.moveTo(bx, by - 72); c.lineTo(bx + 15, by - 67); c.lineTo(bx, by - 63); c.closePath(); c.fillStyle = P.cream; c.fill();
          box(c, bx - 10, by - 22, 20, 11, P.gold, 1, null);
        }
        line(c, [[-83, -66], [0, -91], [85, -65]], '#6b8984', 1);
        for (let i = 0; i < 9; i++) ellipse(c, -76 + i * 19, -68 - Math.sin(i / 8 * Math.PI) * 22, 3, 4, i % 2 ? P.cream : P.orange);
      } else {
        c.beginPath(); c.arc(0, -23, 43, Math.PI, 0); c.lineTo(43, -6); c.lineTo(30, -6); c.lineTo(30, -23); c.arc(0, -23, 30, 0, Math.PI, true); c.lineTo(-30, -6); c.lineTo(-43, -6); c.closePath(); c.fillStyle = '#f4e8c6'; c.fill(); c.strokeStyle = '#7a9990'; c.lineWidth = 2; c.stroke();
        ellipse(c, 0, -84, 18, 18, P.gold, '#b58f5c');
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          line(c, [[Math.cos(a) * 23, -84 + Math.sin(a) * 23], [Math.cos(a) * 30, -84 + Math.sin(a) * 30]], '#cda16b', 2);
        }
        line(c, [[-17, 0], [0, -13], [17, 0]], '#d2c498', 2);
      }
      for (let i = 0; i < 10; i++) ellipse(c, -110 + seed(i + 73) * 220, 1 + seed(i + 83) * 8, 1.4, 1.8, i % 2 ? '#e6dfae' : '#e2bd88');
      c.restore();
    }

    function wheel(c, x, y, r, rotation) {
      c.save(); c.translate(x, y); c.rotate(rotation);
      ellipse(c, 0, 0, r, r, P.copperDark, P.ink);
      ellipse(c, 0, 0, r - 3, r - 3, '#c9925b', '#ecd09b');
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        line(c, [[Math.cos(a) * 4, Math.sin(a) * 4], [Math.cos(a) * (r - 5), Math.sin(a) * (r - 5)]], '#825c42', 2);
      }
      ellipse(c, 0, 0, 4.4, 4.4, P.cream, P.copperDark); c.restore();
    }
    function chassis(c, length, rotation, locomotive = false) {
      box(c, 3, -26, length - 6, 18, P.copperDark, 4, P.ink);
      box(c, 0, -30, length, 8, P.creamShade, 2, P.ink);
      if (locomotive) {
        wheel(c, 35, -5, 17, rotation); wheel(c, 83, -11, 23, rotation); wheel(c, 133, -11, 23, rotation);
        const dx = Math.cos(rotation) * 10, dy = Math.sin(rotation) * 10;
        line(c, [[83 + dx, -11 + dy], [133 + dx, -11 + dy]], '#eee0b8', 5);
        line(c, [[83 + dx, -11 + dy], [133 + dx, -11 + dy]], P.copper, 2);
      } else { wheel(c, 30, -6, 18, rotation); wheel(c, length - 30, -6, 18, rotation); }
    }
    function locomotive(c, rotation) {
      chassis(c, 178, rotation, true);
      // Left-facing boiler: cream enamel bands, brass chimney, and a warm cab.
      box(c, 23, -96, 94, 65, P.cream, 20, P.ink);
      ellipse(c, 25, -63, 14, 29, '#e8d8af', P.ink);
      ellipse(c, 24, -66, 7, 16, '#ccb486', null);
      box(c, 45, -127, 19, 35, P.copperDark, 3, P.ink);
      box(c, 41, -137, 27, 12, P.copper, 4, P.ink);
      box(c, 82, -108, 19, 15, P.copper, 8, P.ink);
      line(c, [[50, -90], [50, -36]], '#b9aa83', 2); line(c, [[94, -92], [94, -35]], '#b9aa83', 2);
      line(c, [[34, -82], [41, -82]], '#fff9e4', 3); line(c, [[58, -82], [86, -82]], '#fff9e4', 3);
      box(c, 111, -125, 57, 94, '#f9eac4', 5, P.ink);
      box(c, 118, -116, 41, 37, P.orange, 5, P.ink);
      line(c, [[138, -113], [138, -82]], '#bc8150', 3);
      c.beginPath(); c.moveTo(122, -111); c.lineTo(135, -111); c.lineTo(122, -91); c.closePath(); c.fillStyle = 'rgba(255,244,204,.55)'; c.fill();
      box(c, 105, -138, 70, 15, '#579294', 6, P.ink);
      line(c, [[111, -133], [165, -133]], '#a1c6b8', 2);
      box(c, 134, -67, 23, 30, '#ebd8ad', 3, '#a8906b');
      ellipse(c, 150, -53, 2, 2, P.copper);
      c.beginPath(); c.moveTo(16, -29); c.lineTo(-2, -12); c.lineTo(27, -12); c.closePath(); c.fillStyle = P.teal; c.fill(); c.strokeStyle = P.ink; c.stroke();
      for (let i = 0; i < 4; i++) line(c, [[5 + i * 5, -15], [18 + i * 3, -25]], '#9cbaaa', 1);
      ellipse(c, 15, -82, 7, 7, P.gold, P.copperDark);
      star(c, 79, -61, 9, P.copper);
      for (let i = 0; i < 5; i++) ellipse(c, 115 + i * 10, -35, 1.5, 1.5, P.copper);
    }
    function crate(c, x, y, w, h, color) {
      box(c, x, y, w, h, color, 3, '#805f49');
      line(c, [[x + 3, y + 3], [x + w - 3, y + h - 3]], '#d7b88c', 3);
      line(c, [[x + w - 3, y + 3], [x + 3, y + h - 3]], '#d7b88c', 3);
      line(c, [[x + 4, y + h / 2], [x + w - 4, y + h / 2]], '#a57a55', 1);
    }
    function wagon(c, type, rotation, selected) {
      if (selected) {
        const top = type === 'workshop' ? -139 : -119;
        c.save(); c.shadowColor = 'rgba(255,204,99,.45)'; c.shadowBlur = 4;
        round(c, -4, top, 155, 17 - top, 10); c.fillStyle = 'rgba(255,238,189,.10)'; c.fill();
        c.strokeStyle = '#f6cc79'; c.lineWidth = 3; c.stroke(); c.restore();
        star(c, 133, top - 7, 7, P.gold);
      }
      chassis(c, 146, rotation);
      if (type === 'passenger') {
        box(c, 5, -104, 136, 73, '#78a9a3', 6, P.ink);
        box(c, 0, -114, 146, 15, '#f7e7c2', 7, P.ink);
        line(c, [[10, -109], [136, -109]], '#fff9df', 2);
        for (let i = 0; i < 4; i++) {
          box(c, 15 + i * 29, -89, 22, 32, P.orange, 4, P.ink);
          c.fillStyle = 'rgba(255,245,208,.6)'; c.fillRect(18 + i * 29, -86, 4, 20);
          line(c, [[15 + i * 29, -70], [37 + i * 29, -70]], '#c99055', 1);
          if (i === 1 || i === 3) { ellipse(c, 27 + i * 29, -64, 4, 4, '#8b7860'); box(c, 22 + i * 29, -60, 10, 3, '#8b7860', 1, null); }
        }
        line(c, [[12, -42], [134, -42]], '#bed3b9', 2);
      } else if (type === 'coal') {
        const rocks = [[16, -62, 16], [36, -75, 20], [64, -74, 23], [91, -77, 22], [118, -68, 21], [78, -92, 17], [44, -88, 15]];
        rocks.forEach(([x, y, r], i) => {
          c.beginPath();
          for (let n = 0; n < 6; n++) {
            const a = n * Math.PI / 3, rr = r * (0.8 + seed(i * 8 + n + 101) * 0.2);
            const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.75;
            if (n === 0) c.moveTo(px, py); else c.lineTo(px, py);
          } c.closePath(); c.fillStyle = i % 2 ? '#53666a' : '#40585c'; c.fill(); c.strokeStyle = '#334e53'; c.lineWidth = 1; c.stroke();
          line(c, [[x - 6, y - 5], [x, y - 9], [x + 7, y - 5]], '#78908b', 1);
        });
        box(c, 5, -67, 136, 36, '#68978f', 4, P.ink);
        line(c, [[5, -60], [140, -60]], '#a6bda3', 2);
        for (let i = 0; i < 4; i++) box(c, 18 + i * 33, -64, 5, 30, '#466f70', 1, null);
        ellipse(c, 72, -46, 9, 9, P.creamShade); star(c, 72, -46, 5, P.teal);
      } else if (type === 'cargo') {
        crate(c, 11, -70, 45, 39, '#b98b5d'); crate(c, 59, -78, 40, 47, '#c69c6a'); crate(c, 102, -62, 32, 31, '#af815b');
        crate(c, 24, -104, 33, 32, '#d2ac75');
        box(c, 67, -102, 26, 23, '#cdd4ac', 6, '#83937d');
        line(c, [[80, -101], [80, -82]], '#a9b48d', 2);
        line(c, [[7, -30], [10, -85], [135, -85], [139, -30]], '#806547', 2);
        for (let i = 0; i < 4; i++) box(c, 11 + i * 37, -53, 5, 23, P.copperDark, 1, null);
      } else if (type === 'workshop') {
        box(c, 8, -103, 130, 72, '#9da88b', 5, P.ink);
        box(c, 115, -127, 12, 15, P.copperDark, 3, P.ink);
        box(c, 111, -132, 20, 8, P.copper, 3, P.ink);
        box(c, 2, -117, 142, 18, P.copper, 8, P.ink);
        line(c, [[14, -111], [130, -111]], '#edbf84', 2);
        for (let i = 0; i < 4; i++) line(c, [[27 + i * 29, -115], [32 + i * 29, -102]], '#925e40', 1);
        box(c, 18, -91, 42, 57, '#627e73', 3, P.ink);
        line(c, [[39, -88], [39, -36]], '#a8b29a', 2);
        ellipse(c, 34, -61, 2, 2, P.gold); ellipse(c, 44, -61, 2, 2, P.gold);
        box(c, 102, -89, 24, 29, P.orange, 4, P.ink);
        line(c, [[105, -85], [112, -85], [105, -75]], '#ffe9b6', 2);
        line(c, [[114, -86], [114, -63]], '#bf8954', 2);
        // A large crossed wrench and hammer remains readable on a phone-sized car.
        ellipse(c, 81, -73, 18, 18, '#52716b', '#d6c6a0');
        line(c, [[72, -62], [86, -79]], P.cream, 5);
        c.beginPath(); c.arc(89, -82, 6, 0.1, Math.PI * 1.65); c.strokeStyle = P.cream; c.lineWidth = 4; c.stroke();
        line(c, [[89, -62], [75, -81]], P.gold, 4);
        c.save(); c.translate(74, -81); c.rotate(-0.57); box(c, -9, -4, 18, 7, P.gold, 2, null); c.restore();
        box(c, 103, -49, 27, 9, '#d8c49e', 2, '#7c826b');
        for (let i = 0; i < 3; i++) ellipse(c, 108 + i * 9, -44, 1.3, 1.3, P.copperDark);
        line(c, [[11, -35], [135, -35]], '#d0cba6', 2);
      } else {
        box(c, 6, -38, 134, 7, '#c29c6d', 2, P.ink);
        for (let i = 0; i < 8; i++) line(c, [[13 + i * 16, -37], [13 + i * 16, -32]], '#85694d', 1);
        line(c, [[9, -51], [9, -30]], '#96764f', 3); line(c, [[137, -51], [137, -30]], '#96764f', 3);
      }
    }

    function drawScenery(run, progress, moving) {
      // Clouds add depth around the world map, with a clear center for the tracks.
      const s = Math.min(width / 900, height / 550), drift = reduced ? 0 : visualTime * 1.3;
      for (let i = 0; i < 5; i++) {
        const span = width + 190 * s, x = (seed(i + 220) * span + drift * (.4 + i * .1)) % span - 90 * s;
        const y = i % 2 ? height * .90 : height * .37;
        cloud(ctx, x, y, s * (.46 + seed(i + 270) * .5), .08 + (i % 3) * .03);
      }
    }
    function mapState(run) {
      const state = G.trainState(run, worldLayout, curves);
      return { routeId: state.routeId, progress: state.progress, engine: { ...state.engine }, cars: state.cars.map(p => ({ ...p })), scale: state.scale,
        width, height, stationPoints: worldLayout.points.map(p => ({ ...p })), station: run.station };
    }
    function drawTrain(run, moving, selected) {
      const state = G.trainState(run, worldLayout, curves), scale = state.scale, rotation = moving && !reduced ? -visualTime * 6 : 0;
      const engine = state.engine;
      const glowX = engine.x - Math.cos(engine.angle) * 68 * scale, glowY = engine.y - 40 * scale;
      const glow = ctx.createRadialGradient(glowX, glowY, 2, glowX, glowY, 30);
      glow.addColorStop(0, '#fff1b52e'); glow.addColorStop(1, '#fff1b500'); ctx.fillStyle = glow; ctx.fillRect(glowX - 32, glowY - 32, 64, 64);
      // Couplers use the same sampled track as the engine and all four cars.
      for (let i = 0; i < 4; i++) {
        const previous = i ? state.cars[i - 1] : engine, car = state.cars[i], length = (i ? 146 : 178) * scale;
        line(ctx, [[previous.x - Math.cos(previous.angle) * length, previous.y - Math.sin(previous.angle) * length], [car.x, car.y]], P.copperDark, Math.max(.7, 3 * scale));
      }
      function carriage(p, paint) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.scale(-scale, scale);
        ellipse(ctx, 80, 11, 84, 8, '#38666a28'); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 2;
        paint(); ctx.restore();
      }
      // The front of each car is anchored to its own point and tangent on the rail.
      for (let i = 3; i >= 0; i--) carriage(state.cars[i], () => wagon(ctx, run.wagons[i], rotation, i === selected));
      carriage(engine, () => locomotive(ctx, rotation));
      const chimneyX = engine.x - Math.cos(engine.angle) * 54 * scale + Math.sin(engine.angle) * 143 * scale;
      const chimneyY = engine.y - Math.sin(engine.angle) * 54 * scale - Math.cos(engine.angle) * 143 * scale;
      for (let i = 0; i < 5; i++) {
        const age = ((visualTime * (moving ? .6 : .18) + i / 5) % 1);
        cloud(ctx, chimneyX - Math.cos(engine.angle) * age * 33 - age * 6, chimneyY - age * 23,
          scale * (.1 + age * .32), (1 - age) * .7);
      }
      const label = moving ? run.phase === 'paused' ? '列车已暂停' : `列车 · ${Math.round(state.progress * 100)}%` : '你的列车';
      const labelY = engine.y - (worldLayout.mobile ? 25 : 40) < worldLayout.top + 4 ? engine.y + 16 : engine.y - (worldLayout.mobile ? 25 : 40);
      ctx.save(); ctx.font = `${worldLayout.mobile ? 8 : 9}px "Microsoft YaHei",sans-serif`; const textW = ctx.measureText(label).width;
      round(ctx, glowX - textW / 2 - 6, labelY - 9, textW + 12, 16, 5); ctx.fillStyle = '#fff4d8dc'; ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#957343'; ctx.fillText(label, glowX, labelY - 1); ctx.restore();
    }

    function render(run, timeSeconds, selectedWagonIndex) {
      if (disposed) return;
      run = run || { phase: 'ready', station: 0, wagons: [], path: [0] };
      resize();
      const now = Number.isFinite(timeSeconds) ? timeSeconds : 0;
      if (lastTime !== null && run.phase !== 'paused' && !reduced) visualTime += Math.max(0, Math.min(0.1, now - lastTime));
      lastTime = now;
      const moving = (run.phase === 'travel' || run.phase === 'paused') && !!run.leg;
      const progress = run.leg ? Math.max(0, Math.min(1, (Number(run.leg.elapsed) || 0) / (Number(run.leg.duration) || 10))) : 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height); ctx.drawImage(background, 0, 0, width, height);
      drawScenery(run, progress, moving); drawMap(run, progress);
      drawTrain(run, moving, Number.isInteger(selectedWagonIndex) ? selectedWagonIndex : -1);
    }
    function destroy() {
      disposed = true; background = null;
      if (media && media.removeEventListener) media.removeEventListener('change', onMotion);
    }
    resize();
    return { render, resize, destroy, getMapState: mapState };
  }

  window.CloudrailScene = { create };
}());
