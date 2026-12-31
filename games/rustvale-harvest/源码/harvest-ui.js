(function(){
'use strict';
const G=window.HarvestCore,$=id=>document.getElementById(id),STORE='rustvale-harvest-v1',SETTINGS='rustvale-harvest-settings-v1',canvas=$('farm'),renderer=HarvestRender.create(canvas);
let s=G.create(),saved=null,started=false,loaded=false,destination=null,keys=new Set(),stick={x:0,y:0},joyPointer=null,tab='tools',sound=true,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,audio=null,lastSfx=-100,last=0,hudClock=0,saveClock=0,toastTimer,fullNotified=false,dirty=false,activeTime=0;
try{saved=G.restore(localStorage.getItem(STORE));const settings=JSON.parse(localStorage.getItem(SETTINGS)||'{}');if(typeof settings.sound==='boolean')sound=settings.sound;if(typeof settings.reduced==='boolean')reduced=settings.reduced;}catch(e){}
function snapshot(){return JSON.parse(JSON.stringify(s));}
function settings(){renderer.setReduced(reduced);$('motionButton').textContent='减弱动态：'+(reduced?'开':'关');$('soundButton').textContent=sound?'♪':'♩';$('soundButton').setAttribute('aria-label',sound?'关闭音效':'开启音效');$('soundButton').setAttribute('aria-pressed',String(sound));try{localStorage.setItem(SETTINGS,JSON.stringify({sound,reduced}));}catch(e){}}
function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2600);}
function soundFx(type){if(!sound||document.hidden)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const t=audio.currentTime;if(type==='cut'&&t-lastSfx<.13)return;lastSfx=t;
 if(type==='cut'&&s.machine>=2){
 const motor=audio.createOscillator(),gain=audio.createGain();motor.type='triangle';
 motor.frequency.setValueAtTime([0,0,235,130,95][s.machine],t);motor.frequency.exponentialRampToValueAtTime(58,t+.13);
 gain.gain.setValueAtTime(.075,t);gain.gain.exponentialRampToValueAtTime(.001,t+.15);
 motor.connect(gain);gain.connect(audio.destination);motor.start(t);motor.stop(t+.16);
 }
 if(type==='cut'){const n=Math.ceil(audio.sampleRate*.07),buffer=audio.createBuffer(1,n,audio.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();src.buffer=buffer;filter.type='bandpass';filter.frequency.setValueAtTime(2200,t);filter.frequency.exponentialRampToValueAtTime(500,t+.065);g.gain.value=.065;src.connect(filter);filter.connect(g);g.connect(audio.destination);src.start();return;}
 const o=audio.createOscillator(),g=audio.createGain();o.type='sine';const f=type==='bonus'?1320:type==='sell'?860:type==='order'?1050:type==='error'?180:620;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(type==='error'?.7:1.12),t+.07);g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0001,t+.11);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.13);
 }catch(e){}}
function save(){if(!started)return;try{localStorage.setItem(STORE,JSON.stringify(s));saved=G.restore(s);$('saveNote').textContent='丰收已保存';dirty=false;}catch(e){$('saveNote').textContent='暂时无法存档，请保持当前页面';}}
function clearInput(cancel=true){keys.clear();stick={x:0,y:0};joyPointer=null;$('joystickStick').style.transform='';if(cancel)setDestination(null);}
function modal(id){clearInput();if(!$(id).open)$(id).showModal();save();}
function setDestination(p,label='前往目标'){destination=p;renderer.setDestination(p);$('routeCard').hidden=!p;if(p)$('routeText').textContent=label;}
function navigate(p,label){if(!started||s.won&&!s.continuing)return;
 setDestination({...p},label);soundFx('click');canvas.focus({preventScroll:true});}
