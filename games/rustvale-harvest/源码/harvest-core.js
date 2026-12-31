(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.HarvestCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION=1,BOUNDS={left:-1050,right:2020,top:130,bottom:1120},MARKET={x:420,y:611,r:70},TOWER={x:1174,y:820,r:65},HELPER_PRICE=140;
const RIVER={west:1410,east:1550,y:615,half:52},BRIDGE_PRICE=160;
const APPLE={crop:'apple',price:6,plot:'orchard'};
function orchard(){return Array.from({length:12},(_,i)=>({
 x:1650+i%3*131,y:388+Math.floor(i/3)*155,fruit:8,readyAt:0
}));}
function growing(s,c){
 const remaining=c.readyAt-s.time;
 if(remaining<=0)return 1;
 return clamp(1-remaining/(PLOTS[c.plot].regrow*(s.irrigated?.55:1)),0,1);
}
function riverMove(p,x,y,open){
 const {west,east,y:mid,half}=RIVER;
 if(!open)x=Math.min(west,x);
 if(x>west&&x<east){
  if(!open||p.x<=west&&Math.abs(y-mid)>half)x=west;
  else if(p.x>=east&&Math.abs(y-mid)>half)x=east;
  else y=clamp(y,mid-half,mid+half);
 }
 p.x=x;p.y=y;
}
function waypoint(p,t){
 const {west,east,y}=RIVER;
 if(p.x<=west&&t.x>west)return p.x<west-5||Math.abs(p.y-y)>5?{x:west,y}:{x:Math.min(t.x,east+4),y};
 if(p.x>=east&&t.x<east)return p.x>east+5||Math.abs(p.y-y)>5?{x:east,y}:{x:Math.max(t.x,west-4),y};
 if(p.x>west&&p.x<east){
  if(t.x>=east)return {x:east+4,y};
  if(t.x<=west)return {x:west-4,y};
 }
 return t;
}
function shake(s,id){
 const tree=s.trees[id],room=stats(s).capacity-s.bag.length;
 if(!s.bridge||!tree||distance(tree,s.player)>85)return {ok:false,reason:'再走近一点，就能摇树了。'};
 if(!tree.fruit)return {ok:false,reason:'这棵树还在长果，试试旁边的。'};
 if(!room)return {ok:false,reason:'装满了，先回集市卖货吧。'};
 const count=Math.min(room,tree.fruit);
 tree.fruit-=count;
 if(!tree.fruit)tree.readyAt=s.time+18;
 for(let i=0;i<count;i++)s.bag.push({...APPLE});
 s.harvested+=count;
 return {ok:true,type:'shake',id,count,message:'收下 '+count+' 个苹果，每个值 6 金币！'};
}
const PLOTS=[
 {id:0,name:'起步麦田',crop:'wheat',x:492,y:330,cols:12,rows:8,spacing:25,cost:0,price:1,regrow:10,color:'#d8b65f'},
 {id:1,name:'甜玉米地',crop:'corn',x:886,y:303,cols:12,rows:9,spacing:25,cost:85,price:3,regrow:12,color:'#a3b862'},
 {id:2,name:'南坡大麦田',crop:'wheat',x:700,y:755,cols:15,rows:9,spacing:25,cost:150,price:2,regrow:9,color:'#e2c575'},
 {id:3,name:'向日葵田',crop:'sunflower',x:-350,y:355,cols:13,rows:9,spacing:25,cost:45,price:3,regrow:15,color:'#ffc42c'},
 {id:4,name:'南瓜田',crop:'pumpkin',x:-940,y:645,cols:15,rows:10,spacing:25,cost:140,price:5,regrow:20,color:'#f07726'}
];
const UPGRADES={
 blade:{name:'收割范围',icon:'◔',costs:[35,90,180],labels:['短柄镰刀','宽刃镰刀','长柄收割镰','旋风收割镰'],description:'每级扩大 18 的范围，一次割下一大片。'},
 bag:{name:'背包容量',icon:'▤',costs:[30,80,160],labels:['轻便背篓','加宽背篓','货运背架','双轮丰收车'],description:'每级增加 28 容量，少跑一趟，多收一片。'},
 speed:{name:'移动速度',icon:'➤',costs:[25,65,130],labels:['帆布靴','轻行靴','快步靴','疾风靴'],description:'每级增加移动速度，收割与运货都更利落。'}
};
const ORDERS=[
 {id:'first',name:'第一车粮食',text:'向集市交付 24 份作物',target:24,key:'sold',reward:25},
 {id:'pantry',name:'装满小镇粮仓',text:'累计交付 100 份作物',target:100,key:'sold',reward:60},
 {id:'corn',name:'酒馆的玉米汤',text:'向集市交付 50 份玉米',target:50,key:'cornSold',reward:80},
 {id:'oasis',name:'为绿洲准备种子',text:'累计交付 300 份作物',target:300,key:'sold',reward:100}
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const CHAIN_WINDOW=1.8;
function freshChain(){return {hits:0,until:0,best:0,extra:0,stars:0};}
// A rare ear stays on its own stalk until picked, including across reloads.
function starCrop(c){
 const n=Number(c.id.split('-')[1]);
 return (n*29+c.plot*17+c.season*37+19)%67===0;
}
function cells(){return PLOTS.flatMap(p=>Array.from({length:p.cols*p.rows},(_,i)=>({id:p.id+'-'+i,plot:p.id,x:p.x+(i%p.cols)*p.spacing,y:p.y+Math.floor(i/p.cols)*p.spacing,season:0,readyAt:0})));}
const JOBS=[
 {plot:2,name:'南坡面包坊',label:'南坡大麦',target:36,reward:65},
 {plot:1,name:'露天烧烤摊',label:'甜玉米',target:30,reward:80},
 {plot:'orchard',name:'小镇果汁铺',label:'苹果',target:16,reward:100}
];
function job(s){return JOBS[s.jobsDone%JOBS.length];}
function deliverJob(s,items,events){
 const j=job(s);
 s.jobCount+=items.filter(i=>i.plot===j.plot).length;
 if(s.jobCount<j.target)return;
 s.jobCount=0;s.jobsDone++;
 s.coins+=j.reward;s.earned+=j.reward;
 events.push({type:'order',id:'job',name:j.name,amount:j.reward});
}
function westLimit(s){return s.unlocked[4]?BOUNDS.left:s.unlocked[3]?-450:180;}
function requirement(s,id){
 if(id===3&&!s.claimed.includes('first'))return '先完成第一车粮食';
 if(id===4&&(!s.unlocked[3]||s.sunSold<24))return '卖出向日葵 '+Math.min(24,s.sunSold)+' / 24';
 return '';
}
const spots=[[[-370,700],[-175,830],[46,718]],[[-956,431],[-743,310],[-560,480]]];
function treasure(s,id){
 const box=s.boxes[id-3];
 if(!box||box.ready>s.time)return null;
 const [x,y]=spots[id-3][box.site];
 return {x,y,amount:box.amount};
}
function rollBox(ready,last=-1){
 const site=last<0?Math.floor(Math.random()*3):(last+1+Math.floor(Math.random()*2))%3;
 return {site,ready,amount:20+5*Math.floor(Math.random()*9)};
}
const RECIPES=[
 {crop:'wheat',raw:'麦子',product:'面粉',need:12,seconds:6,fee:10},
 {crop:'corn',raw:'玉米',product:'饲料',need:10,seconds:8,fee:18},
 {crop:'apple',raw:'苹果',product:'苹果汁',need:8,seconds:10,fee:32}
];
const BUILD=45,HIRE=120;
function newMill(){return {built:false,worker:false,lines:RECIPES.map(()=>({stock:0,end:0,done:0}))};}
function begin(s,i){
 const line=s.mill.lines[i],r=RECIPES[i];
 if(line.end||line.stock<r.need)return false;
 line.stock-=r.need;line.end=s.time+r.seconds;return true;
}
function production(s,events){
 if(!s.mill.built)return;
 for(const [i,line] of s.mill.lines.entries()){
  if(line.end&&line.end<=s.time){
   const r=RECIPES[i];line.end=0;line.done++;s.coins+=r.fee;s.earned+=r.fee;
   events.push({type:'processed',name:r.product,amount:r.fee});
  }
  if(s.mill.worker)begin(s,i);
 }
}
function validMill(s){
 const m=s.mill;
 if(!m||typeof m.built!=='boolean'||typeof m.worker!=='boolean'||m.worker&&!m.built||!Array.isArray(m.lines)||m.lines.length!==RECIPES.length)return false;
 let used=0;
 for(const [i,l] of m.lines.entries()){
  if(!l||![l.stock,l.done].every(v=>Number.isSafeInteger(v)&&v>=0)||!Number.isFinite(l.end)||l.end<0||l.end&&(l.end<=s.time||l.end>s.time+RECIPES[i].seconds))return false;
  used+=l.stock+(l.done+Number(!!l.end))*RECIPES[i].need;
 }
 return used<=(m.built?s.sold:0);
}
const TOWN={house:[60,120,200],road:[85,165],invite:[35,65,95],names:['小麦','阿栗','桃桃'],roads:['土路','石板路','花砖路']};
const LANES=[[[220,520],[480,580],[820,590],[1230,660]],[[430,260],[425,580],[650,710],[655,1100]],[[815,430],[840,630],[1090,1000]],[[335,952],[653,952]]];
function newTown(){return {house:0,road:0,invite:0,credit:0,income:0};}
function pace(s,p){
 if(!s.town.road)return 1;
 for(const lane of LANES)for(let i=1;i<lane.length;i++){
  const [x,y]=lane[i-1],dx=lane[i][0]-x,dy=lane[i][1]-y;
  const k=clamp(((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy),0,1);
  if(Math.hypot(p.x-x-k*dx,p.y-y-k*dy)<26)return 1+s.town.road*.2;
 }
 return 1;
}
const WISHES=[
 {crop:'wheat',name:'麦子',need:12,story:'我想烤一炉面包，分给街坊。'},
 {crop:'corn',name:'玉米',need:8,story:'炭火生好了，就等甜玉米上架！'},
 {crop:'sunflower',name:'向日葵',need:6,story:'把金色花环挂在家门口吧。'}
];
const PRIZES=['三色彩旗','团圆灯笼','向日葵花坛'];
function newFair(){return {goods:[0,0,0],prizes:[false,false,false],round:0,end:0,bonus:0};}
function festival(s){
 const f=s.fair,hearts=f.goods.map((n,i)=>Math.floor(n/WISHES[i].need));
 return {hearts,tickets:hearts.reduce((a,n)=>a+n,0)-f.prizes.reduce((a,v,i)=>a+(v?i+1:0),0),
  ready:Math.min(...hearts)>f.round,left:Math.max(0,Math.ceil(f.end-s.time))};
}
function deliveries(s,items,events){
 const f=s.fair;
 for(let i=0;i<s.town.invite;i++){
  const w=WISHES[i],before=f.goods[i];
  f.goods[i]+=items.filter(item=>item.crop===w.crop).length;
  const n=Math.floor(f.goods[i]/w.need)-Math.floor(before/w.need);
  if(n)events.push({type:'wish',name:TOWN.names[i],count:n});
 }
}
function create(){return{fair:newFair(),town:newTown(),mill:newMill(),version:VERSION,machine:0,garage:0,sunSold:0,boxes:[null,null],opened:0,jobsDone:0,jobCount:0,chain:freshChain(),bridge:false,trees:orchard(),appleSold:0,fruitBonus:false,time:0,coins:0,earned:0,player:{x:450,y:549,face:1},bag:[],levels:{blade:0,bag:0,speed:0},unlocked:[true,false,false,false,false],crops:cells(),sold:0,cornSold:0,harvested:0,claimed:[],helper:null,irrigated:false,won:false,continuing:false,cuts:0,sales:0,cutTimer:0,sellTimer:0,createdAt:Date.now()};}
const MACHINES=[
 {name:'手持镰刀',cost:0,r:0,load:0,v:0,batch:4,interval:.23,desc:'轻装步行，靠近作物自动挥镰。'},
 {name:'双持镰刀',cost:55,r:14,load:0,v:0,batch:8,interval:.18,desc:'左右同时挥镰，基础每刀收 8 份。'},
 {name:'电动割草机',cost:135,r:32,load:28,v:16,batch:12,interval:.13,desc:'双转盘连续收割，集草箱多装 28 份。'},
 {name:'小拖拉机',cost:260,r:44,load:84,v:65,batch:16,interval:.12,desc:'挂斗多装 84 份，移速提高 65，快速卸货。'},
 {name:'联合收割机',cost:480,r:76,load:168,v:72,batch:28,interval:.1,desc:'宽幅割台，多装 168 份。点「扫田」自动收一轮并回集市。'}
];
function stats(s,id=s.machine){
 const m=MACHINES[id];
 return {range:46+s.levels.blade*18+m.r,capacity:28+s.levels.bag*28+m.load,
  speed:155+s.levels.speed*29+m.v,batch:m.batch+s.levels.blade*3,interval:m.interval};
}
function totalValue(bag){return bag.reduce((a,c)=>a+c.price+(c.extra||0),0);}
function order(s){return ORDERS.find(o=>!s.claimed.includes(o.id))||null;}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function orderCheck(s,events){let o=order(s);while(o&&s[o.key]>=o.target){s.claimed.push(o.id);s.coins+=o.reward;s.earned+=o.reward;events.push({type:'order',id:o.id,name:o.name,amount:o.reward});o=order(s);}}
function sell(s,items,who,events){if(!items.length)return;const count=items.length,t=s.town;
 t.credit+=count*t.invite;
 const extra=Math.floor(t.credit/10),bonus=s.fair.end>s.time?count:0,amount=totalValue(items)+extra+bonus;
 s.fair.bonus+=bonus;deliveries(s,items,events);
 t.credit%=10;t.income+=extra;s.coins+=amount;s.earned+=amount;s.sold+=count;s.sunSold+=items.filter(i=>i.plot===3).length;s.cornSold+=items.filter(i=>i.crop==='corn').length;s.appleSold+=items.filter(i=>i.crop==='apple').length;
 if(s.mill.built)for(const [i,r] of RECIPES.entries())s.mill.lines[i].stock+=items.filter(item=>item.crop===r.crop).length;
 if(s.fruitBonus)deliverJob(s,items,events);
 else if(s.appleSold>=24){s.fruitBonus=true;s.coins+=120;s.earned+=120;events.push({type:'order',id:'apple',name:'果园第一单',amount:120});}
 s.sales++;events.push({type:'sell',who,amount,count});orderCheck(s,events);}
function moveTo(p,t,speed,dt){const goal=waypoint(p,t),dx=goal.x-p.x,dy=goal.y-p.y,d=Math.hypot(dx,dy),n=Math.min(d,speed*dt);if(d>.001){p.x+=dx/d*n;p.y+=dy/d*n;if(Math.abs(dx)>.1)p.face=Math.sign(dx);}return distance(p,t)<2;}
function step(s,dt,input={x:0,y:0}){
 const events=[];dt=clamp(Number.isFinite(dt)?dt:0,0,.05);if(s.won&&!s.continuing)return events;s.time+=dt;
 if(s.fair.end&&s.time>=s.fair.end){s.fair.end=0;events.push({type:'fairEnd'});}
 production(s,events);const st=stats(s),speed=st.speed*pace(s,s.player),mag=Math.hypot(input.x||0,input.y||0),m=Math.max(1,mag);
 riverMove(s.player,clamp(s.player.x+(input.x||0)/m*speed*dt,westLimit(s),BOUNDS.right),
  clamp(s.player.y+(input.y||0)/m*speed*dt,BOUNDS.top,BOUNDS.bottom),s.bridge);
 for(const id of [3,4]){
  const chest=treasure(s,id);
  if(chest&&distance(chest,s.player)<42){
   s.coins+=chest.amount;s.earned+=chest.amount;s.opened++;
   s.boxes[id-3]=rollBox(s.time+45,s.boxes[id-3].site);
   events.push({type:'chest',amount:chest.amount});
  }
 }
 if(Math.abs(input.x||0)>.05)s.player.face=Math.sign(input.x);
 if(s.bridge)for(const t of s.trees)if(!t.fruit&&t.readyAt<=s.time)t.fruit=8;
 s.cutTimer=Math.max(0,s.cutTimer-dt);s.sellTimer=Math.max(0,s.sellTimer-dt);
 if(s.chain.hits&&s.time>=s.chain.until)s.chain.hits=0;
 if(s.cutTimer<=0&&s.bag.length<st.capacity&&(!s.machine||distance(s.player,MARKET)>=MARKET.r)){
  const nearby=s.crops.filter(c=>s.unlocked[c.plot]&&c.readyAt<=s.time&&distance(c,s.player)<st.range).sort((a,b)=>distance(a,s.player)-distance(b,s.player));
  const count=Math.min(nearby.length,st.capacity-s.bag.length,st.batch);
  if(count){
   const chain=s.chain,cut=[];
   chain.hits++;chain.until=s.time+CHAIN_WINDOW;chain.best=Math.max(chain.best,chain.hits);
   const bonus=chain.hits%4===0?Math.min(6,chain.hits/2):0;
   s.cutTimer=st.interval;
   for(let i=0;i<count;i++){
    const c=nearby[i],p=PLOTS[c.plot],star=starCrop(c);
    const extra=(star?p.price*9:0)+(i===0?bonus:0);
    if(star)chain.stars++;
    chain.extra+=extra;
    c.season++;c.readyAt=s.time+p.regrow*(s.irrigated?.55:1);
    s.bag.push({crop:p.crop,price:p.price,plot:p.id,extra});
    s.harvested++;cut.push({x:c.x,y:c.y,plot:c.plot,star});
   }
   s.cuts++;
   events.push({type:'cut',crops:cut,count,bonus,hits:chain.hits,full:s.bag.length===st.capacity});
  }
 }
 if(distance(s.player,MARKET)<MARKET.r&&s.bag.length&&s.sellTimer<=0){s.sellTimer=.075;const items=s.bag.splice(0,Math.min([5,5,9,18,35][s.machine],s.bag.length));sell(s,items,'player',events);}
 if(s.helper){const h=s.helper;h.phaseTime=(h.phaseTime||0)+dt;
  if(h.mode==='follow'){
   if(s.bag.length>=Math.ceil(st.capacity*.58)&&distance(h,s.player)<83){h.cargo=s.bag.splice(0,Math.min(28,s.bag.length));h.mode='deliver';events.push({type:'handoff',count:h.cargo.length});}
   else if(distance(h,s.player)>55)moveTo(h,{x:s.player.x-37,y:s.player.y+20},st.speed*1.16*pace(s,h),dt);
  }else if(h.mode==='deliver'){
   if(moveTo(h,MARKET,230*pace(s,h),dt)){sell(s,h.cargo,'helper',events);h.cargo=[];h.mode='return';}
  }else if(moveTo(h,s.player,250*pace(s,h),dt))h.mode='follow';
 }
 return events;
}
function action(s,a){
 if(s.won&&!s.continuing)return{ok:false,reason:'先选择继续经营，或开启新的收割。'};
 if(a.type==='party'){
  const status=festival(s);
  if(!status.ready||status.left)return {ok:false,reason:'等三位邻居各备好一单，再开下一场。'};
  s.fair.round++;s.fair.end=s.time+60;
  return {ok:true,type:'party',message:'丰收节开幕！60 秒内每份作物多卖 1 金。'};
 }
 if(a.type==='prize'){
  const i=a.id;
  if(!Number.isInteger(i)||!PRIZES[i]||s.fair.prizes[i]||festival(s).tickets<i+1)return {ok:false,reason:'已兑换或节日券不足。'};
  s.fair.prizes[i]=true;
  return {ok:true,type:'prize',message:PRIZES[i]+'已布置在住宅街！'};
 }
 if(a.type==='town'){
  const t=s.town,id=a.id;
  if(!['house','road','invite'].includes(id))return {ok:false,reason:'没有这项建设。'};
  const cost=TOWN[id][t[id]];
  if(!cost||id==='invite'&&t.invite>=t.house)return {ok:false,reason:'已完成或没有空房。'};
  if(s.coins<cost)return {ok:false,reason:'还差 '+(cost-s.coins)+' 金。'};
  s.coins-=cost;t[id]++;
  return {ok:true,type:'town',message:id==='house'?'新房落成，快邀请居民吧！':id==='road'?TOWN.roads[t.road]+'通车啦！':TOWN.names[t.invite-1]+'搬进了小镇！'};
 }
 if(a.type==='build'||a.type==='hire'){
  const build=a.type==='build',cost=build?BUILD:HIRE;
  if(build?s.mill.built:!s.mill.built||s.mill.worker)return {ok:false,reason:'请检查加工厂状态。'};
  if(s.coins<cost)return {ok:false,reason:'还差 '+(cost-s.coins)+' 金币。'};
  s.coins-=cost;s.mill[build?'built':'worker']=true;
  return {ok:true,type:a.type,message:build?'加工厂开张！卖货后就能接单。':'阿满上岗，原料够了就自动开工。'};
 }
 if(a.type==='process'){
  if(!s.mill.built||!Number.isInteger(a.id)||!RECIPES[a.id]||!begin(s,a.id))return {ok:false,reason:'正在加工或原料不足。'};
  return {ok:true,type:a.type,message:RECIPES[a.id].product+'开工！关掉窗口继续生产。'};
 }
 if(a.type==='machine'){
  const id=a.id,m=MACHINES[id];
  if(!Number.isInteger(id)||!m||id>s.garage+1)return{ok:false,reason:'按顺序解锁前一台装备。'};
  if(id===s.machine)return{ok:false,reason:'已经装备。'};
  const cost=id>s.garage?m.cost:0;
  if(s.coins<cost)return{ok:false,reason:'还差 '+(cost-s.coins)+' 金币。'};
  if(s.bag.length>stats(s,id).capacity)return{ok:false,reason:'货物太多，先回集市卸货。'};
  s.coins-=cost;s.machine=id;s.garage=Math.max(id,s.garage);s.cutTimer=0;
  return{ok:true,type:'machine',id,cost,message:'已装备'+m.name};
 }
 if(a.type==='upgrade'){
  const def=UPGRADES[a.id];if(!def)return{ok:false,reason:'没有这项升级。'};const level=s.levels[a.id],cost=def.costs[level];if(cost===undefined)return{ok:false,reason:'已经升至满级。'};if(s.coins<cost)return{ok:false,reason:`还差 ${cost-s.coins} 金币，再收一趟就好。`};s.coins-=cost;s.levels[a.id]++;return{ok:true,type:'upgrade',id:a.id,message:def.labels[level+1]+'已装备！',cost};
 }
 if(a.type==='unlock'){
  const p=PLOTS[a.id];if(!p||p.id===0)return{ok:false,reason:'请选择待开垦的农田。'};if(s.unlocked[p.id])return{ok:false,reason:'这片田已经开垦了。'};if(p.id===2&&!s.unlocked[1])return{ok:false,reason:'先开垦甜玉米地，再向南坡扩展。'};const reason=requirement(s,p.id);if(reason)return{ok:false,reason};if(s.coins<p.cost)return{ok:false,reason:`开垦还差 ${p.cost-s.coins} 金币。`};s.coins-=p.cost;s.unlocked[p.id]=true;if(p.id>=3)s.boxes[p.id-3]=rollBox(s.time);return{ok:true,type:'unlock',id:p.id,message:p.name+'开垦完成，作物已经成熟！',cost:p.cost};
 }
 if(a.type==='helper'){
  if(s.helper)return{ok:false,reason:'阿禾已经加入收割队。'};if(!s.unlocked[1])return{ok:false,reason:'开垦玉米地后，运输助手就会加入。'};if(s.coins<HELPER_PRICE)return{ok:false,reason:`雇用助手还差 ${HELPER_PRICE-s.coins} 金币。`};s.coins-=HELPER_PRICE;s.helper={x:MARKET.x,y:MARKET.y+30,face:1,mode:'return',cargo:[],phaseTime:0};return{ok:true,type:'helper',message:'阿禾加入！背篓超过六成时，会帮你运走一批作物。',cost:HELPER_PRICE};
 }
 if(a.type==='shake')return shake(s,a.id);
 if(a.type==='bridge'){
  if(!s.irrigated||s.bridge)return {ok:false,reason:s.bridge?'木桥已经修好了。':'先修好灌溉塔。'};
  if(s.coins<BRIDGE_PRICE)return {ok:false,reason:'修桥还差 '+(BRIDGE_PRICE-s.coins)+' 金币。'};
  s.coins-=BRIDGE_PRICE;s.bridge=true;
  return {ok:true,type:'bridge',message:'木桥通了！点「去果园」过河摇苹果。'};
 }
 if(a.type==='tower'){
  if(s.irrigated)return{ok:false,reason:'灌溉塔已经修好了。'};if(!s.unlocked[2])return{ok:false,reason:'先开垦南坡大麦田。'};if(s.claimed.length<3)return{ok:false,reason:'先完成前 3 份粮食订单。'};if(s.coins<280)return{ok:false,reason:`修塔还差 ${280-s.coins} 金币。`};s.coins-=280;for(const c of s.crops)if(c.readyAt>s.time)c.readyAt=s.time+(c.readyAt-s.time)*.55;s.irrigated=true;s.won=true;s.winTime=s.time;return{ok:true,type:'win',message:'水流重新穿过荒地。锈谷，丰收了！',cost:280};
 }
 return{ok:false,reason:'未知操作。'};
}
function restore(raw){try{const s=typeof raw==='string'?JSON.parse(raw):JSON.parse(JSON.stringify(raw));if(!s||s.version!==VERSION)return null;
 for(const k of ['time','coins','earned','sold','cornSold','harvested','cuts','sales','cutTimer','sellTimer','createdAt'])if(!Number.isFinite(s[k])||s[k]<-1)return null;
 if(s.time<0||s.coins<0||s.sold<0||s.cornSold>s.sold||s.harvested<s.sold)return null;
 if(!s.player||!Number.isFinite(s.player.x)||!Number.isFinite(s.player.y))return null;s.player.x=clamp(s.player.x,BOUNDS.left,BOUNDS.right);s.player.y=clamp(s.player.y,BOUNDS.top,BOUNDS.bottom);
 if(!s.levels||Object.keys(UPGRADES).some(k=>!Number.isInteger(s.levels[k])||s.levels[k]<0||s.levels[k]>3))return null;
 if(s.machine===undefined&&s.garage===undefined){s.machine=0;s.garage=0;}
 if(!Number.isInteger(s.machine)||!Number.isInteger(s.garage)||s.machine<0||s.machine>s.garage||s.garage>=MACHINES.length)return null;
 if(s.unlocked?.length===3&&s.boxes===undefined&&s.crops?.length===PLOTS.slice(0,3).reduce((n,p)=>n+p.cols*p.rows,0)){
  s.crops.push(...cells().slice(s.crops.length));s.unlocked.push(false,false);
  Object.assign(s,{sunSold:0,opened:0,boxes:[null,null]});
 }
 if(!Array.isArray(s.unlocked)||s.unlocked.length!==5||s.unlocked.some(x=>typeof x!=='boolean')||!s.unlocked[0]||s.unlocked[2]&&!s.unlocked[1])return null;
 if(!Number.isSafeInteger(s.sunSold)||s.sunSold<0||s.sunSold>s.sold||!Number.isSafeInteger(s.opened)||s.opened<0||!Array.isArray(s.boxes)||s.boxes.length!==2)return null;
 for(const id of [3,4]){
  const b=s.boxes[id-3];
  if(!s.unlocked[id]){if(b!==null)return null;continue;}
  if(requirement(s,id)||!b||![0,1,2].includes(b.site)||!Number.isFinite(b.ready)||b.ready<0||b.ready>s.time+45||!Number.isInteger(b.amount)||b.amount<20||b.amount>60||b.amount%5)return null;
 }
 s.player.x=Math.max(westLimit(s),s.player.x);
 if(s.bridge===undefined)Object.assign(s,{bridge:false,trees:orchard(),appleSold:0,fruitBonus:false});
 if(typeof s.bridge!=='boolean'||s.bridge&&!s.irrigated||!Number.isInteger(s.appleSold)||s.appleSold<0||s.appleSold>s.sold||s.fruitBonus!==(s.appleSold>=24))return null;
 if(s.jobsDone===undefined&&s.jobCount===undefined){s.jobsDone=0;s.jobCount=0;}
 if(!Number.isSafeInteger(s.jobsDone)||s.jobsDone<0||!Number.isInteger(s.jobCount)||s.jobCount<0||s.jobCount>=job(s).target||(!s.fruitBonus&&(s.jobsDone||s.jobCount)))return null;
 const grove=orchard();
 if(!Array.isArray(s.trees)||s.trees.length!==grove.length||s.trees.some(t=>!Number.isInteger(t.fruit)||t.fruit<0||t.fruit>8||!Number.isFinite(t.readyAt)||t.readyAt<0||t.readyAt>s.time+18))return null;
 s.trees=grove.map((t,i)=>({...t,fruit:s.trees[i].fruit,readyAt:s.trees[i].readyAt}));
 riverMove(s.player,s.player.x,s.player.y,s.bridge);
 if(s.chain===undefined)s.chain=freshChain();
 if(!s.chain||['hits','best','extra','stars'].some(k=>!Number.isSafeInteger(s.chain[k])||s.chain[k]<0)
    ||s.chain.hits>s.chain.best||s.chain.best>s.cuts||!Number.isFinite(s.chain.until)||s.chain.until>s.time+CHAIN_WINDOW)return null;
 const validItems=items=>Array.isArray(items)&&items.length<=stats(s).capacity&&items.every(i=>{
  if(!i)return false;
  if(i.plot==='orchard')return s.bridge&&i.crop===APPLE.crop&&i.price===APPLE.price&&i.extra===undefined;
  const p=PLOTS[i.plot],extra=i.extra??0;
  return p&&i.crop===p.crop&&i.price===p.price&&Number.isInteger(extra)&&[0,2,4,6].some(n=>extra===n||extra===9*p.price+n);
 });
 if(!validItems(s.bag)||!Array.isArray(s.claimed)||new Set(s.claimed).size!==s.claimed.length||s.claimed.some((id,i)=>ORDERS[i]?.id!==id))return null;
 const fresh=cells();if(!Array.isArray(s.crops)||s.crops.length!==fresh.length||s.crops.some((c,i)=>c.id!==fresh[i].id||!Number.isSafeInteger(c.season??0)||(c.season??0)<0||!Number.isFinite(c.readyAt)||c.readyAt<0||c.readyAt>s.time+20))return null;
 s.crops=s.crops.map((c,i)=>({...fresh[i],season:c.season??0,readyAt:c.readyAt}));
 if(s.helper&&(!Number.isFinite(s.helper.x)||!Number.isFinite(s.helper.y)||!['follow','deliver','return'].includes(s.helper.mode)||!validItems(s.helper.cargo)))return null;
 if(typeof s.irrigated!=='boolean'||typeof s.won!=='boolean'||typeof s.continuing!=='boolean'||s.irrigated!==s.won)return null;
 if(s.mill===undefined)s.mill=newMill();
 if(!validMill(s))return null;
 if(s.town===undefined)s.town=newTown();
 const t=s.town;
 if(!t||['house','invite','road','credit','income'].some(k=>!Number.isSafeInteger(t[k])||t[k]<0)
  ||t.house>3||t.invite>t.house||t.road>2||t.credit>9||t.income*10+t.credit>s.sold*t.invite)return null;
 if(s.fair===undefined)s.fair=newFair();
 const f=s.fair;
 if(!f||!Array.isArray(f.goods)||f.goods.length!==3||f.goods.some((v,i)=>!Number.isSafeInteger(v)||v<0||i>=t.invite&&v)
  ||f.goods.reduce((a,v)=>a+v,0)>s.sold||f.goods[1]>s.cornSold||f.goods[2]>s.sunSold
  ||!Array.isArray(f.prizes)||f.prizes.length!==3||f.prizes.some(v=>typeof v!=='boolean')
  ||!Number.isSafeInteger(f.round)||f.round<0||!Number.isSafeInteger(f.bonus)||f.bonus<0||f.bonus>s.sold
  ||!Number.isFinite(f.end)||f.end<0||f.end&&(f.end<=s.time||f.end>s.time+60)||!f.round&&(f.end||f.bonus))return null;
 const status=festival(s);
 if(status.tickets<0||Math.min(...status.hearts)<f.round)return null;
 return s;
 }catch(e){return null;}}
return{WISHES,PRIZES,festival,TOWN,LANES,pace,RECIPES,BUILD,HIRE,MACHINES,westLimit,requirement,treasure,job,VERSION,CHAIN_WINDOW,starCrop,RIVER,BRIDGE_PRICE,waypoint,growing,BOUNDS,MARKET,TOWER,PLOTS,UPGRADES,ORDERS,HELPER_PRICE,create,stats,totalValue,order,step,action,restore,distance};
});
