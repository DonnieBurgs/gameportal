(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.CloudrailMarket=api;})(globalThis,function(){
'use strict';
const STATIONS=[
 {id:0,name:'风邮港',subtitle:'旅程从海风与橙香开始',specialty:'orange',prices:{orange:5,cotton:7,parts:12,tea:12}},
 {id:1,name:'棉风镇',subtitle:'白色棉田，漂浮在云端',specialty:'cotton',prices:{orange:7,cotton:4,parts:11,tea:13}},
 {id:2,name:'铜铃岛',subtitle:'工匠与钟声的中转小岛',specialty:'parts',prices:{orange:8,cotton:8,parts:8,tea:11}},
 {id:3,name:'云顶集市',subtitle:'云海里的茶香与集市',specialty:'tea',prices:{orange:12,cotton:10,parts:13,tea:6}},
 {id:4,name:'晴空站',subtitle:'商会正在收购远方的好货',specialty:null,demand:'parts',prices:{orange:9,cotton:9,parts:14,tea:14}}
];
const GOODS={orange:{name:'橙子',icon:'◉',color:'#e2a066'},cotton:{name:'棉花',icon:'✿',color:'#bacbd0'},parts:{name:'零件',icon:'⚙',color:'#bbac7c'},tea:{name:'茶叶',icon:'茶',color:'#799b72'}};
const CYCLE=[1,.90,1.10,.95,1.15];
function quote(stationId,turn){const station=STATIONS[stationId];if(!station)throw Error('Unknown market station');turn=Number.isFinite(Number(turn))?Math.max(0,Math.floor(Number(turn))):0;const prices={},trends={};Object.keys(GOODS).forEach((id,i)=>{const factor=turn===0?1:CYCLE[(turn+stationId*2+i)%CYCLE.length];prices[id]=Math.max(1,Math.round(station.prices[id]*factor)+(id===station.demand?2:0));const delta=prices[id]-station.prices[id];trends[id]={delta,label:delta>0?'需求走高':delta<0?'供应充足':'报价平稳'};});let news;
 if(station.demand)news=`晴空商会收购${GOODS[station.demand].name}，报价含 2 金币需求加价。`;
 else{const id=station.specialty,g=GOODS[id],delta=trends[id].delta;news=delta<0?`${station.name}的${g.name}供货充足，报价下调到 ${prices[id]}。`:delta>0?`本地${g.name}买家增多，报价升到 ${prices[id]}。`:`本地${g.name}供货稳定，是这里的优势商品。`;}
 return {stationId,turn,issue:turn+1,prices,trends,specialty:station.specialty,demand:station.demand||null,news};}
function bestTrade(from,to){const candidates=Object.keys(GOODS).map(item=>({item,name:GOODS[item].name,buy:from.prices[item],sell:to.prices[item],margin:to.prices[item]-from.prices[item]})).filter(r=>r.margin>0).sort((a,b)=>b.margin-a.margin);return candidates[0]||null;}
return {STATIONS,GOODS,quote,bestTrade};
});
