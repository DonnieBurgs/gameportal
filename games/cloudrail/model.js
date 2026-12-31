(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CloudrailModel=api;})(globalThis,function(){
'use strict';
const Market=typeof module==='object'&&module.exports?require('./market.js'):globalThis.CloudrailMarket;
const {STATIONS,GOODS}=Market;
const WAGONS={coal:{name:'煤厢',price:18,icon:'▰',description:'每段省 1 煤，紧邻机车额外省 1'},cargo:{name:'货厢',price:22,icon:'▣',description:'容量 6，相邻货厢每对额外 +2'},passenger:{name:'客厢',price:24,icon:'▤',description:'每站车费 8，景观线每节 14'},workshop:{name:'工坊厢',price:28,icon:'⚒',description:'每段省 2 煤，首节工坊生效'}};
const ROUTES=[
 {id:'wind-cotton',from:0,to:1,base:8,weather:0,sky:'晴朗',name:'棉田小径'},
 {id:'wind-copper',from:0,to:2,base:12,weather:0,sky:'云间晴光',name:'铜铃直通线'},
 {id:'cotton-copper',from:1,to:2,base:9,weather:1,sky:'侧风 · +1 煤',name:'风铃轨道'},
 {id:'cotton-crest',from:1,to:3,base:10,weather:0,sky:'薄云',name:'集市快线'},
 {id:'copper-crest',from:2,to:3,base:8,weather:0,sky:'晴朗',name:'云桥小径'},
 {id:'copper-sky',from:2,to:4,base:15,weather:0,sky:'高空晴朗',name:'晴空直达线'},
 {id:'crest-sky',from:3,to:4,base:12,weather:0,sky:'晴朗',name:'终点直达线'},
 {id:'crest-sky-scenic',from:3,to:4,base:14,weather:0,sky:'壮丽云海',name:'云海景观线',scenic:true}
];
const CONTRACTS={orange:{id:'orange',name:'橙香入晴空',item:'orange',qty:4,dest:4,reward:36,available:0},cotton:{id:'cotton',name:'棉风的礼物',item:'cotton',qty:3,dest:3,reward:30,available:1},parts:{id:'parts',name:'晴空修补匠',item:'parts',qty:2,dest:4,reward:32,available:2}};
const DURATION=10;
function createRun(){return {version:'0.3.0',phase:'ready',station:0,gold:60,coal:24,wagons:['coal','cargo','passenger',null],goods:{orange:0,cotton:0,parts:0,tea:0},contracts:['orange'],completed:[],rescueUsed:false,path:[0],legs:[],leg:null,journal:['风邮港的站长送来了第一张委托。'],reason:null,settlement:null,marketTurn:0,currentPrices:Market.quote(0,0).prices};}
function stats(run){let cargo=0,pairs=0,coal=0,passengers=0;run.wagons.forEach((w,i)=>{if(w==='cargo'){cargo++;if(i&&run.wagons[i-1]==='cargo')pairs++;}if(w==='coal')coal++;if(w==='passenger')passengers++;});return {capacity:cargo*6+pairs*2,used:Object.values(run.goods).reduce((a,b)=>a+b,0),discount:coal+(run.wagons[0]==='coal'?1:0)+(run.wagons.includes('workshop')?2:0),passengers};}
function marketInfo(run,stationId=run.station,turn=run.marketTurn||0){const info=Market.quote(stationId,turn);if(stationId===run.station&&turn===(run.marketTurn||0)&&run.currentPrices)info.prices={...run.currentPrices};return info;}
function previewRoute(run,id){const r=ROUTES.find(r=>r.id===id&&r.from===run.station);if(!r)return null;const s=stats(run),arrivalTurn=(run.marketTurn||0)+1,destinationMarket=marketInfo(run,r.to,arrivalTurn);return {...r,coal:Math.max(1,r.base+r.weather-s.discount),fare:s.passengers*(r.scenic?14:8),duration:DURATION,arrivalTurn,destination:{...STATIONS[r.to],prices:destinationMarket.prices,market:destinationMarket},tradeHint:Market.bestTrade(marketInfo(run),destinationMarket)};}
function routesFor(run){return ROUTES.filter(r=>r.from===run.station).map(r=>previewRoute(run,r.id));}
function rating(run){return run.phase==='win'?(run.rescueUsed?2:run.gold>=100?3:2):0;}
function note(run,text){run.journal.unshift(text);run.journal=run.journal.slice(0,8);}
function liquidValue(run,keepCargo=false){let keep=keepCargo;return run.gold+Object.entries(run.goods).reduce((n,[id,q])=>n+marketInfo(run).prices[id]*q,0)+run.wagons.reduce((n,w)=>{if(!w)return n;if(keep&&w==='cargo'){keep=false;return n;}return n+Math.floor(WAGONS[w].price/2);},0);}
function settleAtEnd(run){let bonusContracts=0;for(const id of [...run.contracts]){const c=CONTRACTS[id];if(c.dest===4&&run.goods[c.item]>=c.qty){run.goods[c.item]-=c.qty;run.gold+=c.reward;run.completed.push(id);run.contracts=run.contracts.filter(x=>x!==id);bonusContracts++;note(run,`晴空站自动交付「${c.name}」，收到 ${c.reward} 金币。`);}}const goodsGold=Object.entries(run.goods).reduce((n,[id,q])=>n+marketInfo(run).prices[id]*q,0);for(const id of Object.keys(run.goods))run.goods[id]=0;run.gold+=goodsGold;run.settlement={goodsGold,bonusContracts};run.phase='win';note(run,goodsGold?`余货售得 ${goodsGold} 金币，这一趟顺利抵达。`:'晴空站到了，你守住了这一趟小小的旅程。');}
function checkOutcome(run){
 if(run.phase!=='station')return;
 if(run.station===4){if(run.completed.length){settleAtEnd(run);return;}
  const hasCargo=run.wagons.includes('cargo'),available=liquidValue(run,true),required=Math.min(...run.contracts.filter(id=>CONTRACTS[id].dest===4).map(id=>CONTRACTS[id].qty*marketInfo(run).prices[CONTRACTS[id].item]+(hasCargo?0:WAGONS.cargo.price)));
  if(Number.isFinite(required)&&available<required){run.phase='stranded';run.reason='已到晴空站，但余下物资不足以完成交付。';}return;
 }
 const cost=Math.min(...routesFor(run).map(r=>r.coal));if(run.coal>=cost||!run.rescueUsed||liquidValue(run)>=4)return;run.phase='stranded';run.reason='补给与可以变卖的物资已用尽，暂时无法继续前进。';
}
function arrive(run){const leg=run.leg;run.station=leg.to;run.marketTurn=leg.arrivalTurn;run.currentPrices={...leg.arrivalPrices};run.gold+=leg.fare;run.path.push(leg.to);run.legs.push({route:leg.id,from:leg.from,to:leg.to,coal:leg.coal,fare:leg.fare});run.leg=null;run.phase='station';note(run,`抵达${STATIONS[run.station].name}，收到车费 ${leg.fare} 金币。`);checkOutcome(run);}
function act(run,action){
 const fail=message=>({ok:false,state:run,message});if(!action||typeof action.type!=='string')return fail('请选择一项操作。');
 if(action.type==='restart'){const s=createRun();s.phase='station';return {ok:true,state:s,message:'新旅程开始了。'};}
 if(action.type==='start'){if(run.phase!=='ready')return fail('旅程已经开始。');const s=structuredClone(run);s.phase='station';return {ok:true,state:s,message:'欢迎来到风邮港。先为橙子委托装货吧。'};}
 if(action.type==='pause'){if(!['station','travel'].includes(run.phase))return fail('当前无需暂停。');const s=structuredClone(run);s.resumePhase=s.phase;s.phase='paused';return {ok:true,state:s,message:'旅程已暂停。'};}
 if(action.type==='resume'){if(run.phase!=='paused')return fail('旅程正在进行。');const s=structuredClone(run);s.phase=s.resumePhase;delete s.resumePhase;return {ok:true,state:s,message:'继续你的旅程。'};}
 if(action.type==='advance'||action.type==='skip'){if(run.phase!=='travel')return fail('当前没有行驶中的列车。');if(action.type==='advance'&&(!Number.isFinite(action.dt)||action.dt<0))return fail('时间无效。');const s=structuredClone(run);s.leg.elapsed=action.type==='skip'?DURATION:Math.min(DURATION,s.leg.elapsed+action.dt);if(s.leg.elapsed>=DURATION)arrive(s);return {ok:true,state:s,message:s.phase==='travel'?'':`抵达${STATIONS[s.station].name}。`};}
 if(run.phase!=='station')return fail('请先返回站内操作。');const s=structuredClone(run),st=STATIONS[s.station];let message='';
 const validQty=q=>Number.isSafeInteger(q)&&q>0&&q<=100;
 switch(action.type){
 case 'buy':case 'sell':{
  const {item,qty}=action;if(!Object.hasOwn(GOODS,item)||!validQty(qty))return fail('请选择有效的商品与数量。');const amount=marketInfo(s).prices[item]*qty;
  if(action.type==='buy'){if(s.gold<amount)return fail(`还需要 ${amount-s.gold} 金币。`);if(stats(s).used+qty>stats(s).capacity)return fail(`货厢空间不足，还差 ${stats(s).used+qty-stats(s).capacity} 个位置。`);s.gold-=amount;s.goods[item]+=qty;message=`装入 ${qty} 箱${GOODS[item].name}，花费 ${amount} 金币。`;}
  else{if(s.goods[item]<qty)return fail(`车上没有足够的${GOODS[item].name}。`);s.gold+=amount;s.goods[item]-=qty;message=`售出 ${qty} 箱${GOODS[item].name}，收到 ${amount} 金币。`;}break;
 }
 case 'buyCoal':{if(!validQty(action.qty))return fail('请选择有效的煤数量。');const price=action.qty*4;if(s.gold<price)return fail(`买煤还需要 ${price-s.gold} 金币。`);s.gold-=price;s.coal+=action.qty;message=`补充 ${action.qty} 煤，花费 ${price} 金币。`;break;}
 case 'moveWagon':{const {from,to}=action;if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>3||to<0||to>3||from===to)return fail('请选择不同的车厢位置。');const wagon=s.wagons.splice(from,1)[0];s.wagons.splice(to,0,wagon);if(stats(s).used>stats(s).capacity)return fail('调整后容量不足，请先卖出部分货物。');message='车厢调好了，路线耗煤与容量已更新。';break;}
 case 'buyWagon':{if(!Object.hasOwn(WAGONS,action.wagon))return fail('请选择有效的车厢。');const index=Number.isInteger(action.index)&&action.index>=0&&action.index<4&&s.wagons[action.index]===null?action.index:s.wagons.indexOf(null);if(index<0)return fail('四个位置已满，请先出售一节车厢。');const w=WAGONS[action.wagon];if(s.gold<w.price)return fail(`购买${w.name}还需要 ${w.price-s.gold} 金币。`);s.gold-=w.price;s.wagons[index]=action.wagon;message=`${w.name}已挂上列车。`;break;}
 case 'sellWagon':{const i=action.index;if(!Number.isInteger(i)||i<0||i>3||!s.wagons[i])return fail('先选择一节已有车厢。');const w=WAGONS[s.wagons[i]];s.wagons[i]=null;const excess=stats(s).used-stats(s).capacity;if(excess>0)return fail(`请先卖出 ${excess} 箱货物，再拆除这节货厢。`);const refund=Math.floor(w.price/2);s.gold+=refund;message=`出售${w.name}，收回 ${refund} 金币。`;break;}
 case 'accept':{const c=CONTRACTS[action.contract];if(!c||c.available!==s.station)return fail('这里没有这张委托。');if(s.contracts.includes(c.id)||s.completed.includes(c.id))return fail('这张委托已经接过了。');s.contracts.push(c.id);message=`接下「${c.name}」。`;break;}
 case 'deliver':{const c=CONTRACTS[action.contract];if(!c||!s.contracts.includes(c.id)||s.completed.includes(c.id))return fail('这张委托已完成或未接取。');if(s.station!==c.dest)return fail(`请到${STATIONS[c.dest].name}交付。`);if(s.goods[c.item]<c.qty)return fail(`还缺 ${c.qty-s.goods[c.item]} 箱${GOODS[c.item].name}。`);s.goods[c.item]-=c.qty;s.gold+=c.reward;s.completed.push(c.id);s.contracts=s.contracts.filter(id=>id!==c.id);message=`「${c.name}」交付完成，收到 ${c.reward} 金币。`;break;}
 case 'rescue':{if(s.rescueUsed)return fail('本局的免费救援已经使用。');s.rescueUsed=true;s.coal+=6;message='救援送来 6 煤，本局最高评级为 2 星。';break;}
 case 'depart':{const r=previewRoute(s,action.route);if(!r)return fail('请选择当前站点可走的路线。');if(s.coal<r.coal)return fail(`这段路还缺 ${r.coal-s.coal} 煤，请先补给。`);s.coal-=r.coal;s.leg={id:r.id,from:r.from,to:r.to,elapsed:0,duration:DURATION,routeName:r.name,coal:r.coal,fare:r.fare,scenic:!!r.scenic,arrivalTurn:r.arrivalTurn,arrivalPrices:{...r.destination.prices},arrivalNews:r.destination.market.news};s.phase='travel';message=`沿${r.name}出发，已支付 ${r.coal} 煤。`;break;}
 default:return fail('这项操作暂时不可用。');
 }
 note(s,message);checkOutcome(s);return {ok:true,state:s,message};
}
return {STATIONS,GOODS,WAGONS,ROUTES,CONTRACTS,DURATION,createRun,stats,marketInfo,previewRoute,routesFor,rating,act};
});
