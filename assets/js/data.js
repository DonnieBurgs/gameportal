/* 门户数据：全部来自局域网 games 仓库（自研 4 款 + 海岸骑行 3D + 11 款开源作品）
   许可证为 NONE（保留所有权利）的作品未收，详见 licenses.html */

window.GP = {
  site: {
    name: 'GamePortal',
    tagline: '打开就能玩的小游戏商店',
    updated: '2026-12-31'
  },

  /* 首页横排：每条 rail 是一行卡片 */
  rails: [
    {
      key: 'pick',
      title: '本周主打',
      sub: '来自本机 games 仓库的自研作品，点开即玩。',
      items: ['rustvale-harvest', 'cloudrail', 'ember-watch', 'rusthaven', 'beach-cycle-3d']
    },
    {
      key: 'quick',
      title: '快打一局',
      sub: '加载不用等，一局三五分钟，专治碎片时间。',
      items: ['game-2048', 'pacman', 'radius-raid', 'tetris', 'invaders', 'asteroids']
    },
    {
      key: 'hard',
      title: '硬核一点',
      sub: '要练手速和反应的那一类，分数不好看别硬撑。',
      items: ['q1k3', 'space-huggers', 'js-racer', 'clumsy-bird']
    }
  ],

  hero: 'rustvale-harvest',

  categories: [
    { key: '经营养成', color: ['#3b82f6', '#1d4ed8'], glyph: '经' },
    { key: '动作闯关', color: ['#f97316', '#c2410c'], glyph: '动' },
    { key: '街机复古', color: ['#8b5cf6', '#6d28d9'], glyph: '街' },
    { key: '射击', color: ['#ef4444', '#991b1b'], glyph: '射' },
    { key: '解谜益智', color: ['#10b981', '#047857'], glyph: '解' },
    { key: '竞速', color: ['#06b6d4', '#0e7490'], glyph: '速' },
    { key: '3D 场景', color: ['#64748b', '#334155'], glyph: '3D' }
  ],

  games: [
    {
      slug: 'rustvale-harvest',
      name: '锈谷收割队',
      en: 'Rustvale Harvest',
      tagline: '从一把镰刀到一整个丰收节',
      category: '经营养成',
      tags: ['经营', '模拟', '像素', '手机可玩', '离线可玩'],
      glyph: '收',
      icon: ['#f59e0b', '#b45309'],
      rating: 4.9,
      developer: '本机自研（Codex 协作）',
      licenseType: 'own',
      licenseText: '自有版权',
      source: '',
      version: 'v0.8',
      released: '2026-12-31',
      updated: '2026-12-31',
      size: 9.2,
      entry: 'games/rustvale-harvest/harvest.html',
      shot: 'assets/shots/rustvale-harvest.png',
      extraShots: ['assets/docs/harvest-1.png', 'assets/docs/harvest-2.png', 'assets/docs/harvest-3.png', 'assets/docs/harvest-4.png', 'assets/docs/harvest-6.png'],
      intro: [
        '开局只有一把镰刀和一块空地。割下第一茬作物、推到集市上换成硬币，再把钱投回灌溉塔、果园和西境荒地——锈谷这个废土小镇就是这么一点点长起来的。',
        '中段会解锁联合收割机与加工厂，作物运进工厂做成成品，单价翻倍；攒够材料就能修住宅街，让居民搬进来。居民入住后，“升级工具 → 小镇 → 丰收节”里会出现邻里委托，完成委托拿的是这一局最难拿的奖励。',
        '整个游戏是一个 HTML 文件加一套离线素材，双击就能玩，手机浏览器也能开，拖左下角摇杆走路，靠近成熟作物会自动收割。存档走浏览器本地存储，换端口或换目录不会带走存档。'
      ],
      howto: [
        ['移动', 'WASD 或方向键；手机拖动摇杆'],
        ['收割', '靠近成熟作物自动收割，背包满了先回集市'],
        ['卖货', '走到集市摊位前交易，价格随时段浮动'],
        ['升级', '「升级工具」里升镰刀、背包、移速，再开果园与西境'],
        ['丰收节', '居民入住后，在「小镇」面板接邻里委托']
      ],
      updates: [
        ['v0.8', '2026-12-31', '首个上架版本：收割经营、加工厂、住宅街、丰收节与邻里委托；15 组自测全通过']
      ],
      tech: '原生 JS + Canvas 2D，离线素材（PNG + SVG），无构建、无外部依赖',
      feat: ['交付含 8 套美术风格场景图与 22 组独立素材', '手机触控已适配']
    },
    {
      slug: 'cloudrail',
      name: '云海列车',
      en: 'Cloudrail',
      tagline: '在云上跑一趟会做生意的列车',
      category: '经营养成',
      tags: ['经营', '模拟', '3D', '离线可玩'],
      glyph: '云',
      icon: ['#38bdf8', '#0369a1'],
      rating: 4.7,
      developer: '本机自研（Codex 协作）',
      licenseType: 'own',
      licenseText: '自有版权',
      source: '',
      version: 'v0.3.0',
      released: '2026-12-29',
      updated: '2026-12-29',
      size: 0.1,
      entry: 'games/cloudrail/index.html',
      shot: 'assets/shots/cloudrail.png',
      extraShots: ['assets/docs/cloudrail-2.png', 'assets/docs/cloudrail-3.png'],
      intro: [
        '一列在云海之上跑的火车，沿途停靠几个岛镇。每个镇子有自己的特产——茶叶、矿石、布匹，价格随供需浮动，你负责决定这一趟装什么、在哪里卸货。',
        '车厢要一节节拼：货厢装得多，客车拉人，餐车能把特产加工成更贵的商品。路线也不是随便开，得看岛镇之间的行情差和路程远近。',
        '画面是等距俯视的轻量 3D，纯前端，打开网页就能跑，不用装任何东西。'
      ],
      howto: [
        ['操作', '鼠标点击面板与站台，拖动查看地图'],
        ['拼车厢', '在「列车」面板按预算加挂货厢、客车与餐车'],
        ['选路线', '在地图上点岛镇，查看特产与当日行情再发车'],
        ['看行情', '「市场」页对比各镇价格，价差越大利润越高'],
        ['结算', '到站卸货结算，留足燃料再出发']
      ],
      updates: [
        ['v0.3.0', '2026-12-29', '岛镇特产、茶叶与锁定市场行情；地图行驶、跟随车厢'],
        ['v0.2.0', '2026-12-29', '车厢拼装与路线旅程成形'],
        ['v0.1.0', '2026-12-29', '云海经营首版']
      ],
      tech: '原生 JS 模块 + Canvas / WebGL，附 4 份单测（map / market / model / 场景）',
      feat: ['行情系统带锁定机制，防止临时改价刷利润']
    },
    {
      slug: 'ember-watch',
      name: '余烬守夜',
      en: 'Ember Watch',
      tagline: '一晚上，扛住一波又一波',
      category: '动作闯关',
      tags: ['生存', '俯视角', '单文件', '离线可玩'],
      glyph: '余',
      icon: ['#f43f5e', '#7f1d1d'],
      rating: 4.6,
      developer: '本机自研（Codex 协作）',
      licenseType: 'own',
      licenseText: '自有版权',
      source: '',
      version: 'v0.3.0',
      released: '2026-12-29',
      updated: '2026-12-29',
      size: 0.07,
      entry: 'games/ember-watch/index.html',
      shot: 'assets/shots/ember-watch.png',
      extraShots: ['assets/docs/ember-2.png', 'assets/docs/ember-3.png'],
      intro: [
        '俯视角的守夜生存：你守着一堆火，怪从四面来。火不能灭，你也不能倒。',
        '升级走的是武器进化路线，不是简单堆数值——同一把武器叠到一定层级会变成另一种形态。怪潮中间会给补给，撑过去就能续命。最后是两个阶段的头目战，第二阶段会改地形。',
        '单个 HTML 文件，七十多 KB，双击即开，适合随手打一局。'
      ],
      howto: [
        ['移动', 'WASD 或方向键'],
        ['攻击', '自动攻击，靠走位拉开距离'],
        ['升级', '每过一波选一项武器或被动'],
        ['补给', '怪潮间隙捡补给，别贪'],
        ['头目', '两阶段，第二阶段注意地形变化']
      ],
      updates: [
        ['v0.3.0', '2026-12-29', '武器进化、怪潮补给与两阶段头目战'],
        ['v0.1.0', '2026-12-29', '首版上线']
      ],
      tech: '原生 JS + Canvas 2D，单文件内联，无外部请求',
      feat: ['整份游戏塞进一个 70KB 的 HTML']
    },
    {
      slug: 'q1k3',
      name: 'q1k3',
      en: 'q1k3 · 13KB FPS',
      tagline: '13KB 里塞进一个完整第一人称射击',
      category: '射击',
      tags: ['FPS', '光线投射', '极限体积', '开源'],
      glyph: '13',
      icon: ['#84cc16', '#3f6212'],
      rating: 4.8,
      developer: 'phoboslab',
      licenseType: 'mit',
      licenseText: 'MIT',
      source: 'https://github.com/phoboslab/q1k3',
      version: '收录版',
      released: '2026-12-29',
      updated: '2026-12-29',
      size: 0.5,
      entry: 'games/q1k3/index.html',
      shot: 'assets/shots/q1k3.png',
      extraShots: [],
      intro: [
        'js13kGames 的极限体积作品：整个第一人称射击关卡、敌人、武器、地图和音效，压进 13KB 的包里。',
        '它没用 three.js，是手写的光线投射渲染器，所以能在任何浏览器里跑出那种 90 年代伪 3D 的味道，而且加载几乎瞬间完成。',
        '体积小不等于简单——三张地图、几种敌人、多把武器，是一个能打通的完整关卡。'
      ],
      howto: [
        ['移动', 'WASD'],
        ['视角', '鼠标移动（先点击画面锁定指针）'],
        ['射击', '鼠标左键'],
        ['换武器', '数字键 1～N 或滚轮'],
        ['退出锁定', '按 Esc']
      ],
      updates: [
        ['收录版', '2026-12-29', '从 games 仓库归档收录，源码与许可证一并附上']
      ],
      tech: '原生 JS + Canvas 光线投射，自写渲染管线，非 three.js',
      feat: ['13KB 单文件，秒开']
    },
    {
      slug: 'pacman',
      name: '吃豆人',
      en: 'Pac-Man',
      tagline: '四十多年了，还是会被鬼堵在拐角',
      category: '街机复古',
      tags: ['街机', '经典', '键盘', '开源'],
      glyph: '豆',
      icon: ['#facc15', '#a16207'],
      rating: 4.7,
      developer: 'mumuy',
      licenseType: 'mit',
      licenseText: 'MIT',
      source: 'https://github.com/mumuy/pacman',
      version: '收录版',
      released: '2026-12-28',
      updated: '2026-12-28',
      size: 0.18,
      entry: 'games/pacman/portal.html',
      shot: 'assets/shots/pacman.png',
      extraShots: [],
      intro: [
        '经典迷宫追逐，自写的小引擎实现，手感是原版那一套：吃光豆子过关，吃到大力丸反过来追鬼。',
        '四只鬼各有各的追击逻辑，拐角处理得比大多数复刻版干净，用来练路线记忆很合适。',
        '页面里作者还挂了个人站点的外链，离线时那些装饰会 404，但游戏本体全部在本地，不影响玩。'
      ],
      howto: [
        ['移动', '方向键'],
        ['目标', '吃光迷宫里的豆子过关'],
        ['大力丸', '吃到后短时间可以反吃鬼'],
        ['注意', '四只鬼的追击逻辑不同，别在死胡同里绕']
      ],
      updates: [
        ['收录版', '2026-12-28', '从 games 仓库归档收录']
      ],
      tech: '原生 JS + Canvas，自写小型游戏引擎',
      feat: ['四鬼独立 AI，拐角判定干净']
    },
    {
      slug: 'radius-raid',
      name: '半径突袭',
      en: 'Radius Raid',
      tagline: '太空里，子弹是你的语言',
      category: '射击',
      tags: ['射击', '双摇杆', 'js13k', '开源'],
      glyph: '突',
      icon: ['#a855f7', '#581c87'],
      rating: 4.6,
      developer: 'Jack Rugile',
      licenseType: 'mit',
      licenseText: 'MIT',
      source: 'https://github.com/jackrugile/radius-raid-js13k',
      version: '收录版',
      released: '2026-12-29',
      updated: '2026-12-29',
      size: 0.16,
      entry: 'games/radius-raid/index.html',
      shot: 'assets/shots/radius-raid.png',
      extraShots: [],
      intro: [
        '你是一艘小飞船，四周不断有东西撞过来。打、躲、捡掉落，撑得越久分越高。',
        '双摇杆式操作：一边走位一边瞄准，节奏很快，几秒钟就能上手，但很难撑过两分钟。',
        '同样是 js13kGames 的体积极限作品，整套玩法不到 200KB。'
      ],
      howto: [
        ['移动', 'A / D 或左右方向键'],
        ['瞄准射击', '鼠标移动 + 左键按住'],
        ['躲', '别贴边，留出退路'],
        ['目标', '活得越久分越高']
      ],
      updates: [
        ['收录版', '2026-12-29', '从 games 仓库归档收录']
      ],
      tech: '原生 JS + Canvas 2D，js13k 体积约束',
      feat: ['双摇杆手感，子弹与敌人都是程序绘制']
    },
    {
      slug: 'game-2048',
      name: '2048',
      en: '2048',
      tagline: '四个方向，一个目标',
      category: '解谜益智',
      tags: ['解谜', '数字', '触屏', '开源'],
      glyph: '2048',
      icon: ['#fb923c', '#7c2d12'],
      rating: 4.6,
      developer: 'Gabriele Cirulli',
      licenseType: 'mit',
      licenseText: 'MIT',
      source: 'https://github.com/gabrielecirulli/2048',
      version: '收录版',
      released: '2026-12-28',
      updated: '2026-12-28',
      size: 0.58,
      entry: 'games/game-2048/index.html',
      shot: 'assets/shots/game-2048.png',
      extraShots: [],
      intro: [
        '原版的 2048：同数字合并，凑出 2048。规则一句话讲完，但每一步都在赌后面还有没有位置。',
        '这一版支持触屏滑动，手机上比键盘更顺手；动画和配色都是最原始的那套。',
        '想练“保持一个角”的基本功，这个版本够了。'
      ],
      howto: [
        ['操作', '方向键，或直接在画面上滑动'],
        ['合并', '相同数字相撞合并'],
        ['目标', '凑出 2048 方块'],
        ['技巧', '把最大块锁在一个角，别来回换边']
      ],
      updates: [
        ['收录版', '2026-12-28', '从 games 仓库归档收录']
      ],
      tech: '原生 JS + DOM/CSS 动画',
      feat: ['支持触屏滑动']
    },
    {
      slug: 'tetris',
      name: '俄罗斯方块',
      en: 'JavaScript Tetris',
      tagline: '落块、消除、越来越快',
      category: '解谜益智',
      tags: ['落块', '经典', '单文件', '开源'],
      glyph: '方',
      icon: ['#22d3ee', '#155e75'],
      rating: 4.5,
      developer: 'Jake Gordon',
      licenseType: 'mit',
      licenseText: 'MIT',
      source: 'https://github.com/jakesgordon/javascript-tetris',
      version: '收录版',
      released: '2026-12-28',
      updated: '2026-12-28',
      size: 0.07,
      entry: 'games/tetris/index.html',
      shot: 'assets/shots/tetris.png',
      extraShots: [],
      intro: [
        'Jake Gordon 那套经典实现：七种形状、消行加速，纯单文件内联，没有任何外部依赖。',
        '没有花哨皮肤和特效，就是最干净的手感和判定，适合当“随手来一局”的那一个。',
        '页面顶部有暂停与重开，键盘操作，适合桌面浏览器。'
      ],
      howto: [
        ['移动', '左右方向键'],
        ['旋转', '上方向键'],
        ['加速下落', '下方向键'],
        ['直落', '空格'],
        ['暂停', 'P']
      ],
      updates: [
        ['收录版', '2026-12-28', '从 games 仓库归档收录']
      ],
      tech: '原生 JS，单文件内联',
      feat: ['零依赖，判定干净']
    },
    {
      slug: 'invaders',
      name: '太空侵略者',
      en: 'Space Invaders',
      tagline: '一排一排压下来，别让它们落地',
      category: '街机复古',
      tags: ['街机', '单文件', '键盘', '开源'],
      glyph: '星',
      icon: ['#60a5fa', '#1e3a8a'],
      rating: 4.3,
      developer: 'Susam Pal',
      licenseType: 'mit',
      licenseText: 'MIT',
      source: 'https://github.com/susam/invaders',
      version: '收录版',
      released: '2026-12-28',
      updated: '2026-12-28',
      size: 0.06,
      entry: 'games/invaders/invaders.html',
      shot: 'assets/shots/invaders.png',
      extraShots: [],
      intro: [
        '最小实现的太空侵略者：一个 HTML 文件，六十多 KB，用字符画和极简图形做的整套街机玩法。',
        '敌人阵型整体横移，越打越快；打空一列之后阵型会加速逼近。底下还有掩体，会被双方子弹磨掉。',
        '注意入口文件名是 invaders.html，不是常见的 index.html。'
      ],
      howto: [
        ['移动', '左右方向键'],
        ['射击', '空格'],
        ['目标', '清空敌方阵型，别让它们压到底线'],
        ['掩体', '会被子弹打穿，蹲在后面能挡一阵']
      ],
      updates: [
        ['收录版', '2026-12-28', '从 games 仓库归档收录']
      ],
      tech: '原生 JS + Canvas，单文件',
      feat: ['60KB 完整体验，含掩体与阵型加速']
    },
    {
      slug: 'asteroids',
      name: '小行星',
      en: 'Canvas Asteroids',
      tagline: '在碎石堆里转圈，顺手打两炮',
      category: '街机复古',
      tags: ['街机', '矢量', '多边形碰撞', '开源'],
      glyph: '陨',
      icon: ['#94a3b8', '#1e293b'],
      rating: 4.4,
      developer: 'Doug McInnes',
      licenseType: 'mit',
      licenseText: 'MIT',
      source: 'https://github.com/dmcinnes/HTML5-Asteroids',
      version: '收录版',
      released: '2026-12-28',
      updated: '2026-12-28',
      size: 0.24,
      entry: 'games/asteroids/index.html',
      shot: 'assets/shots/asteroids.png',
      extraShots: [],
      intro: [
        '矢量线条画风的小行星：飞船有惯性，松开方向键还会继续飘，转向和加速得配合着来。',
        '大石头被打碎会分成小块，小块再碎成更小的，越到后面场面越乱。碰撞用的是多边形判定，贴边擦过会擦掉。',
        '这一版的控制手感接近原版，不是那种一按就停的简化版。'
      ],
      howto: [
        ['转向', '左右方向键'],
        ['推进', '上方向键，有惯性'],
        ['射击', '空格'],
        ['注意', '松手不会立刻停，提前减速']
      ],
      updates: [
        ['收录版', '2026-12-28', '从 games 仓库归档收录']
      ],
      tech: '原生 JS + Canvas 2D，多边形碰撞检测',
      feat: ['保留惯性的原版手感']
    },
    {
      slug: 'js-racer',
      name: '伪 3D 赛车',
      en: 'JavaScript Racer',
      tagline: '没有 3D 引擎，也能跑出纵深感',
      category: '竞速',
      tags: ['竞速', '伪 3D', 'Canvas', '开源'],
      glyph: '速',
      icon: ['#f472b6', '#831843'],
      rating: 4.5,
      developer: 'Jake Gordon',
      licenseType: 'mit',
      licenseText: 'MIT',
      source: 'https://github.com/jakesgordon/javascript-racer',
      version: '收录版',
      released: '2026-12-28',
      updated: '2026-12-28',
      size: 8.5,
      entry: 'games/js-racer/v4.final.html',
      shot: 'assets/shots/js-racer.png',
      extraShots: [],
      intro: [
        '用 Canvas 2D 画出来的伪 3D 赛车：路面、弯道、上下坡全是按透视投影一段段算出来的，但看起来真的像在开车。',
        '这里挂的是最终的 v4 版本，带弯道与坡道、路边景物和对手车辆，也是最完整的那一版。',
        '仓库里还留着 v1～v3 三个中间版本，可以顺着看它是怎么一步步从一条直路变成赛道的。'
      ],
      howto: [
        ['加速', '上方向键'],
        ['刹车', '下方向键'],
        ['转向', '左右方向键'],
        ['目标', '在时限内跑完，别撞出路面']
      ],
      updates: [
        ['收录版', '2026-12-28', '以 v4.final.html 作为入口收录，v1～v3 一并保留']
      ],
      tech: '原生 JS + Canvas 2D，手写透视投影与路段渲染',
      feat: ['弯道 + 坡道，纯 2D 绘制']
    },
    {
      slug: 'space-huggers',
      name: '太空拥抱者',
      en: 'Space Huggers',
      tagline: '地形能打穿，掩体自己造',
      category: '射击',
      tags: ['射击', '可破坏地形', 'js13k', '开源'],
      glyph: '舱',
      icon: ['#4ade80', '#14532d'],
      rating: 4.4,
      developer: 'KilledByAPixel（LittleJS）',
      licenseType: 'gpl',
      licenseText: 'GPL-3.0',
      source: 'https://github.com/KilledByAPixel/SpaceHuggers',
      version: '收录版',
      released: '2026-12-29',
      updated: '2026-12-29',
      size: 0.3,
      entry: 'games/space-huggers/index.html',
      shot: 'assets/shots/space-huggers.png',
      extraShots: [],
      intro: [
        '基于 LittleJS 引擎的横版射击，最大的特点是地形真的会被打穿——子弹啃掉一块，掩体就少一块。',
        '所以打法不是硬冲，而是先挖出一条自己的通道，把敌人引到预设的位置再开火。',
        '源码按 GPL-3.0 分发，这里连同完整源码一起提供。'
      ],
      howto: [
        ['移动', '方向键 / WASD'],
        ['射击', '鼠标左键或指定射击键'],
        ['地形', '子弹会破坏地形，可以自己挖通道'],
        ['思路', '先造掩体，再引敌人']
      ],
      updates: [
        ['收录版', '2026-12-29', '从 games 仓库归档收录，含完整源码与 GPL-3.0 许可证']
      ],
      tech: 'LittleJS 引擎 + Canvas，压缩后体积极小',
      feat: ['逐像素可破坏地形']
    },
    {
      slug: 'clumsy-bird',
      name: '笨鸟',
      en: 'Clumsy Bird',
      tagline: '一根手指，一条命',
      category: '动作闯关',
      tags: ['反应', 'melonJS', '手机可玩', '开源'],
      glyph: '鸟',
      icon: ['#fbbf24', '#92400e'],
      rating: 4.1,
      developer: 'Ellison Leão',
      licenseType: 'gpl',
      licenseText: 'GPL-3.0',
      source: 'https://github.com/ellisonleao/clumsy-bird',
      version: '收录版',
      released: '2026-12-28',
      updated: '2026-12-28',
      size: 3.8,
      entry: 'games/clumsy-bird/index.html',
      shot: 'assets/shots/clumsy-bird.png',
      extraShots: [],
      intro: [
        '基于 melonJS 1.x 的“点一下就飞”类作品，管道随机生成，越往后间距越刁钻。',
        '操作只有一个：点屏幕或按空格。难点全在节奏，飞得太稳反而容易撞。',
        '源码按 GPL-3.0 分发，这里连同完整源码与引擎文件一起提供。'
      ],
      howto: [
        ['起飞', '点击画面或按空格'],
        ['目标', '穿过管道，别碰边'],
        ['节奏', '每一下都短促，不要连点']
      ],
      updates: [
        ['收录版', '2026-12-28', '从 games 仓库归档收录，含完整源码与 GPL-3.0 许可证']
      ],
      tech: 'melonJS 1.x + Canvas',
      feat: ['手机点按即玩']
    },
    {
      slug: 'rusthaven',
      name: '锈沙镇',
      en: 'Rusthaven',
      tagline: '一个能走进去看的废土小镇',
      category: '3D 场景',
      tags: ['3D', '等距场景', '原型', '离线可玩'],
      glyph: '锈',
      icon: ['#d97706', '#78350f'],
      rating: 4.2,
      developer: '本机自研（Codex 协作）',
      licenseType: 'own',
      licenseText: '自有版权',
      source: '',
      version: 'v0.1.0',
      released: '2026-12-30',
      updated: '2026-12-30',
      size: 0.62,
      entry: 'games/rusthaven/index.html',
      shot: 'assets/shots/rusthaven.png',
      extraShots: ['assets/docs/rusthaven-1.png'],
      intro: [
        '16:9 等距视角的蒸汽朋克废土场景：中央一个巨大齿轮，四根工业烟囱，十五组高低错落的棚屋与阁楼，二十四辆废弃汽车散在沙地里。',
        '它不是游戏，是给下一款游戏准备的场景底子。可以旋转、平移、缩放观察，也可以启动齿轮与烟团的动效，还能一键导出 1920×1080 原图。',
        '正因为是场景，所以没有输赢——进去看一眼这套美术能不能撑起一款游戏，才是它现在的用途。'
      ],
      howto: [
        ['旋转观察', '左键拖动'],
        ['平移', '右键拖动'],
        ['缩放', '滚轮'],
        ['复位', '「等距复位」按钮；「高空俯瞰」换更高机位'],
        ['动效', '「启动装置 / 停止装置」控制齿轮与烟团'],
        ['导出', '「导出原图」保存 1920×1080 图片']
      ],
      updates: [
        ['v0.1.0', '2026-12-30', '首版场景原型：等距构图、相机控制、机械动效与原图导出']
      ],
      tech: 'three.js（已打包进 runtime.js）+ WebGL，离线可运行',
      feat: ['一处场景塞进 38 块岩壁、87 处草丛与 43 处花簇']
    },    {
      slug: 'beach-cycle-3d',
      name: '海岸骑行',
      en: 'Beach Cycle 3D',
      tagline: '沿着海岸线，躲石头捡贝壳',
      category: '竞速',
      tags: ['3D', '骑行', '单文件', '离线可玩'],
      glyph: '骑',
      icon: ['#2dd4bf', '#134e4a'],
      rating: 4.3,
      developer: '本机自研',
      licenseType: 'own',
      licenseText: '自有版权',
      source: '',
      version: 'v1.0',
      released: '2026-12-28',
      updated: '2026-12-28',
      size: 0.04,
      entry: 'games/beach-cycle-3d/index.html',
      shot: 'assets/shots/beach-cycle-3d.png',
      extraShots: [],
      intro: [
        '一条海边公路，一辆自行车，路上散着贝壳和礁石。贝壳加分，礁石扣血，跑得越远分越高。',
        '整个游戏是一个 40KB 的 HTML 文件，three.js 走外链，所以第一次打开需要联网，之后就靠浏览器缓存。',
        '提供五个机位：跟车、侧视、车头、俯视和自由视角，切换键在界面上。'
      ],
      howto: [
        ['前进', '自动前进，左右控制方向'],
        ['方向', '左右方向键或 A / D'],
        ['视角', '界面上的视角按钮，共五个机位'],
        ['目标', '多捡贝壳，避开礁石']
      ],
      updates: [
        ['v1.0', '2026-12-28', '手感、光照、音频与性能改进，海边画面微调']
      ],
      tech: 'three.js（CDN 外链）+ 单文件 HTML',
      feat: ['40KB 单文件，五视角切换']
    }
  ]
};