function nearestCrop(plotId){const ready=s.crops.filter(c=>s.unlocked[c.plot]&&c.readyAt<=s.time&&(plotId===undefined||c.plot===plotId));return ready.sort((a,b)=>G.distance(a,s.player)-G.distance(b,s.player))[0]||s.crops.find(c=>s.unlocked[c.plot]&&(plotId===undefined||c.plot===plotId));}
function sweep(id){
 const ready=s.crops.filter(c=>s.unlocked[c.plot]&&c.readyAt<=s.time&&(id===undefined||c.plot===id));
 const first=ready.sort((a,b)=>G.distance(a,s.player)-G.distance(b,s.player))[0];
 if(!first||s.bag.length>=G.stats(s).capacity){
  if(s.bag.length)navigate(G.MARKET,'回集市卸货');else toast('这片田还在生长，稍后再来。');
  return;
 }
 const batch=ready.filter(c=>c.plot===first.plot).map(c=>({c,season:c.season}));
 navigate({...first,batch},'扫田 · '+G.PLOTS[first.plot].name);
}
function toField(){if(s.machine===4)return sweep(G.order(s)?.key==='cornSold'&&s.unlocked[1]?1:undefined);const o=G.order(s),c=nearestCrop(o?.key==='cornSold'&&s.unlocked[1]?1:undefined);if(!s.sales&&s.bag.length<G.stats(s).capacity){navigate({x:685,y:390,firstRun:true},'去麦田装满第一篓');return;}if(c)navigate(c,'去'+G.PLOTS[c.plot].name+'收割');}
function nearestTree(){
 return s.trees.filter(t=>t.fruit).sort((a,b)=>G.distance(a,s.player)-G.distance(b,s.player))[0];
}
function orchardAction(tree=nearestTree()){
 if(!s.bridge){openShop('land');return;}
 if(s.bag.length===G.stats(s).capacity){navigate(G.MARKET,'送货到集市');return;}
 if(!tree){toast('果子还在长，稍等几秒再来。');return;}
 if(G.distance(tree,s.player)>85){navigate(tree,'前往苹果树，靠近后摇树');return;}
 const result=G.action(s,{type:'shake',id:s.trees.indexOf(tree)});
 if(!result.ok){toast(result.reason);return;}
 setDestination(null);renderer.emit(result,s);soundFx('order');save();updateHud();
}
function jobRoute(){
 const j=G.job(s),held=s.bag.filter(i=>i.plot===j.plot).length;
 if(s.bag.length>=G.stats(s).capacity||held+s.jobCount>=j.target)return '回集市';
 if(j.plot==='orchard')return nearestTree()&&G.distance(s.player,nearestTree())<=85?'摇苹果':'去果园';
 return j.plot===2?'去南坡':'去玉米地';
}
function followJob(){
 const j=G.job(s);
 if(jobRoute()==='回集市')return navigate(G.MARKET,'回集市交货');
 if(j.plot==='orchard')return orchardAction();
 const c=nearestCrop(j.plot);
 if(c)s.machine===4?sweep(j.plot):navigate(c,'收割'+j.label);
}
function orchardHud(full){
 const button=$('landButton'),tree=nearestTree(),near=tree&&G.distance(s.player,tree)<=85;
 const action=!s.bridge?'修复木桥':full?'回集市':near?'摇苹果':s.player.x>G.RIVER.east?'下一棵':'去果园';
 if(button.textContent!==action){button.textContent=action;button.style.cssText='min-height:42px;font-size:13px;text-align:center';}
 if(s.player.x>G.RIVER.west)$('fieldLabel').textContent=s.player.x>G.RIVER.east?'东岸苹果园':'丰收木桥';
 if(!s.bridge){
  $('hintText').textContent='河对岸有座苹果园。攒够 160 金币，点「修复木桥」。';
 }else if(!full){
  $('hintText').textContent=near?'点「摇苹果」或按空格键，摇下红苹果。每个值 6 金币。':s.fruitBonus?'果园订单完成！麦田和果园都可以继续收获。':'点果树或右上角按钮前往，靠近后摇树，每个苹果值 6 金币。';
 }
 if(s.fruitBonus){
  const j=G.job(s);
  $('orderNumber').textContent='委托 '+(s.jobsDone+1);
  $('orderTitle').textContent=j.name;
  $('orderText').textContent='交付 '+j.target+' 份'+j.label;
  $('orderFill').style.width=s.jobCount/j.target*100+'%';
  $('orderCount').textContent=s.jobCount+' / '+j.target;
  $('orderReward').textContent='奖励 ◉ '+j.reward;
  $('goalButton').textContent=jobRoute()+' ↗';
  $('hintText').textContent='每完成三份委托，集市挂一面彩旗。阿禾送货也算！';
  return;
 }
 const goal=s.bridge?24:G.BRIDGE_PRICE,progress=Math.min(goal,s.bridge?s.appleSold:s.coins);
 $('orderNumber').textContent='东岸 · '+(s.bridge?'02':'01');
 $('orderTitle').textContent=s.fruitBonus?'绿洲自由经营':s.bridge?'果园第一单':'重建丰收木桥';
 $('orderText').textContent=s.fruitBonus?'苹果订单已交付，欢迎随时回来。':s.bridge?'向集市交付 24 个苹果':'攒够 160 金币，去河对岸摘苹果';
 $('orderFill').style.width=progress/goal*100+'%';
 $('orderCount').textContent=progress+' / '+goal;
 $('orderReward').textContent=s.fruitBonus?'订单已完成':s.bridge?'奖励 ◉ 120':'解锁东岸果园';
 $('goalButton').textContent=action+' ↗';
}
function start(resume=false){for(const d of document.querySelectorAll('dialog[open]'))d.close();s=resume&&saved?G.restore(saved):G.create();started=true;dirty=true;clearInput();fullNotified=false;$('titleScreen').hidden=true;renderer.resize();renderer.snap(s);updateHud();save();soundFx('click');if(s.won&&!s.continuing)win();else if(resume)toast(s.bridge?'欢迎回来，果园和麦田都在等你。':'欢迎回来，麦子还在等你。');canvas.focus({preventScroll:true});}
function restart(){modal('confirmDialog');}
function doAction(a){const r=G.action(s,a);if(!r.ok){toast(r.reason);soundFx('error');return;}dirty=true;soundFx(r.type==='unlock'?'order':'upgrade');toast(r.message);save();updateHud();shopContent();if(r.type==='party'){
  $('shopDialog').close();navigate({...G.MARKET},'去丰收节集市');soundFx('order');
 }if(r.type==='bridge'){$('shopDialog').close();}if(r.type==='win'){for(const d of document.querySelectorAll('dialog[open]'))d.close();renderer.snap(s);win();}}
