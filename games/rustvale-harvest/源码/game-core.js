/* Rustvale: Five Nights. Deterministic, turn-based simulation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RustvaleGame=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION=1,MAX_DAYS=5,ACTIONS=5;
const WEATHER=[
 {name:'平静的夜',icon:'☾',water:6,energy:5,description:'风很轻。居民需要 6 净水和 5 电量。'},
 {name:'沙尘来袭',icon:'≋',water:7,energy:8,description:'沙尘将掩埋道路。今夜需要 7 净水和 8 电量。'},
 {name:'晴朗星夜',icon:'✧',water:6,energy:5,description:'天空清澈。今夜需要 6 净水和 5 电量。'},
 {name:'寒潮过境',icon:'❄',water:7,energy:9,description:'居民需要额外取暖。今夜需要 7 净水和 9 电量。'},
 {name:'最后的风暴',icon:'ϟ',water:8,energy:10,description:'信号窗口即将关闭。今夜需要 8 净水和 10 电量。'}
];
const FACILITIES={
 factory:{name:'齿轮工厂',icon:'⚙',x:-80,z:-70,h:154,cost:{scrap:18},repair:'修复齿轮工厂',description:'修好主齿轮，才能给山顶信标充能。',benefit:'解锁信标。每格充能消耗 10 废料、8 电量、2 净水。'},
 water:{name:'蓄水塔',icon:'♧',x:289,z:-245,h:139,cost:{scrap:10},repair:'修复蓄水塔',description:'沙地里最珍贵的东西，是一杯干净的水。',benefit:'修复时获得 6 净水；之后每次黎明收集 8 净水。'},
 wind:{name:'旧风机',icon:'✳',x:-305,z:-264,h:132,cost:{scrap:12},repair:'修复旧风机',description:'峡谷的风足以让这座小镇重新运转。',benefit:'修复时获得 6 电量；之后每次黎明生产 9 电量。'},
 workshop:{name:'维修棚',icon:'⌂',x:-275,z:32,h:78,cost:{scrap:14},repair:'修复维修棚',description:'把零件送回工作台，废铁也能变成好东西。',benefit:'拾荒额外获得 4 废料；之后每次黎明回收 4 废料。'}
};
const SITES=[
 {id:'bus',name:'废旧巴士',x:-242,z:235,h:50,stock:2,yield:14,water:1,description:'座椅下还有铜线和可用的金属板。'},
 {id:'container',name:'货运集装箱',x:299,z:260,h:53,stock:2,yield:13,water:2,description:'锈掉的锁里，藏着上一支车队的补给。'},
 {id:'car',name:'遗弃车辆',x:170,z:85,h:37,stock:2,yield:11,water:0,description:'拆下车门与蓄电池，留下下一段旅途。'},
 {id:'crates',name:'旧木箱堆',x:-177,z:38,h:41,stock:2,yield:12,water:1,description:'木箱里散落着工具、接头和少量饮水。'}
];
const PLOTS=[{id:'west',name:'西侧空地',x:-87,z:341,w:67,d:49,h:55},{id:'south',name:'南侧空地',x:130,z:399,w:56,d:48,h:110},{id:'east',name:'东侧空地',x:417,z:236,w:68,d:47,h:55}];
const BUILDINGS={
 condenser:{name:'集水站',icon:'♧',cost:{scrap:14},type:'water',description:'每次黎明 +5 净水，建成时 +3 净水。',water:5,energy:0,scrap:0},
 recycler:{name:'回收站',icon:'◇',cost:{scrap:14,water:2},type:'workshop',description:'每次黎明 +5 废料。早建一天，多一份积累。',water:0,energy:0,scrap:5},
 battery:{name:'储能站',icon:'ϟ',cost:{scrap:14},type:'house',description:'每次黎明 +5 电量，建成时 +3 电量。',water:0,energy:5,scrap:0}
};
const LABELS={scrap:'废料',water:'净水',energy:'电量',health:'营地完好度'};
const clone=o=>JSON.parse(JSON.stringify(o));
function initial(){return{version:VERSION,phase:'day',day:1,ap:ACTIONS,nights:0,scrap:12,water:18,energy:14,health:100,beacon:0,facilities:{factory:false,water:false,wind:false,workshop:false},sites:Object.fromEntries(SITES.map(s=>[s.id,s.stock])),buildings:[],gathered:0,actionsTaken:0,history:[{day:1,text:'12 位居民抵达锈谷。工厂停转，但风还在。',kind:'story'}],night:null,createdAt:Date.now()};}
function cap(s){s.health=Math.min(100,Math.max(0,s.health));for(const k of ['scrap','water','energy'])s[k]=Math.min(999,Math.max(0,Math.round(s[k])));}
function costText(cost){return Object.entries(cost).map(([k,v])=>v+' '+LABELS[k]).join(' · ');}
function canPay(s,cost){return Object.entries(cost).every(([k,v])=>s[k]>=v);}
function pay(s,cost){for(const [k,v]of Object.entries(cost))s[k]-=v;}
function weather(s){return WEATHER[Math.min(4,s.day-1)];}
function production(s){const p={water:s.facilities.water?8:0,energy:s.facilities.wind?9:0,scrap:s.facilities.workshop?4:0};for(const b of s.buildings){const d=BUILDINGS[b.type];p.water+=d.water;p.energy+=d.energy;p.scrap+=d.scrap;}return p;}
function log(s,text,kind='action'){s.history.unshift({day:s.day,text,kind});s.history=s.history.slice(0,60);}
function resolveNight(s){
 const w=weather(s),waterUsed=Math.min(s.water,w.water),energyUsed=Math.min(s.energy,w.energy);
 const waterDeficit=w.water-waterUsed,energyDeficit=w.energy-energyUsed;
 const damage=waterDeficit*5+energyDeficit*4;
 s.water-=waterUsed;s.energy-=energyUsed;s.health-=damage;s.nights++;
 cap(s);s.phase='night';s.night={day:s.day,weather:w.name,waterNeeded:w.water,energyNeeded:w.energy,waterUsed,energyUsed,waterDeficit,energyDeficit,damage,production:production(s),health:s.health};
 log(s,`第 ${s.day} 夜：消耗 ${waterUsed} 净水、${energyUsed} 电量。`+(damage?`供给不足，完好度 −${damage}。`:'居民安全度过了夜晚。'),'night');
}
function available(s,a){
 if(s.phase!=='day')return{ok:false,reason:'请先迎接黎明，再安排下一项工作。'};
 if(s.ap<1)return{ok:false,reason:'今天的行动已用完。'};
 let cost={};
 if(a.type==='repair'){
  if(!FACILITIES[a.id])return{ok:false,reason:'没有这座设施。'};
  if(s.facilities[a.id])return{ok:false,reason:'设施已经修好了。'};cost=FACILITIES[a.id].cost;
 }else if(a.type==='salvage'){
  if(a.id&&(!SITES.some(x=>x.id===a.id)||!s.sites[a.id]))return{ok:false,reason:'这里已经搜索干净了，可以去别处拾荒。'};
 }else if(a.type==='charge'){
  if(!s.facilities.factory)return{ok:false,reason:'先修复齿轮工厂，才能给信标充能。'};
  if(s.beacon>=3)return{ok:false,reason:'信标已经充满，守住剩下的夜晚就好。'};cost={scrap:10,energy:8,water:2};
 }else if(a.type==='water'||a.type==='energy'){
  // Manual work remains possible without a repaired facility, preventing a soft lock.
 }else if(a.type==='maintain'){
  if(s.health>=100)return{ok:false,reason:'营地目前完好，无需加固。'};cost={scrap:6,water:2};
 }else if(a.type==='build'){
  if(!BUILDINGS[a.building]||!PLOTS.some(p=>p.id===a.plot))return{ok:false,reason:'请选择建筑和空地。'};
  if(s.buildings.some(b=>b.plot===a.plot))return{ok:false,reason:'这块空地已经有建筑了。'};cost=BUILDINGS[a.building].cost;
 }else if(a.type!=='end')return{ok:false,reason:'未知行动。'};
 if(!canPay(s,cost)){const missing=Object.entries(cost).filter(([k,v])=>s[k]<v).map(([k,v])=>`${LABELS[k]}还差 ${v-s[k]}`).join('，');return{ok:false,reason:missing+'。',cost};}
 return{ok:true,cost};
}
function act(state,a){
 const allowed=available(state,a);if(!allowed.ok)return{ok:false,state,reason:allowed.reason};
 const s=clone(state),deltas={};pay(s,allowed.cost);for(const[k,v]of Object.entries(allowed.cost))deltas[k]=-v;
 const gain=(k,v)=>{s[k]+=v;deltas[k]=(deltas[k]||0)+v;};let message='';
 if(a.type==='repair'){
  s.facilities[a.id]=true;message=FACILITIES[a.id].name+'重新运转。';
  if(a.id==='water')gain('water',6);if(a.id==='wind')gain('energy',6);
 }else if(a.type==='salvage'){
  const site=SITES.find(x=>x.id===a.id),amount=(site?site.yield:8)+(s.facilities.workshop?4:0);
  gain('scrap',amount);s.gathered+=amount;if(site){s.sites[a.id]--;if(site.water)gain('water',site.water);}message=(site?site.name:'荒野拾荒')+`：回收 ${amount} 废料。`;
 }else if(a.type==='water'){const n=s.facilities.water?10:7;gain('water',n);message=`手动汲水，储存 ${n} 净水。`;
 }else if(a.type==='energy'){const n=s.facilities.wind?10:7;gain('energy',n);message=`手摇发电，储存 ${n} 电量。`;
 }else if(a.type==='charge'){s.beacon++;message=`信标充能 ${s.beacon}/3。`+(s.beacon===3?'远方的电台收到了回声。':'信号越来越清晰。');
 }else if(a.type==='maintain'){gain('health',25);message='修补围墙与屋顶，完好度 +25。';
 }else if(a.type==='build'){
  s.buildings.push({type:a.building,plot:a.plot});const b=BUILDINGS[a.building];if(b.water)gain('water',3);if(b.energy)gain('energy',3);message=b.name+'建成，下一次黎明开始生产。';
 }else if(a.type==='end'){message='把剩下的时间留给居民休息。';}
 s.ap=a.type==='end'?0:s.ap-1;s.actionsTaken++;log(s,message);cap(s);
 if(s.ap===0)resolveNight(s);
 return{ok:true,state:s,message,deltas};
}
function dawn(state){
 if(state.phase!=='night')return{ok:false,state,reason:'现在还不是黎明。'};
 const s=clone(state);
 if(s.health<=0){s.phase='lost';s.ending='营地失守';s.endingText='饮水或电力的缺口击垮了营地。下次优先修复蓄水塔和风机。';}
 else if(s.nights>=MAX_DAYS){s.phase=s.beacon===3?'won':'lost';s.ending=s.phase==='won'?'锈谷，重新亮了':'错过了信号窗口';s.endingText=s.phase==='won'?'第五夜的风停了。远处传来车队的回应，12 位居民迎来了新的清晨。':'居民守住了营地，但信标还没有充满。下次为最后三次充能预留废料和电量。';}
 else{s.day++;s.ap=ACTIONS;s.phase='day';const p=production(s);for(const k of ['water','energy','scrap'])s[k]+=p[k];log(s,`黎明补给：${p.water} 净水、${p.energy} 电量、${p.scrap} 废料。`,'dawn');cap(s);}
 return{ok:true,state:s};
}
function restore(raw){try{
 const s=typeof raw==='string'?JSON.parse(raw):clone(raw);
 if(s.version!==VERSION||!['day','night','won','lost'].includes(s.phase))return null;
 for(const k of ['day','ap','nights','scrap','water','energy','health','beacon','gathered','actionsTaken','createdAt'])if(!Number.isFinite(s[k]))return null;
 if(s.day<1||s.day>5||s.ap<0||s.ap>ACTIONS||s.nights<0||s.nights>5||s.beacon<0||s.beacon>3||s.health<0||s.health>100)return null;
 if(['scrap','water','energy'].some(k=>s[k]<0||s[k]>999))return null;
 if(!s.facilities||Object.keys(FACILITIES).some(k=>typeof s.facilities[k]!=='boolean'))return null;
 if(!s.sites||SITES.some(x=>!Number.isInteger(s.sites[x.id])||s.sites[x.id]<0||s.sites[x.id]>x.stock))return null;
 if(!Array.isArray(s.buildings)||s.buildings.length>3||s.buildings.some(b=>!BUILDINGS[b.type]||!PLOTS.some(p=>p.id===b.plot))||new Set(s.buildings.map(b=>b.plot)).size!==s.buildings.length)return null;
 if(!Array.isArray(s.history)||s.history.some(x=>typeof x.text!=='string'||!Number.isFinite(x.day)))return null;
 if(s.phase==='night'&&(!s.night||!Number.isFinite(s.night.damage)))return null;
 return s;
 }catch(e){return null;}}
return{VERSION,MAX_DAYS,ACTIONS,WEATHER,FACILITIES,SITES,PLOTS,BUILDINGS,LABELS,initial,available,act,dawn,weather,production,costText,restore};
});
