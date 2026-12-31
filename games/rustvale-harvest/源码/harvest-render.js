(function(root){
'use strict';
const G=root.HarvestCore;
function rng(seed){let s=seed;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
const project=(x,y)=>({x:x+y*.24,y:y*.72});
const unproject=(x,y)=>({x:x-y/3,y:y/.72});
function create(canvas){
 let ctx=canvas.getContext('2d',{alpha:false});let width=1,height=1,dpr=1,scale=1,camera={x:840,y:430},target=null,time=0,assets={},particles=[],swings=[],floats=[],click=null,ready=false,reduce=false;
 const rand=rng(72619),dots=Array.from({length:850},()=>({x:100+rand()*1400,y:90+rand()*1130,r:.5+rand()*1.7,a:.05+rand()*.17}));
 const trees=Array.from({length:42},(_,i)=>({x:i<18?210+rand()*1060:180+rand()*1450,y:i<18?90+rand()*95:1030+rand()*190,s:.7+rand()*.8}));
 const scenery=[{id:'factory',x:480,y:116,size:263},{id:'shack',x:245,y:365,size:176},{id:'workshop',x:245,y:670,size:190},{id:'water',x:1175,y:840,size:205},{id:'tent',x:1180,y:190,size:145},{id:'bus',x:251,y:865,size:180},{id:'container',x:1230,y:610,size:183},{id:'rock',x:1280,y:1040,size:105},{id:'rock',x:175,y:830,size:110},{id:'rock',x:1320,y:216,size:95},{id:'flowers',x:400,y:745,size:75}];
 const images=['factory','shack','workshop','water','tent','bus','container','rock','flowers'];
 const loading=Promise.all(images.map(id=>new Promise(resolve=>{const img=new Image();img.onload=()=>{assets[id]=img;resolve(true);};img.onerror=()=>resolve(false);img.src='独立素材/'+id+'.png';}))).then(results=>{ready=true;return results.every(Boolean);});
 function resize(){const r=canvas.getBoundingClientRect();width=r.width;height=r.height;dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);scale=width<650?.95:width<1000?1.05:1.22;if(height<400)scale=.94;}
 function screen(p){const q=project(p.x,p.y);return{x:(q.x-camera.x)*scale+width*.5,y:(q.y-camera.y)*scale+height*.54};}
 function world(x,y){return unproject((x-width*.5)/scale+camera.x,(y-height*.54)/scale+camera.y);}
 function path(pts,fill,stroke,lw=1){ctx.beginPath();pts.forEach((p,i)=>{const q=project(p[0],p[1]);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);});ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
 function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
 function stroke(x1,y1,x2,y2,color,lw){ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
 function text(t,x,y,size=11,color='#868653',align='center'){ctx.font=`${size}px "Segoe UI","Microsoft YaHei",sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y);}
 function roundRect(x,y,w,h,r,fill,strokeColor){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(strokeColor){ctx.strokeStyle=strokeColor;ctx.lineWidth=1;ctx.stroke();}}
 function label(t,x,y,bg='#f5f0d8e8',color='#8b8f62',size=10){color='#4f4d2d';size=Math.max(11,size);ctx.font=`${size}px "Microsoft YaHei",sans-serif`;let w=ctx.measureText(t).width+20;roundRect(x-w/2,y-11,w,22,4,bg,'#fff5');text(t,x,y,size,color);}
 function cropSprite(kind,variant){const c=document.createElement('canvas');c.width=56;c.height=72;const x=c.getContext('2d'),r=rng(variant+736);
  x.lineCap='round';
  if(kind==='sunflower'||kind==='pumpkin'){
   const oval=(a,b,w,h,t,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(a,b,w,h,t,0,Math.PI*2);x.fill();};
   const sun=kind==='sunflower',cx=25+r()*6,cy=sun?17+r()*9:51+r()*3;
   strokeSprite(x,28,68,cx,cy,'#345d31',4);
   for(const side of [-1,1]){
    oval(28+side*10,54+side*5,14,6,side*.66,'#327341');
    oval(28+side*10,51+side*5,12,4,side*.66,'#83b939');
   }
   if(sun){
    for(let i=0;i<13;i++){
     const a=i*6.283/13;
     oval(cx+Math.cos(a)*11,cy+Math.sin(a)*11,7,3.9,a,i%2?'#ffbf07':'#ffe442');
    }
    oval(cx,cy,10,10,0,'#b14e14');oval(cx,cy-1,8,8,0,'#61371b');
    for(let k=0;k<8;k++)oval(cx+Math.cos(k*2.4)*k*.83,cy+Math.sin(k*2.4)*k*.83,1,1,0,'#db8836');
   }else{
    oval(cx,cy+9,23,9,0,'#64371777');
    for(let i=-2;i<=2;i++){
     oval(cx+i*6,cy,8,16-Math.abs(i)*2,-i*.12,'#ac4019');
     oval(cx+i*6,cy-1,7,14-Math.abs(i)*2,-i*.12,i===0?'#ffac1c':'#fa7213');
    }
    strokeSprite(x,cx,cy-12,cx+4,cy-22,'#446128',5);
    oval(cx-7,cy-7,3,5,.4,'#ffce4e');
   }
  }else if(kind==='wheat'){for(let k=0;k<6;k++){const bx=8+k*7+r()*5,by=70-r()*5,lean=(r()-.5)*12,top=8+r()*19;
   x.strokeStyle=k%2?'#bb761e':'#e1991c';x.lineWidth=2.7;x.beginPath();x.moveTo(bx,by);x.quadraticCurveTo(bx+lean*.3,top+16,bx+lean,top);x.stroke();
   for(let j=0;j<6;j++){const yy=top+j*3.1,xx=bx+lean*(1-(yy-top)/(by-top));for(const side of [-1,1]){x.fillStyle=j>3?'#e99216':j%2?'#ffc329':'#ffe373';x.beginPath();x.ellipse(xx+side*2.5,yy,2.6,3.9,side*.58,0,Math.PI*2);x.fill();}}
   x.strokeStyle='#c7af5f';x.lineWidth=.6;x.beginPath();x.moveTo(bx+lean,top-4);x.lineTo(bx+lean,top+3);x.stroke();}
  }else{for(let k=0;k<3;k++){const bx=17+k*10,top=9+r()*9,by=65;x.strokeStyle='#809855';x.lineWidth=2.4;x.beginPath();x.moveTo(bx,by);x.lineTo(bx-2,top);x.stroke();for(let j=0;j<4;j++){const yy=top+12+j*9,side=j%2?1:-1;x.fillStyle=j%2?'#498c3b':'#89bf42';x.beginPath();x.moveTo(bx,yy+13);x.quadraticCurveTo(bx+side*21,yy-7,bx+side*24,yy);x.quadraticCurveTo(bx+side*10,yy,bx,yy+13);x.fill();}x.fillStyle='#ffb92e';x.beginPath();x.ellipse(bx+4,40,3.4,8,-.3,0,Math.PI*2);x.fill();for(let i=0;i<3;i++)strokeSprite(x,bx+2,36+i*3,bx+6,36+i*3,'#d0ad50',.7);}}
  return c;
 }
 function strokeSprite(c,x,y,a,b,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();}
 const sprites={sunflower:Array.from({length:5},(_,i)=>cropSprite('sunflower',i)),pumpkin:Array.from({length:5},(_,i)=>cropSprite('pumpkin',i)),wheat:Array.from({length:5},(_,i)=>cropSprite('wheat',i)),corn:Array.from({length:5},(_,i)=>cropSprite('corn',i))};
 function ground(s){
  ctx.fillStyle=s.irrigated?'#73b669':'#d5ae70';ctx.fillRect(camera.x-width/scale,camera.y-height/scale,width/scale*2,height/scale*2);
  // Broad farmland terraces keep the world continuous beyond the moving camera.
  path([[155,195],[1300,195],[1450,1080],[210,1130]],s.irrigated?'#98cc68':'#e9c782');
  ctx.lineCap='round';const road=(points,w,color)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();points.forEach((p,i)=>{const q=project(...p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);});ctx.stroke();};
  const level=s.town.road;
  G.LANES.forEach((lane,i)=>{
   if(i===3&&!level&&!s.town.house)return;
   const w=[50,43,33,34][i];
   if(!level){road(lane,w,'#eddfb4');return;}
   road(lane,w+4,'#97734c');road(lane,w,level===1?'#b0a390':'#bd6940');
   ctx.lineCap='butt';ctx.setLineDash([15,2]);road(lane,w-6,level===1?'#dfd7bd':'#f5bb79');
   ctx.setLineDash([]);ctx.lineCap='round';road(lane,1.5,level===1?'#bcad99':'#cc794a');
  });
  for(const d of dots){const p=project(d.x,d.y);ellipse(p.x,p.y,d.r*1.4,d.r*.45,'#928554'+Math.round(d.a*255).toString(16).padStart(2,'0'));}
  // Scatter clumps outside the tilled rows, with a strip of wildflowers along the fence.
  for(let i=0;i<205;i++){
   const x=165+(i*491%1173),y=174+(i*277%887);
   if(y>520&&y<694||Math.abs(x-425)<38)continue;
   const p=project(x,y);if(Math.abs(p.x-camera.x)>width/(2*scale)+25||Math.abs(p.y-camera.y)>height/(2*scale)+25)continue;
   ellipse(p.x,p.y,9+i%11,2+i%4,s.irrigated?'#569b6044':'#a5803744');
   for(let j=-1;j<=1;j++)stroke(p.x+j*2,p.y,p.x+j*5,p.y-4-(i+j*7)%6,s.irrigated?'#478d48':'#83883d',1.9);
   if(i%4===1){ellipse(p.x+4,p.y-8,3.2,3.1,i%3?'#fff9d5':'#e46942');ellipse(p.x+4,p.y-8,1.4,1.4,'#eda521');}
  }
  river(s,road);
  if(camera.x-width/scale*.5<460){
   for(const id of [3,4]){
    if(!s.unlocked[id])continue;
    const l=id===3?-450:-1100,r=id===3?180:-450;
    path([[l,10],[r,10],[r,1260],[l,1260]],id===3?'#aaca66':'#d9a05c');
    const rand=rng(87+id);
    for(let i=0;i<125;i++){
     const q=project(l+rand()*(r-l),130+rand()*990);
     ellipse(q.x,q.y,8+rand()*13,4,id===3?'#78974355':'#b6662555');
     if(i%3===0){stroke(q.x,q.y,q.x+2,q.y-8,'#627434',2);ellipse(q.x+2,q.y-9,3,3,id===3?'#fff6b1':'#ffe1a7');}
    }
    for(let i=0;i<22;i++){
     const q=project(l+rand()*(r-l),i%2?180+rand()*52:1020+rand()*90);
     ellipse(q.x,q.y,31,8,'#644a2938');stroke(q.x,q.y,q.x,q.y-36,'#694524',7);
     ellipse(q.x,q.y-39,28,30,id===3?'#39824b':'#b44621');
     ellipse(q.x-7,q.y-49,22,20,id===3?'#73b341':'#ed7623');
     ellipse(q.x-13,q.y-56,13,10,id===3?'#aed550':'#ffb52f');
    }
    const lane=id===3?[[225,520],[96,609],[-223,618],[-450,555]]:[[-450,555],[-798,550],[-1015,680]];
    road(lane,40,'#bd894d');road(lane,34,'#f8dc9b');
   }
  }
  // Terraced dirt rows, raised edges and recurring crop roots.
  for(const p of G.PLOTS){if(p.id>=3&&!s.unlocked[p.id])continue;const x=p.x-16,y=p.y-16,w=(p.cols-1)*25+33,h=(p.rows-1)*25+33;
   path([[x+5,y+7],[x+w+5,y+7],[x+w+5,y+h+7],[x+5,y+h+7]],'#80532ab3');
   path([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],s.unlocked[p.id]?(s.irrigated?'#986135':'#a76b38'):'#c7955e','#dacb93',2);
   if(s.unlocked[p.id]){for(let row=0;row<p.rows;row++){road([[x+7,p.y+row*25+5],[x+w-7,p.y+row*25+5]],7,'#96875445');road([[x+7,p.y+row*25+11],[x+w-7,p.y+row*25+11]],3,'#d4bd8244');}}
   else{ctx.save();ctx.globalAlpha=.35;for(let row=0;row<p.rows;row+=2)road([[x+7,p.y+row*25],[x+w-7,p.y+row*25]],2,'#9e985c');ctx.restore();for(let i=0;i<12;i++){const q=project(x+(i*79%w),y+(i*47%h));stroke(q.x-4,q.y,q.x-8,q.y-10,'#a3a16c',1.5);stroke(q.x-2,q.y,q.x+3,q.y-12,'#aba775',1.5);}}
  }
  // Low fence along the northern border and the southern gate.
  for(const y of [204,1110])for(let x=250;x<1250;x+=70){const a=project(x,y),b=project(x+60,y);stroke(a.x,a.y-8,b.x,b.y-8,'#bba87a',3);stroke(a.x,a.y-16,b.x,b.y-16,'#d7c28d',2);stroke(a.x,a.y+2,a.x,a.y-24,'#9b9365',3);}
  if(s.irrigated){road([[1177,815],[1150,736],[820,688],[810,275]],12,'#91aa87');road([[1177,815],[1150,736],[820,688],[810,275]],7,'#b7d4b3');for(let i=0;i<12;i++){const q=project(835,302+i*30);stroke(q.x-5+Math.sin(time*2+i)*2,q.y,q.x+6,q.y,'#dfedc7',1.3);}for(let i=0;i<95;i++){const p=project(240+(i*97%1090),210+(i*83%850));ellipse(p.x,p.y,4,1.3,'#a6b67888');if(i%4===0){stroke(p.x,p.y,p.x-2,p.y-7,'#96a46d',1);ellipse(p.x-2,p.y-8,2,2,'#f3e8ba');}}}
  for(const tr of trees){if(tr.x>1370)continue;const p=project(tr.x,tr.y),green=s.irrigated?'#3f8f51':'#728c45';stroke(p.x,p.y,p.x-2,p.y-12*tr.s,'#9f9c68',2);ellipse(p.x+6,p.y,24*tr.s,7*tr.s,'#49462132');ellipse(p.x-3,p.y-17*tr.s,19*tr.s,18*tr.s,green);ellipse(p.x-7,p.y-26*tr.s,13*tr.s,13*tr.s,s.irrigated?'#7bbb4f':'#a7b952');ellipse(p.x+6,p.y-15*tr.s,10*tr.s,10*tr.s,s.irrigated?'#adc681':'#c0c58e');}
 }
 function river(s,road){
  const {west:l,east:r,y,half}=G.RIVER;
  if(camera.x+width/scale*.5<l-180)return;
  const strip=(a,b,c)=>path([[a,-900],[b,-900],[b,2150],[a,2150]],c);
  strip(r,3400,'#9ccc68');strip(l-7,r+8,'#e4cf99');strip(l,r,'#67c6ce');strip(l+10,r-10,'#3bacca');
  for(let i=0;i<95;i++){
   const q=project(l+17+(i*47)%99,-260+i*19+(reduce?0:Math.sin(time*.8+i)*3));
   stroke(q.x,q.y,q.x+7+i%13,q.y,'#c1e2cb99',1.5);
   if(i%3===0){const b=project(i%2?r+6:l-7,i*14);ellipse(b.x,b.y,8,4,'#93aa66');stroke(b.x,b.y,b.x-3,b.y-12,'#758b4d',2);}
  }
  road([[1290,y],[l,y]],45,'#eadbaa');road([[r,y],[1770,y],[1770,938]],45,'#e6d9a6');
  for(let i=0;i<110;i++){
   const q=project(1570+i*97%549,165+i*173%906);
   ellipse(q.x,q.y,5,2,'#90ae6377');
   if(i%3===0){ellipse(q.x,q.y-5,3,2,'#ffefd0');ellipse(q.x,q.y-5,1,1,'#edb85f');}
  }
  for(let i=0;i<14;i++){
   if(!s.bridge&&i>=3&&i<12)continue;
   const x=l-7+i*11;
   path([[x,y-half],[x+10,y-half],[x+10,y+half],[x,y+half]],i%2?'#d6ac72':'#deb880','#93694a',1);
   for(const j of [-1,1]){const b=project(x+5,y+j*40);ellipse(b.x,b.y,1.4,1.4,'#916948');}
  }
  for(const side of [-1,1]){
   const yy=y+side*half;
   for(let i=0;i<=4;i++){
    if(!s.bridge&&i!==0&&i!==4)continue;
    const q=project(l+35*i,yy);
    if(i&&s.bridge)stroke(q.x-35,q.y-13,q.x,q.y-13,'#956543',4);
    stroke(q.x,q.y+4,q.x,q.y-20,'#835d41',6);ellipse(q.x,q.y-20,4,2,'#efc789');
   }
  }
  const q=project(l+70,y-half-60);
  label(s.bridge?'东岸苹果园 →':s.irrigated?'修复木桥 · 160 金':'修好灌溉塔后可修桥',q.x,q.y,'#fff7df','#525d3d',11);
  const a=project(1780,208);if(width>700&&height>500)label('东岸苹果园  ·  每个 6 金',a.x,a.y,'#fff7df','#596c42',12);
 }
 let shaken=null;
 function fruitTree(t,s){
  const q=project(t.x,t.y),near=G.distance(t,s.player)<=85;
  ctx.save();ctx.translate(q.x,q.y);
  ellipse(5,0,42,15,'#596f3a38');
  if(near&&t.fruit){ctx.strokeStyle='#fff6bc';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,37,16,0,0,Math.PI*2);ctx.stroke();}
  stroke(0,0,0,-50,'#805436',11);stroke(-3,-2,-3,-40,'#ae794c',4);
  for(const i of [-1,1])stroke(0,-16,23*i,-46,'#825738',5);
  if(s.player.y<t.y&&t.y-s.player.y<153&&Math.abs(q.x-project(s.player.x,s.player.y).x)<63)ctx.globalAlpha=.38;
  if(!reduce&&shaken?.tree===t&&time<shaken.until){const left=shaken.until-time;ctx.translate(Math.sin(left*40)*left*14,0);}
  for(const [x,y,r,c] of [[0,-53,39,'#497044'],[-25,-50,21,'#548049'],[24,-55,24,'#608a46'],[1,-77,28,'#69994c'],[-21,-70,22,'#83a952'],[13,-72,23,'#99b95a'],[3,-48,20,'#79a34a']])ellipse(x,y,r,r*.94,c);
  const fruit=[[-31,-58],[6,-82],[30,-55],[-10,-37],[-17,-78],[12,-52],[-9,-61],[23,-73]];
  for(let i=0;i<fruit.length;i++){
   const [x,y]=fruit[i];
   if(i>=t.fruit){
    if(!t.fruit&&t.readyAt-s.time<12)ellipse(x,y,3,3,'#e7e7a7');
    continue;
   }
   stroke(x,y,x+2,y-9,'#5e432e',1.6);ellipse(x+5,y-7,4,2,'#c2d276');
   ellipse(x,y+1,6,6,'#a5422f');ellipse(x-1,y-1,5,5,'#e85d40');ellipse(x-2,y-3,1.6,1.5,'#ffceb0');
  }
  ctx.restore();
  if(near&&!t.fruit&&s.player.y>=t.y-12)label('再等 '+Math.ceil(t.readyAt-s.time)+' 秒',q.x,q.y-120);
 }
 function drawCrop(c,s){const p=G.PLOTS[c.plot];if(!s.unlocked[c.plot])return;const q=project(c.x,c.y);
  if(Math.abs(q.x-camera.x)>width/(2*scale)+35||Math.abs(q.y-camera.y)>height*.56/scale+70)return;
  const growth=G.growing(s,c);
  const n=Number(c.id.split('-')[1]);
  if(growth<1){
   const corn=p.crop==='corn',h=(corn?44:35)*growth;
   for(let i=-1;i<=1;i++){
    const x=q.x+i*6,y=q.y-1;
    stroke(x,y,x+i,y-5,'#725c34',2.5);stroke(x+i,y-5,x+i,y-6,'#f1d492',2);
    if(growth<.18)continue;
    const tip=y-h*(i?.83:1);
    stroke(x,y,x+i*2,tip,'#536d39',2);
    for(const side of [-1,1]){
     ctx.fillStyle=side===1?'#94ba4e':'#639143';
     ctx.beginPath();ctx.moveTo(x,y-1);ctx.quadraticCurveTo(x+side*2,tip+1,x+side*(corn?10:7),tip+2);
     ctx.quadraticCurveTo(x+side*4,y-h*.24,x,y-1);ctx.fill();
    }
    if(growth>.64)ellipse(x+i*2,tip,corn?3:2,5,'#c5d678');
   }
   return;
  }
  const sprite=sprites[p.crop][n%5],h=p.id===3?61:p.id===4?44:p.crop==='corn'?60:50,w=p.id>=3?33:41;
  const dx=c.x-s.player.x,dy=c.y-s.player.y,proximity=Math.max(0,1-Math.hypot(dx,dy)/88);
  const sway=reduce?0:Math.sin(time*2.05-c.x*.027+c.y*.014)*2+Math.sign(dx)*proximity*14;
  ctx.save();ctx.translate(q.x,q.y);ctx.transform(1,0,-sway/h,1,0,0);
  if(dy>0&&dy<80&&Math.abs(dx+.24*dy)<28)ctx.globalAlpha=.32;
  ctx.drawImage(sprite,-w/2,-h,w,h);ctx.restore();
  if(G.starCrop(c)){
   const x=q.x+sway,y=q.y-h+3+(reduce?0:Math.sin(time*3)*2);
   ctx.save();ctx.translate(x,y);ctx.beginPath();
   for(let j=0;j<10;j++){
    const angle=j*Math.PI/5-Math.PI/2,rad=j%2?5:10;
    ctx.lineTo(Math.cos(angle)*rad,Math.sin(angle)*rad);
   }
   ctx.closePath();ctx.fillStyle='#ffda35';ctx.strokeStyle='#a45614';ctx.lineWidth=3;ctx.stroke();ctx.fill();
   ctx.strokeStyle='#fffbd4';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
  }
 }
 function asset(o,s){const p=project(o.x,o.y),img=assets[o.id];if(!img)return;ctx.save();if(o.id==='water'&&!s.irrigated)ctx.filter='saturate(.6)';ctx.drawImage(img,p.x-o.size/2,p.y-o.size*.83,o.size,o.size);ctx.restore();}
 const roofs=['#c75032','#32857d','#4867a4'];
 function cottage(i,occupied){
  const roof=roofs[i],edge='#6b422b';
  ellipse(2,0,53,12,'#66411d44');
  roundRect(-37,-54,74,55,4,'#ffe3a0',edge);
  roundRect(-37,-7,74,8,2,'#ac6436');
  roundRect(18,-81,11,27,1,'#944a32',edge);roundRect(16,-82,15,6,1,'#f2ac6c',edge);
  ctx.beginPath();ctx.moveTo(-46,-49);ctx.lineTo(-30,-72);ctx.lineTo(24,-72);ctx.lineTo(45,-49);ctx.closePath();
  ctx.fillStyle=roof;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=2;ctx.stroke();
  for(let j=-28;j<25;j+=9)stroke(j,-70,j*1.45,-51,'#fff2c346',2);
  roundRect(-46,-51,92,6,2,edge);
  roundRect(-10,-31,20,32,4,'#784634',edge);ellipse(5,-15,2,2,'#ffcf58');
  for(const x of [-24,24]){
   roundRect(x-9,-36,18,20,2,occupied?'#fff291':'#80a7ab',edge);
   stroke(x,-36,x,-16,edge,2);stroke(x-9,-26,x+9,-26,edge,2);
   roundRect(x-11,-17,22,5,1,roof);
   for(let j=-1;j<=1;j++){ellipse(x+j*6,-17,4,3,'#51864b');ellipse(x+j*6,-19,2,2,'#fff2ae');}
  }
  roundRect(-14,-2,28,5,2,'#d7b78b');
  if(occupied)label(G.TOWN.names[i]+'家',0,-88);
 }
 function neighbor(i){
  const sway=reduce?0:Math.sin(time*7+i)*2;
  ellipse(0,0,11,4,'#583f2f44');
  for(const dir of [-1,1])stroke(dir*4,-10,dir*4+sway*dir,0,'#54382c',4);
  roundRect(-8,-22,16,16,5,roofs[i],'#71462e');
  ellipse(0,-28,10,10,'#ffd39b');ellipse(0,-34,11,6,'#64402c');
  ellipse(-4,-27,1.4,2,'#462923');ellipse(4,-27,1.4,2,'#462923');
  stroke(-10,-35,10,-35,roofs[i],4);
 }
 function bunting(x,y,n){
  for(let j=0;j<n;j++){
   const h=k=>y+10*Math.sin(Math.PI*k/n),u=x+j*16;
   stroke(u,h(j),u+16,h(j+1),'#7d492e',1.5);
   ctx.fillStyle=['#da462c','#ffbf24','#168675'][j%3];ctx.beginPath();
   ctx.moveTo(u,h(j));ctx.lineTo(u+15,h(j+1));ctx.lineTo(u+7,h(j)+13);ctx.fill();
  }
 }
 function lantern(x,y){
  stroke(x,y-13,x,y+17,'#9d3825',2);
  ellipse(x,y,8,10,'#b92e21');ellipse(x,y,5,10,'#ff6a2b');
  for(const dy of [-9,9])roundRect(x-5,y+dy-1,10,3,1,'#ffd559');
 }
 function streetDecor(s){
  const [flags,lights,flowers]=s.fair.prizes,p=project(473,888);
  ctx.save();ctx.translate(p.x,p.y);
  if(flags){
   for(const x of [-160,160])stroke(x,0,x,-129,'#71432c',4);
   bunting(-160,-128,20);
  }
  for(const x of [-111,0,111]){
   if(lights){lantern(x-36,-37);lantern(x+36,-37);}
   if(flowers)for(const dir of [-1,1]){
    roundRect(x+dir*28-14,-3,28,9,2,'#9d512e');
    for(const j of [-7,0,7]){
     const a=x+dir*28+j,b=j?-8:-12;
     stroke(a,-3,a,b,'#406930',3);ellipse(a,b,5,5,'#ffcd25');ellipse(a,b,2.5,2.5,'#784019');
    }
   }
  }
  ctx.restore();
 }
 function celebration(s){
  const q=project(G.MARKET.x,G.MARKET.y);ctx.save();ctx.translate(q.x,q.y);
  for(const x of [-155,149]){
   stroke(x,0,x,-178,'#713b22',5);ellipse(x,-181,5,5,'#ffbf29');
   lantern(x,-136);lantern(x,-109);
  }
  bunting(-155,-175,19);
  roundRect(-62,-170,124,31,8,'#a53320','#ffdb69');text('丰 收 节  ·  '+Math.ceil(s.fair.end-s.time)+' 秒',0,-155,14,'#fff1bf');
  for(const dir of [-1,1]){
   const x=dir*109;
   roundRect(x-32,25,64,29,4,'#934926','#67391c');
   for(let j=0;j<8;j++)roundRect(x-32+j*8,19,8,12,2,j%2?'#fff2c0':dir<0?'#dd402a':'#278775');
   text(dir<0?'麦香面包':'烤玉米',x,42,11,'#fff4c2');
   for(let j=-2;j<=2;j++)ellipse(x+j*11,15,6,5,dir<0?'#d88138':'#ffd332');
  }
  if(!reduce)for(let i=0;i<52;i++){
   const x=(i*113%334)-167+7*Math.sin(time*2+i),y=(i*47+time*41)%245-192;
   ctx.fillStyle=['#ed4430','#ffdb46','#168675','#fff6bd'][i%4];ctx.fillRect(x,y,4,3);
  }
  ctx.restore();
 }
 function market(s){const p=project(G.MARKET.x,G.MARKET.y);ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#f4e6b580';ctx.strokeStyle='#f9f0cd';ctx.lineWidth=2;ctx.setLineDash([5,7]);ctx.beginPath();ctx.ellipse(0,0,66,43,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.setLineDash([]);
  if(G.distance(s.player,G.MARKET)>80){roundRect(-37,-11,74,26,5,'#fff4bfbd');text('自动出售',0,2,11,'#805333');}ctx.restore();
  // Market stall behind the delivery ring.
  const a=project(G.MARKET.x-65,G.MARKET.y-62);
  ctx.save();ctx.translate(a.x,a.y);
  const flags=Math.floor(s.jobsDone/3);
  if(flags){
   stroke(-56,-59,-56,-94,'#784724',3);stroke(56,-59,56,-94,'#784724',3);
   stroke(-56,-94,56,-94,'#784724',2);
   for(let i=0;i<Math.min(flags,8);i++){
    const x=-55+i*14;ctx.fillStyle=['#f45641','#ffca37','#3eaa91','#649ddd'][i%4];
    ctx.beginPath();ctx.moveTo(x,-94);ctx.lineTo(x+13,-94);ctx.lineTo(x+6,-78);ctx.fill();
   }
   if(flags>8)text('丰收 ×'+flags,0,-105,12,'#65412c');
  }
  ellipse(4,1,63,13,'#5b3d2836');
  for(const x of [-46,46])stroke(x,2,x,-61,'#75452a',5);
  roundRect(-53,-21,106,23,3,'#ad6334','#74472e');
  for(let j=0;j<3;j++)roundRect(-51,-19+7*j,102,5,1,'#da934a');
  for(let j=0;j<3;j++){
   roundRect(-51+j*35,-30,32,11,1,'#ae6639','#76452b');
   for(let i=0;i<7;i++)ellipse(-46+j*35+i%4*7+(i>3?3:0),-29-Math.floor(i/4)*6,4,4,['#cf4831','#ffbc27','#75a445'][j]);
  }
  for(let j=0;j<8;j++){
   const x=-60+j*15;
   ctx.fillStyle=j%2?'#fff3c6':'#278369';
   ctx.beginPath();ctx.moveTo(x+7,-69);ctx.lineTo(x+22,-69);ctx.lineTo(x+15,-49);ctx.lineTo(x,-49);ctx.fill();
   roundRect(x,-50,15,9,4,j%2?'#f1d59e':'#1c674e');
  }
  ctx.restore();label('锈谷集市 · 走进圆圈卖货',a.x-4,a.y-(flags>8?128:flags?112:85),'#f8f0d6e8','#9d9563',9);
 }
 function vehicle(s,moving,face){
  const id=s.machine,big=id===4,load=s.bag.length/G.stats(s).capacity;
  const spin=reduce||!moving?0:time*9;
  ctx.save();ctx.scale(face,1);
  function wheel(x,y,r){
   ellipse(x,y,r+1,r+1,'#202b2b');ellipse(x,y,r-2,r-2,'#47504b');
   for(let i=0;i<10;i++){
    const a=spin+i*Math.PI/5,c=Math.cos(a),v=Math.sin(a);
    stroke(x+c*(r-3),y+v*(r-3),x+c*r,y+v*r,'#182e30',2.6);
   }
   ellipse(x,y,r*.58,r*.58,'#e39333');ellipse(x,y,r*.36,r*.36,'#ffe194');
   stroke(x,y,x+Math.cos(spin)*r*.3,y+Math.sin(spin)*r*.3,'#91542b',2);
  }
  function reel(x,y,w){
   roundRect(x-w/2,y-8,w,15,3,'#323f3c','#253a39');
   for(let i=0;i<w-3;i+=6){
    const a=x-w/2+i+2;
    stroke(a,y+3,a+2,y+10+Math.sin(spin*2+i)*2,'#ffd75c',3);
   }
   for(let i=0;i<3;i++){
    const t=y+Math.sin(spin*2+i*2.094)*5;
    stroke(x-w/2,t,x+w/2,t,'#d34e27',2.5);
   }
   for(const dx of [-w/2,0,w/2])stroke(x+dx,y-8,x+dx,y+6,'#f8ac32',3);
  }
  if(id===2){
   stroke(10,-14,28,-2,'#334d50',3);stroke(12,-16,30,-5,'#b5d5c8',2);
   ellipse(34,4,24,6,'#49341855');
   roundRect(15,-9,39,13,5,'#15756a','#174543');roundRect(22,-16,20,10,3,'#34b69c','#185a4e');
   for(let i=0;i<3;i++)stroke(26+i*4,-14,26+i*4,-10,'#106657',2);
   for(const x of [27,46]){
    ellipse(x,3,11,5,'#237361');ellipse(x,2,10,4,'#d9e9ca');
    const a=reduce?0:time*21;
    stroke(x-9*Math.cos(a),2-3*Math.sin(a),x+9*Math.cos(a),2+3*Math.sin(a),'#557785',2);
    ellipse(x,2,2,2,'#e39d26');
   }
   wheel(17,1,5);
  }else{
   const paint=big?'#eea61e':'#d44528',dark=big?'#a95413':'#8f2a1e';
   ellipse(0,6,71,11,'#533b273d');
   if(!big){
    stroke(-57,-4,-18,-4,'#554132',4);roundRect(-74,-23,43,21,3,'#7a4b2b','#493726');
    for(let i=0;i<3;i++)roundRect(-72,-21+i*6,39,4,1,'#d79045');
    for(let i=0;i<Math.ceil(12*load);i++)ellipse(-67+(i%4)*9,-24-Math.floor(i/4)*6,6,4,'#ffcb4c');
    wheel(-54,2,9);
   }else{
    roundRect(-54,-46,46,40,5,dark,'#753e23');
    roundRect(-54,-44,43,29,4,paint);roundRect(-50,-39,28,13,2,'#694521');
    roundRect(-49,-38,26*load,11,1,'#ffe271');
    stroke(-39,-46,-65,-59,'#7d471b',8);stroke(-39,-48,-65,-61,'#ffbf37',5);
    stroke(-65,-61,-72,-58,'#394343',6);
    stroke(-16,-18,-16,-54,'#275356',4);stroke(17,-16,17,-54,'#275356',3);
    roundRect(-22,-59,46,6,2,'#ffbd2e','#833d1b');ellipse(15,-62,4,3,'#ff681d');
   }
   roundRect(-27,-15,65,17,3,'#233c3c');
   roundRect(7,-26,35,19,4,dark,'#703c26');roundRect(7,-28,35,15,4,paint);
   stroke(12,-25,36,-25,'#ffd792',2);roundRect(37,-23,6,7,2,'#fff4be');
   for(let i=0;i<4;i++)stroke(17+i*4,-21,17+i*4,-16,'#623e29',2);
   stroke(31,-28,31,-40,'#3c4445',4);stroke(30,-40,34,-40,'#232e31',3);
   if(moving&&!reduce)for(let i=0;i<3;i++){const t=(time*1.7+i/3)%1;ellipse(31-t*12,-44-t*17,2+t*3,2+t*3,'#fffbe58a');}
   roundRect(-32,-22,30,7,3,paint,dark);
   wheel(-17,-4,big?15:14);wheel(25,0,big?12:9);
   if(big)reel(42,3,62);else reel(45,3,26);
  }
  ctx.restore();
 }
 function person(p,s,helper=false){const q=project(p.x,p.y),moving=helper?p.mode!=='follow':target?.moving,walk=reduce?0:moving?Math.sin(time*15)*2.1:Math.sin(time*2)*.45,face=p.face||1;
  ctx.save();ctx.translate(q.x,q.y);ellipse(2,4,22,7,'#4f352b45');ctx.scale(helper?1:1.23,helper?1:1.23);
  if(helper){ctx.fillStyle='#a89961';ctx.fillRect(-17,1,32,14);ctx.fillStyle='#d4bd7f';ctx.fillRect(-17,0,32,9);for(const x of [-10,10])ellipse(x,15,4,4,'#6f7d59');for(let i=0;i<Math.min(8,Math.ceil(p.cargo.length/3));i++){roundRect(-15+i%3*9,-2-Math.floor(i/3)*7,10,6,2,'#dec276','#b69d53');}ctx.translate(22*face,-4);}
  const bagCount=helper?0:s.bag.length,cap=G.stats(s).capacity,level=s.levels.bag;
  if(!helper&&s.machine<3){
   const cart=level===3,w=[16,23,27,42][level],x=cart?-38*face:-17*face-level*2*face;
   const y=cart?-15:-26-level*5;
   if(cart){
    stroke(x,-4,0,-10,'#90603b',3);
    for(const off of [-13,13]){
     ellipse(x+off,3,7,7,'#4c5042');ellipse(x+off,3,4,4,'#c79556');
     const angle=reduce||!moving?0:time*10;
     stroke(x+off,3,x+off+4*Math.cos(angle),3+4*Math.sin(angle),'#fff1bd',2);
    }
   }
   roundRect(x-w/2,y,w,(cart?1:-8)-y,3,level>1?'#9a5b38':'#b8864e','#785937');
   for(let j=y+4;j<(cart?1:-8);j+=6)stroke(x-w/2+2,j,x+w/2-2,j,'#e6b76d',2);
   if(level===2)for(const k of [-10,10])stroke(x+k,-9,x+k,y-9,'#6d7051',3);
   const cols=cart?3:1,rows=Math.ceil(bagCount/cap*(cart?18:6+level*2));
   for(let i=0;i<rows;i++){
    const xx=x-w/2+i%cols*w/cols,yy=y-5-Math.floor(i/cols)*5;
    const apple=s.bag[Math.floor(i*bagCount/rows)].crop==='apple';
    roundRect(xx,yy,w/cols,6,2,apple?'#dc6446':i%2?'#e0bd64':'#f1d989',apple?'#ac5036':'#bd9e53');
    stroke(xx+w/cols*.25,yy+1,xx+w/cols*.25,yy+5,'#966d44',1);
   }
  }
  const swing=reduce||helper||s.machine>=2?0:Math.sin(Math.PI*s.cutTimer/G.stats(s).interval);
  const riding=!helper&&s.machine>=3;
  if(riding){ctx.save();ctx.translate(0,-13);ctx.scale(.74,.74);}
  ctx.save();ctx.translate(0,walk);ctx.scale(face,1);
  const coat=helper?'#347572':'#215270',shade=helper?'#214c48':'#193851',cloth=helper?'#9fcab0':'#fff2cb';
  for(const k of [-1,1]){
   stroke(5*k,-9,k*(5+walk),0,shade,6);
   roundRect(k*(5+walk)-3,-2,9,6,2,'#563933','#412c24');
  }
  ctx.rotate(swing*.14);
  roundRect(-10,-24,20,20,6,cloth,shade);
  roundRect(-9,-15,18,12,4,coat,shade);
  for(const k of [-1,1]){
   stroke(k*6,-21,k*5,-12,coat,3);ellipse(k*5,-13,1.3,1.3,'#ffce5d');
  }
  roundRect(-4,-12,8,5,1,'#ffffff32');
  stroke(-8,-19,-12-walk,-11,'#f8e6be',6);ellipse(-12-walk,-10,3.6,4,'#cf824f');
  stroke(9,-18,12+swing*2,-14+swing*3,cloth,6);ellipse(12+swing*2,-13+swing*3,3.8,4,'#f0ac72');
  // The scarf follows the backswing; the two crew members have different silhouettes.
  stroke(-5,-22,-16,-20-walk,'#ae3726',5);stroke(-13,-20-walk,-18,-22-walk,'#e5542d',3);
  roundRect(-10,-25,19,6,3,helper?'#e9b447':'#ec572d');
  ellipse(-1,-34,14,13,'#573729');
  ellipse(2,-33,12,10.8,'#e68e57');ellipse(3,-34,11.6,10,'#ffd097');
  ellipse(-10,-32,3.5,4.3,'#f7ad72');ellipse(-7,-37,3.8,6,'#72412d');
  for(const x of [-1,9]){
   ellipse(x,-34,1.6,reduce||time%4.2>.12?2.3:.45,'#2a302e');
   ellipse(x,-30,2.4,1.35,'#e67e5d99');
  }
  stroke(3,-29,5,-28.5,'#9f522e',1.2);
  if(helper){
   roundRect(-14,-49,26,12,6,'#367769',shade);roundRect(-4,-42,22,4,2,'#254d48');
   ellipse(2,-46,3,3,'#f8cf75');
  }else{
   ellipse(0,-42,20,6,'#95542d');ellipse(0,-43.5,20,5.8,'#ffcf62');
   roundRect(-12,-55,24,13,6,'#d99134','#995a2f');roundRect(-11,-55,21,8,4,'#ffcd62');
   roundRect(-12,-48,24,5,2,'#c84128');stroke(-7,-53,1,-53,'#ffed99',1.5);
   stroke(-9,-46,-15,-55,'#608044',1.6);ellipse(-15,-54,4,2.5,'#7f9f48');
  }
  ctx.restore();
  if(riding)ctx.restore();
  if(!helper&&s.machine>=2)vehicle(s,moving,face);
  if(!helper&&!riding){
   const lv=s.levels.blade,boot=s.levels.speed;
   for(const k of [-1,1]){
    const x=k*(6+walk*.65);
    stroke(x,walk+1,x+face*(2+boot),walk+2,['#665536','#a65633','#476b65','#9a492c'][boot],4+boot);
    if(boot)stroke(x-2,walk-1,x+2,walk-1,'#ffe3a0',1.6);
   }
   if(boot&&moving&&!reduce)for(let i=0;i<boot;i++){
    const dx=(time*66+i*7)%20;stroke((-11-dx)*face,2-i*4,(-18-dx)*face,2-i*4,'#fff2c88c',1.7);
   }
   for(const side of s.machine===1?[face,-face]:s.machine===0?[face]:[]){
   ctx.save();ctx.translate(10*side,-13+walk);ctx.scale(side,1);
   const swing=reduce?0:Math.sin(Math.PI*s.cutTimer/G.stats(s).interval);
   ctx.rotate(-.22+swing*(.9+lv*.16));
   const len=[15,19,28,34][lv],r=[11,16,18,22][lv];
   stroke(-4,2,len,-6,'#664529',3.8);stroke(1,0,len,-7,'#cb9150',2);
   ctx.translate(len,-6);
   ctx.beginPath();ctx.moveTo(-2,0);ctx.quadraticCurveTo(r*1.6,-r*.38,r*.66,-r*1.72);
   ctx.quadraticCurveTo(r*.9,-r*.58,-1,-5-lv);ctx.closePath();
   ctx.fillStyle=['#dbe2da','#f5f6dd','#9ac9be','#ffe49a'][lv];ctx.fill();ctx.strokeStyle='#567065';ctx.lineWidth=1.2;ctx.stroke();
   ellipse(0,-2,3,3,lv===3?'#d45b36':'#986c3d');ctx.restore();}
  }
  ctx.restore();
 }
 function frontier(s){
  const edge=G.westLimit(s);
  if(camera.x-width/scale*.5>edge+370)return;
  if(!s.unlocked[4]){
   ctx.save();ctx.transform(1,0,1/3,1,edge,0);
   const fog=ctx.createLinearGradient(-360,0,0,0);
   fog.addColorStop(0,'#657e8f');fog.addColorStop(.8,'#acbfc2');fog.addColorStop(1,'#dfede4');
   ctx.fillStyle=fog;ctx.fillRect(-2600,-900,2570,3000);
   for(let j=0;j<3;j++)for(let i=-4;i<28;i++){
    const x=-52-j*80+Math.sin(i*4+j+(reduce?0:time*.35))*15,y=i*42;
    ellipse(x,y,47,52,['#e3ece1e8','#bfd2d6b0','#94b4bea6'][j]);
   }
   ctx.restore();
   const q=project(edge-85,602);
   label(s.unlocked[3]?'南瓜田 · 点此开拓':'向日葵田 · 点此开拓',q.x,q.y,'#fff8df');
  }
  for(const id of [3,4]){
   const b=G.treasure(s,id);if(!b)continue;
   const q=project(b.x,b.y);ctx.save();ctx.translate(q.x,q.y);
   ellipse(0,1,26,7,'#74471d52');
   ctx.translate(0,reduce?0:2*Math.sin(time*3));
   roundRect(-20,-29,40,29,6,'#883815','#603119');
   roundRect(-18,-27,36,12,5,'#d96423');
   for(const x of [-16,11])roundRect(x,-28,5,27,2,'#ffbe34');
   roundRect(-21,-17,42,4,1,'#ffdc56');roundRect(-5,-18,10,11,2,'#ffec88','#8e551d');
   ellipse(0,-13,2,3,'#6b331c');
   text('✦',0,-44,22,'#fffbc0');ctx.restore();
  }
 }
 function worldLabels(s){
  for(const p of G.PLOTS){if(p.id>=3&&!s.unlocked[p.id])continue;const q=project(p.x+(p.cols-1)*12.5,p.y-90);if(!s.unlocked[p.id]){const center=project(p.x+(p.cols-1)*12.5,p.y+(p.rows-1)*12.5);roundRect(center.x-65,center.y-28,130,56,6,'#f2ebceeb','#fff5');text('＋ '+p.name,center.x,center.y-9,11,'#8c9565');text('开垦 ◉ '+p.cost,center.x,center.y+12,10,'#b29e62');}else label(p.name+(p.id===1?' · 每份 3 金':' · 每份 '+p.price+' 金'),q.x,q.y,'#f6efd7dc','#9b9a68',9);}
  const t=project(G.TOWER.x,G.TOWER.y);label(s.irrigated?'灌溉塔 · 绿洲已恢复':'灌溉塔 · 等待修复',t.x,t.y-145,'#f1efd5ec','#8e9e6b',9);
 }
 function updateFx(dt){particles=particles.filter(p=>p.life>0);swings=swings.filter(p=>p.life>0);floats=floats.filter(p=>p.life>0);for(const p of particles){p.life-=dt;if(p.kind==='fly'){const a=1-p.life/p.max,from=project(p.x,p.y),to=project(target?.x||p.x,target?.y||p.y);p.sx=from.x+(to.x-from.x)*a;p.sy=from.y+(to.y-31-from.y)*a-Math.sin(a*Math.PI)*45;}else{p.sx+=p.vx*dt;p.sy+=p.vy*dt;p.vy+=95*dt;}}for(const p of swings)p.life-=dt;for(const p of floats)p.life-=dt;}
 function effects(){
  for(const p of swings){
   const q=project(p.x,p.y),a=1-p.life/p.max;
   ctx.save();ctx.translate(q.x,q.y-10);ctx.scale(p.face,.65);
   ctx.rotate(-2.3+(1-(1-a)**2)*3.1);ctx.globalAlpha=Math.max(0,1-a*a);
   ctx.beginPath();ctx.arc(0,0,p.r,-1.7,1.02);ctx.arc(0,0,p.r-(p.punch?12:7),1.02,-1.7,true);ctx.closePath();
   ctx.fillStyle=p.punch?'#ffcc36d9':'#ffef9f9c';ctx.fill();
   ctx.beginPath();ctx.arc(0,0,p.r,-1.2,1.02);ctx.lineWidth=p.punch?4:2.5;ctx.strokeStyle='#fffce6';ctx.stroke();ctx.restore();
  }
  for(const p of particles){
   ctx.save();ctx.globalAlpha=Math.min(1,Math.max(0,p.life*5));ctx.translate(p.sx,p.sy);
   if(p.kind==='stalk'){
    ctx.rotate(p.dir*(1-p.life/.23)*1.65);
    for(let i=-1;i<=1;i++){stroke(i*3,0,i*5,-18,'#c27417',1.6);ellipse(i*5,-21,2.7,6,p.color);}
   }else if(p.kind==='coin'){
    ellipse(0,0,5,5,'#b36a15');ellipse(0,-1,4,4,'#ffcc40');stroke(0,-3,0,1,'#fff4ad',1.6);
   }else{
    ctx.rotate(p.life*6);ellipse(0,0,p.r*.6,p.r*.33,p.color);if(p.kind==='fly')stroke(-3,0,2,0,'#fffbd0',1.4);
   }
   ctx.restore();
  }
  for(const p of floats){const q=project(p.x,p.y);ctx.globalAlpha=Math.min(1,p.life*2);ctx.font=`bold ${p.big?19:13}px "Consolas","Microsoft YaHei",monospace`;ctx.textAlign='center';ctx.shadowColor='#58371a88';ctx.shadowBlur=2;ctx.textBaseline='middle';ctx.fillStyle=p.color||'#fff5c9';const y=q.y-(p.harvest?88:110)-(reduce?0:(1-p.life/p.max)*24);
   ctx.lineJoin='round';ctx.strokeStyle='#563d24de';ctx.lineWidth=3.5;ctx.strokeText(p.text,q.x,y);ctx.fillText(p.text,q.x,y);ctx.shadowBlur=0;}ctx.globalAlpha=1;
 }
 function emit(e,s){const p=s.player,q=project(p.x,p.y);if(e.type==='shake'){
  const tree=s.trees[e.id];shaken={tree,until:time+.48};
  floats.push({x:p.x,y:p.y,text:'苹果 +'+e.count,life:1,max:1,color:'#fff0ce'});
  if(!reduce)for(let i=0;i<e.count;i++)particles.push({kind:'fly',x:tree.x+Math.sin(i*3)*30,y:tree.y-75+i*4,life:.4+i*.025,max:.4+i*.025,r:12,color:'#e2593b'});
 }else if(e.type==='cut'){
  const punch=e.bonus>0||e.crops.some(c=>c.star);
  if(!reduce&&s.machine<2)for(const face of s.machine?[p.face,-p.face]:[p.face])swings.push({x:p.x,y:p.y,face,r:G.stats(s).range,life:.25,max:.25,punch});
  for(const c of e.crops.slice(0,14)){
   if(reduce)continue;
   const a=project(c.x,c.y);
   particles.push({kind:'fly',x:c.x,y:c.y-25,life:.34,max:.34,r:c.star?15:10,sx:a.x,sy:a.y-25,color:c.star?'#fff691':c.plot===1?'#a2d552':'#ffc128'});
   const dir=c.x<p.x?-1:1;
   particles.push({kind:'stalk',sx:a.x,sy:a.y,dir,vx:dir*30,vy:-15,life:.23,r:22,color:'#f4b129'});
   for(let i=0;i<(punch?4:2);i++)particles.push({kind:'chaff',sx:a.x,sy:a.y-20,vx:dir*(24+Math.random()*64),vy:-35-Math.random()*65,life:.39+Math.random()*.2,r:3+Math.random()*4,color:i%2?'#fff3a2':'#f69821'});
  }
  const star=e.crops.some(c=>c.star);
  floats=floats.filter(f=>!f.harvest);
  floats.push({x:p.x,y:p.y,harvest:true,big:punch,text:star?'金穗 ×10':e.bonus?'连割加价 +'+e.bonus:'+'+e.count,life:.68,max:.68,color:punch?'#fff19a':'#fffcec'});
 }else if(e.type==='sell'){const a=e.who==='helper'?s.helper:s.player;
  const prior=floats.find(f=>f.seller===e.who&&f.life>.72);
  if(prior){prior.sum+=e.amount;prior.text='+'+prior.sum+' 金';prior.life=1;}
  else floats.push({x:a.x,y:a.y,seller:e.who,sum:e.amount,text:'+'+e.amount+' 金',life:1,max:1,color:'#fff0a1'});if(!reduce){const q=project(a.x,a.y);for(let i=0;i<2;i++)particles.push({kind:'coin',sx:q.x,sy:q.y-20,vx:(Math.random()-.5)*50,vy:-80-Math.random()*40,life:.7,r:5,color:'#efce76'});}}
 else if(e.type==='chest'){floats.push({x:p.x,y:p.y-44,text:'宝箱 +'+e.amount,life:1.6,max:1.6,big:true,color:'#fff4a2'});}
 else if(e.type==='order'){floats.push({x:p.x,y:p.y-44,text:'订单完成 +'+e.amount,life:1.8,max:1.8,big:true,color:'#f8efbd'});}
 else if(e.type==='handoff'){floats.push({x:p.x,y:p.y-36,text:'阿禾接走 '+e.count+' 份',life:1.3,max:1.3,color:'#eef4cf'});}
 }
 function cover(s){
  time=.33;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const portrait=height>width,unit=portrait?Math.min(width/520,height/960):Math.min(width/1090,height/650);
  const horizon=height*(portrait?.78:.58),cx=width*(portrait?.55:.73);
  const sky=ctx.createLinearGradient(0,0,0,horizon);
  sky.addColorStop(0,'#84c8ca');sky.addColorStop(.69,'#f9e4a9');sky.addColorStop(1,'#ffda82');
  ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
  ctx.save();ctx.translate(cx,horizon);ctx.scale(unit,unit);
  const light=ctx.createRadialGradient(45,-157,40,45,-157,214);
  light.addColorStop(0,'#fff9bd');light.addColorStop(1,'#fff6ac00');
  ctx.fillStyle=light;ctx.fillRect(-175,-390,430,470);
  ellipse(45,-157,82,82,'#fff9cd');
  const cloud=(x,y,w)=>{
   ellipse(x,y,w,7,'#fff9dcbd');ellipse(x-w*.22,y-6,w*.37,11,'#fff9dcbd');ellipse(x+w*.19,y-3,w*.22,7,'#fff9dcbd');
  };
  cloud(230,-204,113);cloud(-151,-140,104);cloud(110,-116,45);
  for(const [x,y] of [[-105,-225],[-72,-238],[-47,-216]]){
   stroke(x-6,y-3,x,y,'#546f60',2);stroke(x,y,x+8,y-5,'#546f60',2);
  }
  const extent=width/unit+400;
  for(let i=0;i<3;i++){
   ctx.beginPath();ctx.moveTo(-extent,400);
   for(let x=-extent;x<extent;x+=5)ctx.lineTo(x,-82+i*48+Math.sin(x/93+i*2)*35+Math.sin(x/47)*10);
   ctx.lineTo(extent,400);ctx.fillStyle=['#83a284','#7e994c','#adc152'][i];ctx.fill();
  }
  for(let i=0;i<17;i++){
   const x=-186+i*27,y=-26+20*Math.sin(i*.46);
   ellipse(x,y,15,26+i%3*7,i%2?'#476f40':'#598347');
  }
  ctx.save();ctx.translate(157,-25);ctx.scale(.86,.86);
  roundRect(-26,-87,52,96,6,'#e9a965','#926439');
  roundRect(-26,-87,36,96,5,'#ffe4a0');
  roundRect(-10,-21,17,30,7,'#745836');roundRect(-16,-54,9,12,3,'#6d784d');
  ctx.beginPath();ctx.moveTo(-35,-85);ctx.lineTo(0,-125);ctx.lineTo(35,-85);ctx.fillStyle='#bf4d33';ctx.fill();
  ctx.translate(1,-87);ctx.rotate(.53);
  for(let j=0;j<4;j++){
   ctx.rotate(Math.PI/2);stroke(0,0,0,-82,'#72462c',4);
   roundRect(0,-82,15,53,2,'#fff0c9','#885731');
   for(let i=0;i<5;i++)stroke(0,-77+i*10,15,-77+i*10,'#c68f54',1);
  }
  ellipse(0,0,8,8,'#884d33');ctx.restore();
  for(let i=-17;i<17;i++){
   const x=i*43,y=4+Math.sin(i*.4)*8;
   stroke(x,y,x+43,y+3,'#a46335',6);stroke(x,y-14,x+43,y-11,'#ffda86',4);
   stroke(x,y+12,x,y-23,'#985530',7);
  }
  ctx.fillStyle='#da9325';ctx.fillRect(-extent,31,2*extent,height/unit);
  const wheat=rng(113);
  for(let row=0;row<8;row++)for(let x=-620;x<620;x+=38){
   const h=83+wheat()*35;
   ctx.drawImage(sprites.wheat[(row+Math.abs(x))%5],x+row%2*15,84+row*44-h,86,h);
  }
  ctx.save();ctx.translate(-22,136);ctx.scale(3.25,3.25);person({x:0,y:0,face:1},s);ctx.restore();
  for(let x=-460;x<500;x+=47)ctx.drawImage(sprites.wheat[Math.abs(x)%5],x,104+Math.sin(x*.02)*24,119,165);
  ctx.restore();
 }
 function draw(s,dt,moving=false){time+=dt;target={...s.player,moving};const q=project(s.player.x,s.player.y),want={x:q.x+(width<700?0:45),y:q.y-(width<700?30:10)};const a=reduce?1:1-Math.exp(-dt*5.5);camera.x+=(want.x-camera.x)*a;camera.y+=(want.y-camera.y)*a;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#ddcb99';ctx.fillRect(0,0,width,height);ctx.translate(width*.5,height*.54);ctx.scale(scale,scale);ctx.translate(-camera.x,-camera.y);ground(s);frontier(s);market(s);
  const all=[];
  for(let i=0;i<s.town.house;i++){
   const x=362+i*111;
   all.push({kind:'house',x,y:888,i});
   if(i<s.town.invite)all.push({kind:'neighbor',x:x+(reduce?0:Math.sin(time*.75+i)*35),y:942+12*(i%2),i});
  }
  if(camera.x+width/scale*.5>1560)for(const tree of s.trees)all.push({y:tree.y,kind:'tree',v:tree});for(const c of s.crops)if(s.unlocked[c.plot])all.push({y:c.y,kind:'crop',v:c});for(const o of scenery)all.push({y:o.y,kind:'asset',v:o});all.push({y:s.player.y+1,kind:'person',v:s.player});if(s.helper)all.push({y:s.helper.y+3,kind:'helper',v:s.helper});all.sort((a,b)=>a.y-b.y);
  for(const o of all){
   if(o.kind==='house'||o.kind==='neighbor'){
    const q=project(o.x,o.y);ctx.save();ctx.translate(q.x,q.y);
    if(o.kind==='house'){
     if(Math.abs(s.player.x-o.x)<65&&s.player.y<o.y&&s.player.y>o.y-115)ctx.globalAlpha=.45;
     cottage(o.i,o.i<s.town.invite);
    }else neighbor(o.i);
    ctx.restore();
   }else if(o.kind==='tree')fruitTree(o.v,s);else if(o.kind==='crop')drawCrop(o.v,s);else if(o.kind==='asset')asset(o.v,s);else person(o.v,s,o.kind==='helper');}
  if(s.fair.prizes.some(Boolean))streetDecor(s);
  if(s.fair.end)celebration(s);
  worldLabels(s);if(click){const q=project(click.x,click.y);ctx.strokeStyle='#f8f5c9';ctx.lineWidth=1.3;ctx.setLineDash([3,5]);ctx.beginPath();ctx.ellipse(q.x,q.y,9,5,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
  updateFx(dt);effects();ctx.setTransform(dpr,0,0,dpr,0,0);
  const gradient=ctx.createRadialGradient(width*.5,height*.5,width*.15,width*.5,height*.5,width*.75);gradient.addColorStop(0,'#fff8db00');gradient.addColorStop(1,'#51361712');ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
 }
 function snap(s){particles=[];floats=[];swings=[];shaken=null;const p=project(s.player.x,s.player.y);camera={x:p.x+45,y:p.y-10};}
 function preview(el,s,id){
  const worldCtx=ctx;
  try{
   ctx=el.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,el.width,el.height);
   ctx.translate(el.width/2,el.height*.78);const k=id>=3?1.14:1.46;ctx.scale(k,k);
   person({x:0,y:0,face:1},{...s,machine:id,bag:[],cutTimer:0});
  }finally{ctx=worldCtx;}
 }
 function streetPreview(el,s){
  const world=ctx;
  try{
   ctx=el.getContext('2d');ctx.scale(2,2);ctx.translate(48,99);
   for(let i=0;i<3;i++){
    ctx.save();ctx.globalAlpha=s.town.house>i?1:.24;cottage(i,i<s.town.invite);ctx.restore();ctx.translate(101,0);
   }
  }finally{ctx=world;}
 }
 return{streetPreview,preview,loading,resize,cover,draw,emit,screen,world,snap,project,unproject,setDestination:p=>click=p,setReduced:v=>reduce=v,get ready(){return ready;}};
}
root.HarvestRender={create,project,unproject};
})(globalThis);