function win(){const t=s.winTime||s.time;$('winStats').innerHTML=`<div><strong>${s.harvested}</strong><span>收割份数</span></div><div><strong>${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}</strong><span>收获时光</span></div><div><strong>${s.chain.best}</strong><span>最高连割</span></div>`;modal('winDialog');}
function openShop(t='tools'){if(!started)return;tab=t;shopContent();modal('shopDialog');}
function buyButton(action,cost,okay,finished=false){const attrs=Object.entries(action).map(([k,v])=>`data-${k}="${v}"`).join(' ');return`<button class="buy-button" ${attrs} ${!okay||finished?'disabled':''}>${finished?'已完成':'◉ '+cost}<small>${finished?'已解锁':'点击购买'}</small></button>`;}
function fairPanel(){
 const f=s.fair,{hearts,tickets,left,ready}=G.festival(s);
 let html='<div class="fair-banner"><strong>第 '+(f.round+(left?0:1))+' 届丰收节</strong><span>节日券 × '+tickets+'</span></div>';
 html+=G.WISHES.map((w,i)=>{
  const here=s.town.invite>i,done=hearts[i]>f.round;
  const note=!here?'等入住':done?'已备好':f.goods[i]%w.need+' / '+w.need;
  return '<div class="wish"><b>'+G.TOWN.names[i]+' <em>♥ '+hearts[i]+'</em></b><div><strong>'+w.name+' × '+w.need+'</strong><p>'+w.story+'</p></div><b>'+note+'</b></div>';
 }).join('');
 html+='<div class="mill-row"><div><strong>节日集市 · 每份多卖 1 金</strong><p>三人各备一单，开节 60 秒。已多赚 '+f.bonus+' 金。</p></div><button class="buy-button" data-type="party" '+(left||!ready?'disabled':'')+'>'+(left?'余 '+left+' 秒':ready?'开丰收节':'筹备中')+'</button></div>';
 html+='<div class="prizes">'+G.PRIZES.map((name,i)=>'<button data-type="prize" data-id="'+i+'" '+(tickets<=i||f.prizes[i]?'disabled':'')+'>'+name+'<small>'+(f.prizes[i]?'已布置':(i+1)+' 张券')+'</small></button>').join('')+'</div>';
 return html;
}
function townPanel(){
 const t=s.town,T=G.TOWN;
 const row=(id,title,copy)=>{
  const cost=T[id][t[id]],full=id==='invite'&&t.house===t.invite;
  const button=!cost?'已完成':full?'先建房':buyButton({type:'town',id},cost,s.coins>=cost);
  return '<div class="mill-row"><div><strong>'+title+'</strong><p>'+copy+'</p></div>'+button+'</div>';
 };
 return '<div class="street"><canvas width="604" height="216" aria-label="住宅入住情况"></canvas><button class="buy-button" id="visitStreet">去住宅街 →</button></div>'+
 row('house','彩顶小屋 · '+t.house+' / 3','每栋住一人，空房 '+(t.house-t.invite)+' 间。')+
 row('invite',t.invite<3?'邀请'+T.names[t.invite]+'入住':'邻居到齐啦','每位居民让每 10 份货多卖 1 金，阿禾送货也算。')+
 row('road',T.roads[t.road]+(t.road<2?' → '+T.roads[t.road+1]:' · 已铺好'),'你和阿禾在路上提速 '+(20*t.road)+'%'+(t.road<2?' → '+(20*t.road+20)+'%':'')+'。');
}
function millPanel(){
 const m=s.mill,fees=m.lines.reduce((sum,l,i)=>sum+l.done*G.RECIPES[i].fee,0);
 let html='<div class="mill-head"><img src="独立素材/factory.png" alt=""><div><strong>'+(m.built?'累计加工费 · '+fees+' 金':'集市代工坊')+'</strong><p>建厂后卖货照常收钱，集市再付加工费。阿禾送货也算。</p></div></div>';
 if(!m.built)html+='<div class="mill-row">建造加工厂 · 开启三条生产线'+buyButton({type:'build'},G.BUILD,s.coins>=G.BUILD)+'</div>';
 G.RECIPES.forEach((r,i)=>{
  const l=m.lines[i],left=Math.ceil(l.end-s.time),ready=l.stock>=r.need;
  const label=l.end?'余 '+left+' 秒':!m.built?'待建厂':m.worker?'等原料':ready?'开工':'缺 '+(r.need-l.stock)+' 份';
  const progress=l.end?1-(l.end-s.time)/r.seconds:Math.min(1,l.stock/r.need);
  html+='<div class="mill-row"><div><strong>'+r.raw+' × '+r.need+' → '+r.product+'</strong> · '+r.seconds+' 秒 / +'+r.fee+' 金<p>库存 '+l.stock+' 份　已交 '+l.done+' 批</p><div class="mill-track"><i style="width:'+progress*100+'%"></i></div></div><button class="buy-button" data-type="process" data-id="'+i+'" '+(!m.built||l.end||!ready||m.worker?'disabled':'')+'>'+label+'</button></div>';
 });
 if(m.built)html+='<div class="mill-row"><div><strong>工人阿满 · '+(m.worker?'已上岗':'一次雇用')+'</strong><p>三条线独立开工，料够自动接下一批。</p></div>'+(m.worker?'自动生产':buyButton({type:'hire'},G.HIRE,s.coins>=G.HIRE))+'</div>';
 return html;
}
function shopContent(){
 $('shopCoins').textContent=s.coins;for(const b of document.querySelectorAll('[data-tab]'))b.classList.toggle('active',b.dataset.tab===tab);const st=G.stats(s);let html='';
 if(tab==='tools')for(const[id,d]of Object.entries(G.UPGRADES)){const lv=s.levels[id],cost=d.costs[lv],delta=id==='blade'?`${st.range} → ${st.range+18} 范围`:id==='bag'?`${st.capacity} → ${st.capacity+28} 容量`:`${st.speed} → ${st.speed+29} 移速`;html+=`<div class="shop-item"><span class="item-icon">${d.icon}</span><div><div class="item-title">${d.name}<span class="item-level">LV.${lv+1} / 4</span></div><p class="item-copy">${d.labels[lv]}${cost===undefined?'':' → '+d.labels[lv+1]}<br>${d.description}</p><span class="item-benefit">${cost===undefined?'已经满级，尽情收割吧。':delta}</span></div>${buyButton({type:'upgrade',id},cost,s.coins>=cost,cost===undefined)}</div>`;}
 if(tab==='garage'){
  for(const [id,m] of G.MACHINES.entries()){
   const t=G.stats(s,id),current=id===s.machine,owned=id<=s.garage,locked=id>s.garage+1,heavy=s.bag.length>t.capacity;
   const label=current?'已装备':owned?'换装':'◉ '+m.cost;
   const note=current?'使用中':heavy?'先卸货':owned?'免费':locked?'先买上档':s.coins<m.cost?'差 '+(m.cost-s.coins)+' 金':'购买装备';
   html+='<div class="shop-item rig '+(current?'equipped':'')+'"><canvas width="232" height="148" data-preview="'+id+'"></canvas><div><div class="item-title">'+m.name+'</div><p class="item-copy">'+m.desc+'</p><span class="item-benefit">范围 '+t.range+' · 容量 '+t.capacity+' · 移速 '+t.speed+'</span></div><button class="buy-button" data-type="machine" data-id="'+id+'" '+(current||heavy||locked||!owned&&s.coins<m.cost?'disabled':'')+'>'+label+'<small>'+note+'</small></button></div>';
  }
 }
 if(tab==='land'){
  if(s.irrigated)html+='<div class="shop-item"><span class="item-icon">≋</span><div><div class="item-title">丰收木桥</div><p class="item-copy">过桥到东岸果园，摇下红苹果。</p><span class="item-benefit">每个 6 金币 · 交付 24 个另奖 120</span></div>'+buyButton({type:'bridge'},G.BRIDGE_PRICE,s.coins>=G.BRIDGE_PRICE,s.bridge)+'</div>';
  for(const p of G.PLOTS.slice(1,3)){const done=s.unlocked[p.id];html+=`<div class="shop-item"><span class="item-icon">${p.crop==='corn'?'♧':'✧'}</span><div><div class="item-title">${p.name}</div><p class="item-copy">${p.cols*p.rows} 处作物 · 每份 ${p.price} 金币<br>${p.id===1?'新的作物，更高的卖价。':'更大的面积，让宽刃镰刀发挥实力。'}</p><span class="item-benefit">${done?'已开垦，靠近就能收割。':p.id===2&&!s.unlocked[1]?'先开垦甜玉米地。':'购买后立即成熟，无需等待。'}</span></div>${buyButton({type:'unlock',id:p.id},p.cost,s.coins>=p.cost&&(p.id!==2||s.unlocked[1]),done)}</div>`;}
  const req=[s.unlocked[2]?'✓ 南坡已开垦':'○ 开垦南坡大麦田',s.claimed.length>=3?'✓ 完成前 3 份订单':'○ 完成前 3 份订单'];html+=`<div class="shop-item"><span class="item-icon">✳</span><div><div class="item-title">修复灌溉塔</div><p class="item-copy">让荒地变成绿洲，作物再生速度提升。<br>${req.join('<br>')}</p><span class="item-benefit">修好后可以修桥，开启东岸果园</span></div>${buyButton({type:'tower'},280,s.coins>=280&&s.unlocked[2]&&s.claimed.length>=3,s.irrigated)}</div>`;
 }
 if(tab==='helper')html=`<div class="helper-portrait"><span>♧</span><div><h3>阿禾与小推车</h3><p>“你安心割，我来运。”<br>一位跑得快、从不偷懒的运输队友。</p></div></div><div class="item-copy">当你的背篓超过六成，阿禾会接走最多 28 份作物，推往集市出售，再回来找你。作物出售的钱全部归营地。<br><br>助手负责运输，不会替你收割。你仍然是这片田的主角。</div><span class="item-benefit">${s.helper?'阿禾已加入收割队。':!s.unlocked[1]?'开垦玉米地后可雇用。':'雇用一次，持续帮忙运输。'}</span><div class="helper-buy">${buyButton({type:'helper'},G.HELPER_PRICE,s.coins>=G.HELPER_PRICE&&s.unlocked[1],!!s.helper)}</div>`;
 if(tab==='town'||tab==='fair'){
  const fair=tab==='fair';
  html='<div class="town-links"><button id="townPage" class="'+(!fair?'on':'')+'">住宅街</button><button id="fairPage" class="'+(fair?'on':'')+'">丰收节 · '+G.festival(s).tickets+' 券</button></div>'+(fair?fairPanel():townPanel());
  document.querySelector('[data-tab=town]').classList.add('active');
 }
 if(tab==='mill')html=millPanel();
 $('shopContent').innerHTML=html;
 if($('fairPage'))for(const page of ['fair','town'])$(page+'Page').onclick=()=>{tab=page;shopContent();};
 $('shopDialog').querySelector('h2').textContent=tab==='fair'?'邻里委托':tab==='town'?'住宅街 · '+s.town.invite+' 位居民':tab==='mill'?'锈谷加工厂':tab==='garage'?'农机库 · '+G.MACHINES[s.machine].name:'好工具，多收一片。';
 $('shopDialog').querySelector('.shop-footnote').textContent=tab==='fair'?'入住后卖货自动交单，阿禾代送也算。每单好感 +1、节日券 +1，余量留到下届。':tab==='town'?'居民累计加价 '+s.town.income+' 金 · 零头会留到下次卖货。':tab==='mill'?'关掉窗口才开始计时，完工自动收款。暂停或离线时保留进度。':tab==='garage'?'按顺序购买，自动装备。已购装备可免费换用，工具升级始终生效。':'收割无需购买种子，作物会自动再生。关掉窗口即可继续。';
 if(tab==='town'){
  renderer.streetPreview($('shopContent').querySelector('canvas'),s);
  $('visitStreet').onclick=()=>{$('shopDialog').close();navigate({x:470,y:992},'去集市南边的住宅街');};
 }
 for(const el of $('shopContent').querySelectorAll('[data-preview]'))renderer.preview(el,s,Number(el.dataset.preview));
 for(const b of $('shopContent').querySelectorAll('[data-type]'))b.onclick=()=>doAction({type:b.dataset.type,id:b.dataset.id==='undefined'?undefined:/^\d+$/.test(b.dataset.id||'')?Number(b.dataset.id):b.dataset.id});
}
function chainHud(full){
 const {hits,until}=s.chain,active=hits>0&&!full;
 $('chainMeter').hidden=!active;$('fieldLabel').hidden=active;
 if(!active)return;
 const toGo=4-hits%4;
 $('chainLabel').textContent=hits+' 连割 · '+(hits%4?'再割 '+toGo+' 刀加价':'本刀 +'+Math.min(6,hits/2)+' 金');
 $('chainLeft').style.transform='scaleX('+Math.max(0,(until-s.time)/G.CHAIN_WINDOW)+')';
}
function openMap(){

 $('mapStats').textContent='金币 '+s.coins+'　·　已开宝箱 '+s.opened+'　·　西境 '+(+s.unlocked[3]+ +s.unlocked[4])+'/2';
 const zone=s.player.x< -450?0:s.player.x<180?1:G.distance(s.player,G.MARKET)<115?2:-1;
 $('atlas').querySelectorAll('span').forEach((mark,i)=>mark.classList.toggle('here',i===zone));
 const rows=[];
 for(const id of [3,4]){
  const p=G.PLOTS[id],open=s.unlocked[id],box=G.treasure(s,id),req=G.requirement(s,id);
  const mark=$('atlas').querySelectorAll('span')[4-id];
  mark.classList.toggle('fog',!open);
  mark.textContent=open?p.name:'迷雾 · '+p.name;
  const note=open?(box?'宝箱已出现':Math.ceil(s.boxes[id-3].ready-s.time)+' 秒后刷新'):req||'开拓后立即成熟';
  rows.push('<div class="westRow"><div><strong>'+p.name+'</strong><small>每份 '+p.price+' 金 · '+note+'</small></div>'+
   (box?'<button class="box" data-box="'+id+'">寻宝</button>':'')+
   '<button data-plot="'+id+'" '+(!open&&(req||s.coins<p.cost)?'disabled':'')+'>'+(open?'去收割':'开拓 '+p.cost+' 金')+'</button></div>');
 }
 $('mapRows').innerHTML=rows.join('');
 modal('westMap');
}
$('mapButton').onclick=openMap;
$('mapRows').onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const id=Number(b.dataset.box||b.dataset.plot),p=G.PLOTS[id];
 if(!s.unlocked[id]){
  const result=G.action(s,{type:'unlock',id});if(!result.ok)return;
  soundFx('order');save();updateHud();toast(p.name+'已开拓，迷雾散开了！');
 }
 $('westMap').close();
 if(b.dataset.box)return navigate(G.treasure(s,id),'寻找'+p.name+'的宝箱');
 if(s.machine===4)return sweep(id);
 if(s.bag.length>=G.stats(s).capacity)return navigate(G.MARKET,'满篓了，先回集市');
 const center={x:p.x+p.cols*11,y:p.y+p.rows*12};
 const target=s.crops.filter(c=>c.plot===id&&c.readyAt<=s.time).sort((a,b)=>G.distance(a,center)-G.distance(b,center))[0];
 navigate(target||center,'去'+p.name+'收割');
};
function updateHud(){
 $('mapButton').hidden=!started;
 $('mapButton').classList.toggle('ready',[3,4].some(id=>!s.unlocked[id]&&!G.requirement(s,id)&&s.coins>=G.PLOTS[id].cost));
 if(!s.irrigated&&$('landButton').textContent.indexOf('开垦农田')<0){$('landButton').removeAttribute('style');$('landButton').innerHTML='<span>＋</span>开垦农田';}
 const st=G.stats(s),value=G.totalValue(s.bag)+(s.fair.end?s.bag.length:0)+Math.floor((s.town.credit+s.bag.length*s.town.invite)/10),full=s.bag.length>=st.capacity,o=G.order(s);$('coinValue').textContent=s.coins;$('bagCount').innerHTML=s.bag.length+` <small>/ ${st.capacity}</small>`;$('bagFill').style.width=s.bag.length/st.capacity*100+'%';$('bagLabel').textContent=s.machine?(full?'已满 · ':'')+G.MACHINES[s.machine].name:s.levels.bag===3?(full?'车满啦！':'双轮丰收车'):full?'背篓满啦！':'背篓';$('bagPanel').classList.toggle('full',full);$('bagValue').textContent=s.bag.length?`带回集市可卖 ◉ ${value}`:'装满后回集市出售';$('helperStatus').textContent=s.helper?(s.helper.mode==='deliver'?'阿禾送货中':'阿禾跟随中'):'';
 $('orderNumber').textContent=o?String(G.ORDERS.indexOf(o)+1).padStart(2,'0')+' / 04':'04 / 04';$('orderTitle').textContent=o?o.name:s.irrigated?'绿洲自由经营':'最后一件事';$('orderText').textContent=o?o.text:s.irrigated?'麦浪与水流，都在这里。':'修复灌溉塔，让荒地重新变绿';$('orderFill').style.width=o?Math.min(100,s[o.key]/o.target*100)+'%':'100%';$('orderCount').textContent=o?`${Math.min(s[o.key],o.target)} / ${o.target}`:s.irrigated?'已完成':'待修复';$('orderReward').textContent=o?'奖励 ◉ '+o.reward:s.irrigated?'继续收下每一份快乐':'最终目标 · ◉ 280';$('goalButton').textContent=!o&&!s.irrigated?'去修塔 ↗':'去收割 ↗';
 $('hintBanner').classList.toggle('full',full);let hint='带星标的作物卖十倍，连割越多加价越高。';if(s.harvested===0)hint='走进麦田自动收割。连续挥镰 4 刀，卖货时多赚 2 金。';else if(!s.sales)hint=full?'背篓装满了，点击「回集市」卖出第一车粮食。':'麦子收进背篓了！装满后回集市换成金币。';else if(full)hint=s.helper?'阿禾在路上，也可以先回集市卖货。':'背篓满了！回集市卖货，或升级背包容量。';else if(!s.unlocked[1])hint=s.coins>=85?'金币够了！开垦玉米地，每份玉米可以卖 3 金。':'找找带星标的作物，能卖十倍价。也可以先升级镰刀。';else if(!s.helper)hint='玉米更值钱；雇用阿禾后，可以边收割边自动运货。';else if(!s.unlocked[2])hint='阿禾忙着运输，向南坡扩地吧。';else if(!s.irrigated)hint='完成前三份订单，再到「农田」修复灌溉塔。';else hint='水流回来了！作物长得更快，继续享受丰收吧。';$('hintText').textContent=hint.replaceAll('背篓',s.levels.bag===3?'推车':'背篓');
 const p=G.PLOTS.find(p=>s.unlocked[p.id]&&s.player.x>p.x-50&&s.player.x<p.x+p.cols*25+30&&s.player.y>p.y-60&&s.player.y<p.y+p.rows*25+30);$('fieldLabel').innerHTML='<span></span>'+(p?p.name:G.distance(s.player,G.MARKET)<110?'锈谷集市':'风吹麦浪 · 锈谷农场');
 if(s.irrigated)orchardHud(full);
 else if(o&&o.key==='cornSold'&&!s.unlocked[1])$('goalButton').textContent='开玉米地 ↗';
 else if(o&&full)$('goalButton').textContent='回集市 ↗';
 if(!full){
  if(s.player.x<180){
   const id=s.player.x< -450?4:3;
   if(!p)$('fieldLabel').textContent=id===3?'西境 · 风铃坡':'西境 · 琥珀谷';
   $('hintText').textContent=G.treasure(s,id)?'附近有宝箱！打开地图点「寻宝」，靠近自动领取。':id===3&&!s.unlocked[4]?'卖出向日葵 '+Math.min(24,s.sunSold)+' / 24，攒够 140 金就能开拓南瓜田。':'点「地图」查看宝箱刷新时间，或前往另一片田。';
  }else if(!s.unlocked[3]&&s.claimed.includes('first')&&s.coins>=45&&!s.irrigated)$('hintText').textContent='西边起雾了！点顶部「地图」，花 45 金开拓向日葵田。';
 }
 const sweepMode=s.machine===4;
 if($('fieldButton').dataset.sweep!==String(sweepMode)){
  $('fieldButton').dataset.sweep=String(sweepMode);$('fieldButton').textContent=sweepMode?'扫田':'去麦田';
  $('fieldButton').title=sweepMode?'自动收割最近一片成熟作物并回集市':'前往成熟作物';
 }
 if(destination?.batch)$('hintText').textContent='正在自动收割，移动或点路线旁的 × 可接管。';
 if(sweepMode&&!destination&&!full)$('hintText').textContent='点「扫田」收最近一片田，收完自动回集市。移动可随时接管。';
 if(!s.garage&&s.coins>=55&&s.coins<85&&!full)$('hintText').textContent='打开「升级工具 → 农机库」，55 金就能换上双持镰刀。';
 chainHud(full);
 const premium=s.bag.reduce((sum,item)=>sum+(item.extra||0),0);
 if(premium)$('bagValue').textContent='可卖 '+value+' 金（含加价 '+premium+'）';
 const available=s.mill.built&&!s.mill.worker&&s.mill.lines.some((l,i)=>!l.end&&l.stock>=G.RECIPES[i].need);
 const running=s.mill.lines.filter(l=>l.end).length;
 const fair=G.festival(s);
 $('shopButton').querySelector('small').textContent=fair.left?'丰收节 · '+fair.left+' 秒':fair.ready?'小镇 · 可开节':available?'加工厂 · 可开工':running?'加工中 · '+running+' 条线':'农机库 · 小镇';
 $('shopDot').hidden=!fair.ready&&!available&&!(G.MACHINES[s.garage+1]?.cost<=s.coins)&&!Object.entries(G.UPGRADES).some(([id,d])=>d.costs[s.levels[id]]<=s.coins);$('seasonLabel').textContent=fair.left?'丰收节 '+fair.left+' 秒 · 每份 +1 金':(s.irrigated?'绿洲季':'暖阳季')+' · 丰收第 '+(1+Math.floor(s.time/120))+' 天';
}
function events(list){for(const e of list){renderer.emit(e,s);if(e.type==='wish'){soundFx('bonus');toast(e.name+'的委托完成！好感和节日券 +'+e.count);}if(e.type==='fairEnd')toast('丰收节圆满结束！去小镇看看下一届的准备进度。');if(e.type==='processed'){soundFx('bonus');toast(e.name+'交货！加工费 +'+e.amount+' 金');}if(e.type==='chest'){soundFx('bonus');toast('打开宝箱！获得 '+e.amount+' 金币');save();updateHud();}if(['cut','sell','order'].includes(e.type))soundFx(e.type);if(e.type==='cut'&&(e.bonus||e.crops.some(c=>c.star)))soundFx('bonus');if(e.type==='order')toast(e.name+'完成！奖励 '+e.amount+' 金币');if(e.type==='cut'&&e.full&&!fullNotified){toast(s.machine>=2?'货箱已满，回集市卸货！':s.levels.bag===3?'推车装满啦，回集市卖货！':'背篓满啦，回集市卖货！');fullNotified=true;}if(e.type==='sell'||e.type==='handoff')fullNotified=false;dirty=true;}}
function movement(dt){
 let x=0,y=0;if(keys.has('KeyW')||keys.has('ArrowUp'))y--;if(keys.has('KeyS')||keys.has('ArrowDown'))y++;if(keys.has('KeyA')||keys.has('ArrowLeft'))x--;if(keys.has('KeyD')||keys.has('ArrowRight'))x++;
 if(Math.hypot(stick.x,stick.y)>.1){x=stick.x;y=stick.y;}if(x||y){setDestination(null);const w=HarvestRender.unproject(x,y);return w;}
 if(destination?.batch){
  const batch=destination.batch.filter(t=>t.c.season===t.season);
  if(!batch.length||s.bag.length>=G.stats(s).capacity){
   setDestination({...G.MARKET},'扫田结束 · 回集市卸货');
  }else if(!batch.some(t=>t.c.id===destination.id)){
   const next=batch.reduce((a,b)=>G.distance(a.c,s.player)<G.distance(b.c,s.player)?a:b).c;
   setDestination({...next,batch},'扫田 · 剩余 '+batch.length+' 份');
  }else if(G.distance(s.player,destination)<5)return{x:0,y:0};
 }
 if(destination?.firstRun){
  if(s.bag.length>=G.stats(s).capacity){setDestination(null);return{x:0,y:0};}
  if(G.distance(s.player,destination)<5){
   const next=nearestCrop(0);
   if(next&&next.readyAt<=s.time){
    if(G.distance(next,s.player)<5)return {x:0,y:0};
    setDestination({...next,firstRun:true},'装满第一篓');
   }
  }
 }
 if(destination){const goal=G.waypoint(s.player,destination),dx=goal.x-s.player.x,dy=goal.y-s.player.y,d=Math.hypot(dx,dy);if(G.distance(s.player,destination)<5||d<.01){setDestination(null);return{x:0,y:0};}const stride=Math.max(d,G.stats(s).speed*G.pace(s,s.player)*dt);return{x:dx/stride,y:dy/stride};}return{x:0,y:0};
}
function paused(){return !started||!loaded||document.hidden||!!document.querySelector('dialog[open]');}
function frame(t){const dt=Math.min(.05,Math.max(0,(t-last)/1000||0));last=t;let moving=false;if(!paused()){
  const input=movement(dt);moving=!!(input.x||input.y);events(G.step(s,dt,input));activeTime+=dt;dirty=true;saveClock+=dt;if(saveClock>2){if(dirty)save();saveClock=0;}hudClock+=dt;if(hudClock>.09){updateHud();hudClock=0;}
 }if(started)renderer.draw(s,paused()?0:dt,moving);requestAnimationFrame(frame);}
