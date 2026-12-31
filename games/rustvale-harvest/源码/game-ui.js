(function(){
'use strict';
const G=window.RustvaleGame,R=window.Rustvale,$=id=>document.getElementById(id),STORE='rustvale-five-nights-v1',SOUND_STORE='rustvale-sfx-v1';
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let state=G.initial(),started=false,selection={kind:'site',id:'bus'},buildingChoice=null,zoom=1,pan={x:0,y:0},drag=null,svgKey='',svgUrl=null,toastTimer,audio=null,sound=true,lastSaved=null,confirmAction=null;
try{sound=localStorage.getItem(SOUND_STORE)!=='off';lastSaved=G.restore(localStorage.getItem(STORE));}catch(e){}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
const pos=(x,z,h=0)=>({x:800+(x-z)*1.04,y:468+(x+z)*.49-h});
function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2800);}
function sfx(kind='click'){
 if(!sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type=kind==='night'?'sine':'triangle';let freq={click:330,collect:740,repair:520,charge:950,night:130,error:180}[kind]||330;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*(kind==='error'?.5:kind==='night'?.6:1.3),t+.11);g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.18);}catch(e){}
}
function soundButton(){$('soundButton').textContent=sound?'♪':'♩';$('soundButton').setAttribute('aria-pressed',String(sound));$('soundButton').setAttribute('aria-label',sound?'关闭音效':'开启音效');}
function save(){try{localStorage.setItem(STORE,JSON.stringify(state));lastSaved=G.restore(state);$('saveStatus').textContent='进度已保存在本机';}catch(e){$('saveStatus').textContent='浏览器未允许存档，本局仍可继续';}}
function viewTransform(){$('world').style.transform=`translate(calc(-50% + ${pan.x}px),calc(-50% + ${pan.y}px)) scale(${zoom})`;$('zoomLevel').textContent=Math.round(zoom*100)+'%';$('zoomOut').disabled=zoom<=.8;$('zoomIn').disabled=zoom>=1.8;}
function showModal(id){if(!$(id).open)$(id).showModal();}
function confirm(title,text,callback){confirmAction=callback;$('confirmTitle').textContent=title;$('confirmText').textContent=text;showModal('confirmDialog');}
function closeDialogs(){for(const d of document.querySelectorAll('dialog[open]'))d.close();}
function start(resume){
 closeDialogs();state=resume&&lastSaved?G.restore(lastSaved):G.initial();started=true;selection={kind:'site',id:'bus'};buildingChoice=null;svgKey='';$('introScreen').hidden=true;sfx('click');save();render();
 if(state.phase==='day')toast(resume?'欢迎回到锈谷。':'先点击巴士旁的绿色标记，回收第一批废料。');
}
function objects(){return state.buildings.map(b=>{const p=G.PLOTS.find(p=>p.id===b.plot),def=G.BUILDINGS[b.type];return{type:def.type,x:p.x,z:p.z,w:p.w,d:p.d,h:b.type==='condenser'?100:49,roof:b.type==='battery'?'roof':'rust',id:'built-'+b.plot};});}
function drawScene(){
 const night=state.phase==='night'||state.phase==='lost',mode=night?'night':state.phase==='won'?'cartoon':state.day===4?'snow':'day';
 const key=mode+JSON.stringify(state.buildings)+state.facilities.factory;
 if(key===svgKey)return;svgKey=key;const result=R.renderGame(mode,objects(),{factory:state.facilities.factory});const next=URL.createObjectURL(new Blob([result.svg],{type:'image/svg+xml'}));$('mapImage').src=next;if(svgUrl)URL.revokeObjectURL(svgUrl);svgUrl=next;
}
function marker(kind,id,name,icon,x,z,h,classes=''){
 const p=pos(x,z,h),button=document.createElement('button');button.className='marker '+classes+(selection.kind===kind&&selection.id===id?' selected':'');button.style.left=p.x/16+'%';button.style.top=p.y/9+'%';button.dataset.kind=kind;button.dataset.id=id;button.setAttribute('aria-label',name);button.setAttribute('aria-pressed',String(selection.kind===kind&&selection.id===id));button.innerHTML=`<span class="pin">${icon}</span><span class="marker-label">${name}</span>`;
 button.onclick=e=>{e.stopPropagation();if(!started||state.phase!=='day')return;if(kind==='plot'&&buildingChoice){perform({type:'build',building:buildingChoice,plot:id},p);return;}selection={kind,id};if(kind!=='plot'){buildingChoice=null;$('buildButton').classList.remove('active');}sfx();renderMarkers();renderInfo();};$('markers').append(button);
}
function renderMarkers(){
 $('markers').replaceChildren();
 for(const[id,f]of Object.entries(G.FACILITIES)){const done=state.facilities[id];marker('facility',id,f.name,done?'✓':f.icon,f.x,f.z,f.h,done?'repaired':'facility');}
 for(const s of G.SITES){const n=state.sites[s.id];marker('site',s.id,s.name,n?'◇':'·',s.x,s.z,s.h,'site'+(!n?' exhausted':'')+(state.day===1&&state.actionsTaken===0&&s.id==='bus'?' pulse':''));}
 for(const p of G.PLOTS){const b=state.buildings.find(b=>b.plot===p.id);if(b){const d=G.BUILDINGS[b.type];marker('built',p.id,d.name,d.icon,p.x+p.w/2,p.z+p.d/2,b.type==='condenser'?120:83,'repaired');}else if(selection.kind==='build'||buildingChoice)marker('plot',p.id,p.name,'＋',p.x+p.w/2,p.z+p.d/2,2,'plot pulse');}
 const disabled=!started||state.phase!=='day';for(const b of $('markers').querySelectorAll('button'))b.disabled=disabled;
}
function hint(){if(!state.facilities.water&&!state.facilities.wind)return'先回收巴士里的零件，再修复水塔和风机。';if(!state.facilities.water)return'先修好蓄水塔，后续黎明会自动收集净水。';if(!state.facilities.wind)return'风机能在每个黎明补充电量，尽早修复更划算。';if(!state.facilities.factory)return'水和电稳定了。现在修复工厂，为信标做准备。';if(state.beacon<3)return'给信标充能需要 10 废料、8 电量和 2 净水。注意留够今夜补给。';return'信标已满格。留足夜间用水和电力，守住最后的夜晚。';}
function renderHud(){
 for(const k of ['scrap','water','energy'])$(k+'Value').textContent=state[k];$('healthValue').innerHTML=state.health+'<em>%</em>';
 const w=G.weather(state);document.querySelector('[data-resource="water"]').classList.toggle('danger',state.water<w.water);document.querySelector('[data-resource="energy"]').classList.toggle('danger',state.energy<w.energy);document.querySelector('[data-resource="health"]').classList.toggle('danger',state.health<40);
 $('dayLabel').textContent='DAY '+String(state.day).padStart(2,'0')+' / 05';$('weatherIcon').textContent=w.icon;$('weatherName').textContent=w.name;$('nightCost').textContent=`今夜需要 ♧ ${w.water} · ϟ ${w.energy}`;
 $('apPips').innerHTML=Array.from({length:G.ACTIONS},(_,i)=>`<i class="${i>=state.ap?'used':''}"></i>`).join('');$('apValue').textContent=state.ap+' / 5';$('apPips').setAttribute('aria-label','剩余 '+state.ap+' 次行动');
 const low=[];if(state.water<w.water)low.push('净水不足');if(state.energy<w.energy)low.push('电量不足');$('supplyWarning').textContent=low.length?'⚠ '+low.join('、')+'，入夜会损伤营地':'';
 const objs=[{text:'修复齿轮工厂',done:state.facilities.factory,count:state.facilities.factory?'已完成':'待修复'},{text:'为信标充能',done:state.beacon===3,count:state.beacon+' / 3'},{text:'守过五个夜晚',done:state.nights===5&&state.health>0,count:state.nights+' / 5'}];
 $('objectives').innerHTML=objs.map(o=>`<div class="objective ${o.done?'done':''}"><i>${o.done?'✓':'·'}</i>${o.text}<span>${o.count}</span></div>`).join('');
 $('beaconPips').innerHTML=Array.from({length:3},(_,i)=>`<i class="${i<state.beacon?'on':''}"></i>`).join('');$('beaconCount').textContent=state.beacon+' / 3';$('hint').textContent=hint();
 document.querySelector('#effects .beacon-beam')?.remove();if(state.beacon){const ns='http://www.w3.org/2000/svg',beam=document.createElementNS(ns,'g'),p=pos(-80,-70,155);beam.setAttribute('class','beacon-beam');beam.innerHTML=`<defs><linearGradient id="beaconGradient" x2="0" y2="1"><stop stop-color="#fff5a8" stop-opacity="0"/><stop offset="1" stop-color="#f5e591" stop-opacity=".4"/></linearGradient></defs><path d="M${p.x-7} ${p.y}L${p.x-60-state.beacon*22} ${p.y-110-state.beacon*36}H${p.x+60+state.beacon*22}L${p.x+7} ${p.y}Z" fill="url(#beaconGradient)"/><circle cx="${p.x}" cy="${p.y}" r="${4+state.beacon*2}" fill="#fff0ad" stroke="#a19151" stroke-width="2"/>`;$('effects').prepend(beam);}
 $('salvageYield').textContent='+'+(state.facilities.workshop?12:8)+' 废料';$('waterYield').textContent='+'+(state.facilities.water?10:7)+' 净水';$('energyYield').textContent='+'+(state.facilities.wind?10:7)+' 电量';
 for(const b of document.querySelectorAll('[data-quick]')){const a=G.available(state,{type:b.dataset.quick});b.disabled=!a.ok||!started;b.title=a.ok?'消耗 1 次行动':a.reason;}
 $('endDay').disabled=state.phase!=='day'||!started;$('buildButton').disabled=state.phase!=='day'||!started;
}
function infoTemplate(tag,name,icon,subtitle,copy,benefit,action=null,buttonText='',extra=''){
 const allowed=action?G.available(state,action):null;
 $('infoPanel').innerHTML=`<div class="info-tag">${tag}<b>${state.phase==='day'?'白昼工作':'营地休息中'}</b></div><div class="info-title"><span>${icon}</span><div><h2>${name}</h2><small>${subtitle}</small></div></div><p class="info-copy">${copy}</p>${benefit?`<div class="info-benefit">${benefit}</div>`:''}${action?`<div class="info-cost"><span>${Object.keys(allowed.cost||{}).length?G.costText(allowed.cost):'无需额外资源'}</span><span>行动 −1</span></div><button class="info-action" id="selectedAction" ${!allowed.ok||!started?'disabled':''}>${buttonText}<span>→</span></button>${!allowed.ok?`<p class="info-unavailable">${allowed.reason}</p>`:''}`:''}${extra}`;
 const tabs=document.createElement('div');tabs.className='target-tabs';tabs.setAttribute('aria-label','选择设施或回收点');tabs.innerHTML=Object.entries(G.FACILITIES).map(([id,f])=>`<button data-target="facility:${id}" class="${selection.kind==='facility'&&selection.id===id?'chosen':''}" title="${f.name}" aria-label="选择${f.name}">${f.icon}</button>`).join('')+'<button data-target="site:next" title="切换回收点" aria-label="切换回收点">◇</button>';$('infoPanel').querySelector('.info-tag').after(tabs);
 for(const b of tabs.querySelectorAll('[data-target]'))b.onclick=()=>{const[kind,id]=b.dataset.target.split(':');if(id==='next'){let i=selection.kind==='site'?G.SITES.findIndex(s=>s.id===selection.id):-1;selection={kind:'site',id:G.SITES[(i+1)%G.SITES.length].id};}else selection={kind,id};buildingChoice=null;$('buildButton').classList.remove('active');renderMarkers();renderInfo();sfx();};
 if(action&&$('selectedAction'))$('selectedAction').onclick=()=>perform(action,selectedPos());
}
function selectedPos(){if(selection.kind==='site'){const s=G.SITES.find(x=>x.id===selection.id);return pos(s.x,s.z,s.h);}if(selection.kind==='facility'){const f=G.FACILITIES[selection.id];return pos(f.x,f.z,f.h);}return{x:800,y:610};}
function renderInfo(){
 $('infoPanel').classList.toggle('build-info',selection.kind==='build'||selection.kind==='plot');
 if(selection.kind==='build'||selection.kind==='plot'){
  infoTemplate('BUILD A LITTLE FUTURE','建设新设施','＋','空地 '+(3-state.buildings.length)+' / 3','选择一种设施，再点击地图上的「＋」空地。建成后会在每个黎明自动生产。','',null,'',`<div class="build-options">${Object.entries(G.BUILDINGS).map(([id,b])=>{const ok=G.canPay?G.canPay(state,b.cost):Object.entries(b.cost).every(([k,v])=>state[k]>=v);return`<button class="build-option ${buildingChoice===id?'active':''}" data-building="${id}" ${!ok||state.phase!=='day'||state.buildings.length>=3?'disabled':''}><i>${b.icon}</i><span>${b.name}<small>${b.description}</small></span><em>${G.costText(b.cost)}</em></button>`;}).join('')}</div>`);
  if(buildingChoice){const places=document.createElement('div');places.className='plot-options';places.innerHTML='<span>选择位置</span>'+G.PLOTS.filter(p=>!state.buildings.some(b=>b.plot===p.id)).map(p=>`<button data-place="${p.id}">${p.name} ＋</button>`).join('');$('infoPanel').append(places);for(const b of places.querySelectorAll('[data-place]'))b.onclick=()=>{const p=G.PLOTS.find(p=>p.id===b.dataset.place);perform({type:'build',building:buildingChoice,plot:p.id},pos(p.x,p.z,30));};}
  for(const b of document.querySelectorAll('[data-building]'))b.onclick=()=>{buildingChoice=b.dataset.building;selection={kind:'build',id:buildingChoice};renderInfo();renderMarkers();toast('点击地图上的「＋」或下方位置，开始建设。');sfx();};return;
 }
 if(selection.kind==='built'){
  const b=state.buildings.find(b=>b.plot===selection.id),d=G.BUILDINGS[b.type];infoTemplate('CAMP EXPANSION',d.name,d.icon,'设施已投入生产','我们在废土上建起了一点新东西。',d.description);return;
 }
 if(selection.kind==='site'){
  const s=G.SITES.find(x=>x.id===selection.id),n=state.sites[s.id],amount=s.yield+(state.facilities.workshop?4:0);infoTemplate('SALVAGE POINT',s.name,'◇','可搜索 '+n+' / '+s.stock+' 次',s.description,n?`每次回收 ${amount} 废料${s.water?'，另有 '+s.water+' 净水':''}。`:'物资已经回收完毕。还可以通过下方“荒野拾荒”继续收集。',{type:'salvage',id:s.id},'回收废料 +'+amount);return;
 }
 if(selection.kind==='facility'){
  const f=G.FACILITIES[selection.id],done=state.facilities[selection.id];if(!done){infoTemplate('RESTORE THE OLD WORLD',f.name,f.icon,'尚未修复',f.description,f.benefit,{type:'repair',id:selection.id},f.repair);return;}
  let action=null,text='',benefit=f.benefit;
  if(selection.id==='factory'){action={type:'charge'};text=state.beacon===3?'信标已经充满':'信标充能 '+(state.beacon+1)+' / 3';benefit=state.beacon===3?'充能完成。守住第五个夜晚，等待车队回应。':'每格消耗 10 废料、8 电量、2 净水。先留够今夜补给，再充能。';}
  if(selection.id==='water'){action={type:'water'};text='手动汲水 +10';benefit='每个黎明自动 +8 净水。也可花 1 次行动手动汲水。';}
  if(selection.id==='wind'){action={type:'energy'};text='手摇蓄能 +10';benefit='每个黎明自动 +9 电量。也可手动发电，为充能预留储备。';}
  if(selection.id==='workshop'){action={type:'maintain'};text='加固营地 +25%';benefit='每个黎明 +4 废料，所有拾荒 +4 废料。围墙破损后可用零件加固。';}
  infoTemplate('BACK TO LIFE',f.name,'✓','已修复 · 正在运转',f.description,benefit,action,text);
 }
}
function effects(deltas,p){
 if(!p)return;const layer=$('world'),parts=[];for(const[k,v]of Object.entries(deltas)){if(v>0)parts.push('+'+v+' '+G.LABELS[k]);document.querySelector(`[data-resource="${k}"]`)?.classList.add('bump');setTimeout(()=>document.querySelector(`[data-resource="${k}"]`)?.classList.remove('bump'),450);}
 if(parts.length){const e=document.createElement('span');e.className='float-text';e.style.left=p.x/16+'%';e.style.top=p.y/9+'%';e.textContent=parts.join('  ');layer.append(e);setTimeout(()=>e.remove(),1300);}
 if(reduceMotion)return;const svg=$('effects'),ns='http://www.w3.org/2000/svg';for(let i=0;i<10;i++){const c=document.createElementNS(ns,'circle');c.setAttribute('cx',p.x);c.setAttribute('cy',p.y+18);c.setAttribute('r',1.5+Math.random()*2);c.setAttribute('class','supply-spark');c.style.setProperty('--dx',(Math.random()-.5)*90+'px');c.style.setProperty('--dy',(-10-Math.random()*75)+'px');svg.append(c);setTimeout(()=>c.remove(),1000);}
 const courier=document.createElementNS(ns,'g');courier.setAttribute('class','worker');courier.innerHTML='<ellipse cy="9" rx="6" ry="3" fill="#384d3644" stroke="none"/><path d="M-4,7 L-4,-2 Q0,-6 4,-2 L4,7Z" fill="#cfb477"/><circle cy="-7" r="4" fill="#e7cfa2"/>';
 svg.append(courier);const from=pos(-80,-30,0),t0=performance.now();function frame(t){let f=Math.min(1,(t-t0)/1100),a=1-Math.pow(1-f,2),x=from.x+(p.x-from.x)*a,y=from.y+(p.y+28-from.y)*a;courier.setAttribute('transform',`translate(${x} ${y+Math.sin(f*32)*2})`);if(f<1)requestAnimationFrame(frame);else courier.remove();}requestAnimationFrame(frame);
}
function perform(action,p){
 if(!started)return;const result=G.act(state,action);if(!result.ok){toast(result.reason);sfx('error');return;}
 state=result.state;if(action.type==='build'){selection={kind:'built',id:action.plot};buildingChoice=null;$('buildButton').classList.remove('active');}
 sfx(action.type==='repair'||action.type==='build'?'repair':action.type==='charge'?'charge':'collect');save();render();effects(result.deltas,p||selectedPos());toast(result.message);
}
function renderNight(){
 const n=state.night;$('nightEyebrow').textContent=`NIGHT ${String(n.day).padStart(2,'0')} / 05`;$('nightSymbol').textContent=G.WEATHER[n.day-1].icon;
 $('nightTitle').textContent=state.health<=0?'这一夜，灯熄灭了。':n.damage?'风暴留下了一些伤痕。':n.day===5?'第五夜，灯还亮着。':'这一夜，灯还亮着。';
 $('nightSubtitle').textContent=n.damage?`补给缺口使营地完好度下降 ${n.damage}%。`:'居民围坐在灯下，平安度过了'+n.weather+'。';
 $('nightStats').innerHTML=`<div><span>净水消耗</span><strong class="${n.waterDeficit?'bad':''}">${n.waterUsed} / ${n.waterNeeded}</strong><span>${n.waterDeficit?'缺少 '+n.waterDeficit:'供水充足'}</span></div><div><span>电量消耗</span><strong class="${n.energyDeficit?'bad':''}">${n.energyUsed} / ${n.energyNeeded}</strong><span>${n.energyDeficit?'缺少 '+n.energyDeficit:'供电稳定'}</span></div><div><span>营地完好</span><strong class="${n.damage?'bad':''}">${n.health}%</strong><span>${n.damage?'损伤 −'+n.damage:'没有损伤'}</span></div>`;
 const p=G.production(state);$('dawnPreview').innerHTML=state.health<=0?'营地已经无法支撑。可以重新出发，试着提前修复生产设施。':n.day===5?(state.beacon===3?'信标已经满格。远方的电台里，似乎响起了回应。':'最后的信号窗口正在关闭。信标仍需 '+(3-state.beacon)+' 格充能。'):`下一次黎明，将自动收获：<br>♧ ${p.water} 净水　ϟ ${p.energy} 电量　◇ ${p.scrap} 废料`;
 $('nextDay').innerHTML=(n.day===5||state.health<=0?'查看结局':'迎接第 '+(n.day+1)+' 天')+' <span>→</span>';showModal('nightDialog');
}
function renderEnding(){
 const win=state.phase==='won';$('endingIcon').textContent=win?'✳':'☾';$('endingEyebrow').textContent=win?'THE SIGNAL WAS HEARD':'THERE IS ALWAYS ANOTHER DAWN';$('endingTitle').textContent=state.ending;$('endingText').textContent=state.endingText;
 $('endingStats').innerHTML=`<div><strong>${state.nights}</strong><span>守过的夜晚</span></div><div><strong>${state.beacon} / 3</strong><span>信标充能</span></div><div><strong>${state.health}%</strong><span>营地完好</span></div>`;showModal('endingDialog');
}
function render(){drawScene();renderHud();renderMarkers();renderInfo();if(state.phase==='night')renderNight();if(state.phase==='won'||state.phase==='lost')renderEnding();}
function endDay(){if(!started||state.phase!=='day')return;const w=G.weather(state),short=state.water<w.water||state.energy<w.energy;confirm('现在结束白昼？',`今天还有 ${state.ap} 次行动。`+(short?'水或电不足，入夜后营地会受到损伤。':'夜间将消耗 '+w.water+' 净水和 '+w.energy+' 电量。'),()=>perform({type:'end'}));}
function logDialog(){$('logEntries').innerHTML=state.history.map(l=>`<div class="log-entry ${esc(l.kind)}"><span>DAY ${String(l.day).padStart(2,'0')}</span><p>${esc(l.text)}</p></div>`).join('');showModal('logDialog');}
$('startButton').onclick=()=>{if(lastSaved&&started)confirm('重新建立营地？','当前旅程将被新营地的进度替换。',()=>start(false));else if(lastSaved)confirm('开启新的旅程？','新的营地将替换这台浏览器保存的上次进度。',()=>start(false));else start(false);};
$('continueButton').hidden=!lastSaved;$('continueButton').onclick=()=>start(true);
$('nextDay').onclick=()=>{const r=G.dawn(state);if(!r.ok)return;state=r.state;$('nightDialog').close();sfx('repair');save();render();if(state.phase==='day')toast('黎明到了。设施产出的补给已入库。');};
// Night/outcome are explicit transitions: Esc must not dismiss them into an unplayable state.
for(const id of ['nightDialog','endingDialog'])$(id).addEventListener('cancel',e=>e.preventDefault());
$('playAgain').onclick=()=>start(false);$('endingLog').onclick=logDialog;$('logButton').onclick=logDialog;
$('menuButton').onclick=()=>showModal('menuDialog');$('helpButton').onclick=()=>showModal('helpDialog');$('soundButton').onclick=()=>{sound=!sound;try{localStorage.setItem(SOUND_STORE,sound?'on':'off');}catch(e){}soundButton();if(sound)sfx();};
$('restartButton').onclick=()=>{$('menuDialog').close();confirm('重新建立营地？','当前旅程将被新营地的进度替换。',()=>start(false));};
$('confirmYes').onclick=()=>{$('confirmDialog').close();const fn=confirmAction;confirmAction=null;if(fn)fn();};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();
for(const b of document.querySelectorAll('[data-quick]'))b.onclick=()=>perform({type:b.dataset.quick},pos(-60,115,20));
$('endDay').onclick=endDay;$('buildButton').onclick=()=>{if(state.phase!=='day'||!started)return;selection={kind:'build',id:'menu'};buildingChoice=null;$('buildButton').classList.add('active');renderInfo();renderMarkers();sfx();};
$('zoomIn').onclick=()=>{zoom=Math.min(1.8,Math.round((zoom+.2)*10)/10);viewTransform();};$('zoomOut').onclick=()=>{zoom=Math.max(.8,Math.round((zoom-.2)*10)/10);viewTransform();};$('fitMap').onclick=()=>{zoom=1;pan={x:0,y:0};viewTransform();};
$('mapContainer').addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0)return;drag={x:e.clientX,y:e.clientY,start:{...pan}};$('mapContainer').setPointerCapture(e.pointerId);});
$('mapContainer').addEventListener('pointermove',e=>{if(!drag)return;const limitX=$('world').clientWidth*.5,limitY=$('world').clientHeight*.4;pan.x=Math.max(-limitX,Math.min(limitX,drag.start.x+e.clientX-drag.x));pan.y=Math.max(-limitY,Math.min(limitY,drag.start.y+e.clientY-drag.y));viewTransform();});
for(const event of ['pointerup','pointercancel'])$('mapContainer').addEventListener(event,()=>drag=null);
document.addEventListener('keydown',e=>{if(e.repeat||!started||state.phase!=='day'||document.querySelector('dialog[open]')||e.target.matches('button,input,textarea,select,a'))return;const keys={'1':'salvage','2':'water','3':'energy','4':'maintain'};if(keys[e.key]){e.preventDefault();perform({type:keys[e.key]},pos(-60,115,20));}else if(e.key.toLowerCase()==='b'){$('buildButton').click();}else if(e.code==='Space'){e.preventDefault();endDay();}});
document.addEventListener('keydown',e=>{if(e.repeat&&(e.code==='Space'||e.key==='Enter')){e.preventDefault();e.stopImmediatePropagation();}},true);
soundButton();render();viewTransform();
// Read-only state snapshots for reproducible playtesting and bug reports.
window.RustvalePlay={snapshot:()=>JSON.parse(JSON.stringify(state)),get started(){return started;}};
})();