function joy(e){if(joyPointer!==e.pointerId)return;const r=$('joystick').getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy),max=32,mag=Math.min(1,Math.max(0,(d-7)/(max-7)));stick=d>7?{x:dx/d*mag,y:dy/d*mag}:{x:0,y:0};$('joystickStick').style.transform=`translate(${d?dx/d*Math.min(d,max):0}px,${d?dy/d*Math.min(d,max):0}px)`;setDestination(null);}
$('joystick').addEventListener('pointerdown',e=>{if(!started||paused())return;e.preventDefault();joyPointer=e.pointerId;$('joystick').setPointerCapture(e.pointerId);joy(e);});$('joystick').addEventListener('pointermove',joy);for(const name of ['pointerup','pointercancel','lostpointercapture'])$('joystick').addEventListener(name,e=>{if(joyPointer!==e.pointerId)return;joyPointer=null;stick={x:0,y:0};$('joystickStick').style.transform='';});
canvas.addEventListener('pointerdown',e=>{if(paused()||e.button!==0)return;e.preventDefault();const r=canvas.getBoundingClientRect(),p=renderer.world(e.clientX-r.x,e.clientY-r.y);
 if(p.x<G.westLimit(s)&&!s.unlocked[4]){openMap();return;}
 for(const id of [3,4]){
  const box=G.treasure(s,id);
  if(box&&Math.hypot(box.x-p.x,box.y-p.y-22)<45){navigate(box,'去开宝箱');return;}
 }
 if(p.x>G.RIVER.west){
  if(!s.bridge){openShop('land');return;}
  if(p.x<G.RIVER.east)p.y=G.RIVER.y;
  const tree=s.trees.find(t=>Math.abs(p.x-t.x+(p.y-t.y)*.24)<47&&p.y>t.y-144&&p.y<t.y+6);
  if(tree){orchardAction(tree);return;}
 }
 let locked=G.PLOTS.find(f=>!s.unlocked[f.id]&&p.x>f.x-20&&p.x<f.x+f.cols*25&&p.y>f.y-20&&p.y<f.y+f.rows*25);if(locked){openShop('land');return;}if(G.distance(p,G.TOWER)<65){openShop('land');return;}navigate({x:Math.max(G.westLimit(s),Math.min(G.BOUNDS.right,p.x)),y:Math.max(G.BOUNDS.top,Math.min(G.BOUNDS.bottom,p.y))},'正在前往选定位置');});
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(e.code==='Escape'){if(!started)return;if(document.querySelector('dialog[open]'))return;e.preventDefault();modal('menuDialog');return;}if(paused())return;
 if(e.code==='Space'&&s.bridge&&!e.target.matches('button,a')){e.preventDefault();if(!e.repeat)orchardAction();return;}
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();keys.add(e.code);setDestination(null);}if(!e.repeat&&e.code==='KeyE'){e.preventDefault();openShop();}if(!e.repeat&&e.code==='KeyM'){e.preventDefault();navigate(G.MARKET,'回集市自动出售');}});
document.addEventListener('keydown',e=>{if(e.repeat&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{clearInput();save();});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();save();}});window.addEventListener('pagehide',save);
for(const d of document.querySelectorAll('dialog')){d.addEventListener('close',()=>{clearInput(d.id!=='westMap'&&d.id!=='shopDialog');canvas.focus({preventScroll:true});save();});}
$('winDialog').addEventListener('cancel',e=>e.preventDefault());
$('startButton').onclick=()=>{if(saved)restart();else start(false);};$('continueButton').hidden=!saved;$('continueButton').onclick=()=>start(true);$('confirmRestart').onclick=()=>start(false);$('restartButton').onclick=restart;$('winRestart').onclick=restart;
$('keepPlaying').onclick=()=>{s.continuing=true;$('winDialog').close();save();updateHud();toast('下一站：修复木桥，去东岸果园！');};
$('shopButton').onclick=()=>openShop('tools');$('landButton').onclick=()=>s.bridge?orchardAction():openShop('land');$('pauseButton').onclick=()=>{if(started)modal('menuDialog');};$('helpButton').onclick=()=>modal('helpDialog');for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{tab=b.dataset.tab;shopContent();soundFx('click');};
$('soundButton').onclick=()=>{sound=!sound;settings();if(sound)soundFx('click');};$('motionButton').onclick=()=>{reduced=!reduced;settings();};$('fieldButton').onclick=toField;$('marketButton').onclick=()=>navigate(G.MARKET,'回集市自动出售');$('goalButton').onclick=()=>{if(s.fruitBonus)followJob();else if(s.irrigated)orchardAction();else if(!G.order(s)&&!s.irrigated||G.order(s)?.key==='cornSold'&&!s.unlocked[1])openShop('land');else if(s.bag.length===G.stats(s).capacity)navigate(G.MARKET,'回集市自动出售');else toField();};$('cancelRoute').onclick=()=>setDestination(null);
window.addEventListener('resize',()=>{renderer.resize();if(!started)renderer.cover(s);clearInput(false);});renderer.resize();renderer.snap(s);renderer.cover(s);settings();updateHud();$('startButton').disabled=true;renderer.loading.then(ok=>{loaded=true;$('startButton').disabled=false;$('loadMessage').textContent=ok?'电脑：WASD / 方向键 / 点击地面　手机：拖动摇杆':'部分装饰未加载，收割玩法仍可运行。';});requestAnimationFrame(frame);
window.HarvestPlay={snapshot,worldToScreen:p=>{const q=renderer.screen(p),r=canvas.getBoundingClientRect();return{x:q.x+r.x,y:q.y+r.y};},get ready(){return loaded;},get paused(){return paused();},get destination(){return destination?{...destination}:null;}};
})();
