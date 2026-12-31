/* Rustvale — original procedural scene artwork. No network or AI image service. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Rustvale=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const WIDTH=1600,HEIGHT=900,SEED=72519;
const MODES=[
 {id:'day',name:'暖阳废土',en:'Golden hour',file:'01-暖阳废土'},
 {id:'line',name:'结构线稿',en:'Structure study',file:'02-结构线稿'},
 {id:'cartoon',name:'柔光卡通',en:'Soft clay',file:'03-柔光卡通'},
 {id:'paint',name:'手绘色稿',en:'Gouache study',file:'04-手绘色稿'},
 {id:'cyber',name:'霓虹废土',en:'Neon frontier',file:'05-霓虹废土'},
 {id:'night',name:'星河夜色',en:'After dark',file:'06-星河夜色'},
 {id:'snow',name:'峡谷初雪',en:'First snowfall',file:'07-峡谷初雪'},
 {id:'assets',name:'元素拆分',en:'Object collection',file:'08-元素拆分'}
];
const COLORS={
 day:{sky:'#ead9bb',horizon:'#f7e6c4',sand:'#d6a36c',sandLight:'#eac38d',road:'#efcd96',rock:'#b97752',rockTop:'#dba37a',rockDark:'#93573f',wall:'#a7724c',wallLight:'#c29667',wallDark:'#725642',roof:'#477c7a',roofLight:'#73a09a',roofDark:'#315b5c',metal:'#687d74',metalLight:'#9aa697',metalDark:'#3c5550',rust:'#a75d3e',rustLight:'#ce8753',rustDark:'#783f32',wood:'#90704a',woodLight:'#baa173',woodDark:'#624e39',trim:'#dfbf85',ink:'#443e35',window:'#324c4c',glass:'#7ba49a',leaf:'#70834c',flower:'#f2d0c0',glow:'#ffcc72',shadow:'#4a4237',fog:'#f1dfbf'},
 cartoon:{sky:'#e3e5d7',horizon:'#fff0c8',sand:'#dabd82',sandLight:'#f1dbaa',road:'#f6e3b6',rock:'#b98264',rockTop:'#e4ae83',rockDark:'#9b6d62',wall:'#bf986c',wallLight:'#e1bd86',wallDark:'#997857',roof:'#5a9b95',roofLight:'#8ec5b0',roofDark:'#3c7779',metal:'#87a19a',metalLight:'#c0ccad',metalDark:'#557d76',rust:'#c4784e',rustLight:'#eda268',rustDark:'#975b45',wood:'#ab9166',woodLight:'#e2c991',woodDark:'#7e6a4f',trim:'#fff0bb',ink:'#58605a',window:'#547777',glass:'#9ad6c2',leaf:'#8fae62',flower:'#fff0d6',glow:'#ffdf91',shadow:'#6a766a',fog:'#e3e7d6'},
 paint:{sky:'#e4d9c5',horizon:'#f5e5c5',sand:'#c8a77a',sandLight:'#e3cba5',road:'#e9d3aa',rock:'#b78870',rockTop:'#d8ad88',rockDark:'#926e60',wall:'#aa8661',wallLight:'#cfaf82',wallDark:'#816c55',roof:'#6d8d84',roofLight:'#9eb5a2',roofDark:'#496c66',metal:'#82918a',metalLight:'#bac0a9',metalDark:'#5b7069',rust:'#ab7254',rustLight:'#d4996f',rustDark:'#805844',wood:'#9c8562',woodLight:'#c9b28a',woodDark:'#76644f',trim:'#e6d7af',ink:'#665c4a',window:'#4c6561',glass:'#90a49a',leaf:'#8a9163',flower:'#efd8cb',glow:'#eccc8d',shadow:'#746953',fog:'#e8deca'},
 cyber:{sky:'#242c47',horizon:'#a27282',sand:'#655569',sandLight:'#8b7180',road:'#9c8391',rock:'#615170',rockTop:'#927485',rockDark:'#43384f',wall:'#626275',wallLight:'#8a8394',wallDark:'#44465c',roof:'#2e777e',roofLight:'#4da1a2',roofDark:'#24505b',metal:'#65747e',metalLight:'#93adb0',metalDark:'#384451',rust:'#a16777',rustLight:'#c58a92',rustDark:'#714d67',wood:'#776878',woodLight:'#b3939f',woodDark:'#504454',trim:'#58e4d1',ink:'#282b40',window:'#2d344d',glass:'#74dfdc',leaf:'#6da69c',flower:'#ef97c0',glow:'#70fff1',shadow:'#182137',fog:'#7a718b'},
 night:{sky:'#101f35',horizon:'#536171',sand:'#3b505e',sandLight:'#526b72',road:'#647b7c',rock:'#364754',rockTop:'#5d6872',rockDark:'#263b4d',wall:'#53616a',wallLight:'#728179',wallDark:'#394a53',roof:'#355c65',roofLight:'#58818a',roofDark:'#26434e',metal:'#526d78',metalLight:'#91a3a0',metalDark:'#2f4857',rust:'#745c52',rustLight:'#a78164',rustDark:'#4f4344',wood:'#657075',woodLight:'#939783',woodDark:'#424d53',trim:'#c4ac7d',ink:'#233440',window:'#f5bd68',glass:'#ffe8a0',leaf:'#526f65',flower:'#bcc9be',glow:'#ffd58b',shadow:'#0b1c30',fog:'#758793'},
 snow:{sky:'#bdced1',horizon:'#edf1df',sand:'#c6d4d0',sandLight:'#edf0dc',road:'#a6bdbd',rock:'#929f9c',rockTop:'#e7eddf',rockDark:'#768888',wall:'#aa9a82',wallLight:'#d2c6a7',wallDark:'#7c8075',roof:'#73918e',roofLight:'#f2f4e6',roofDark:'#4f7479',metal:'#819894',metalLight:'#c5d7cb',metalDark:'#536e72',rust:'#a3765c',rustLight:'#cf9d73',rustDark:'#7c5a4e',wood:'#8b9080',woodLight:'#bac0a4',woodDark:'#64786e',trim:'#f1e6ba',ink:'#4d6061',window:'#cba56d',glass:'#f7dca0',leaf:'#66827a',flower:'#e8e9df',glow:'#ffdaa0',shadow:'#496b80',fog:'#e0e9df'}
};
const assets=[
 {id:'factory',name:'齿轮工厂',type:'factory',w:175,d:110,h:105,scale:1},
 {id:'chimney',name:'工业烟囱',type:'chimney',w:30,d:30,h:155,scale:1.05},
 {id:'shack',name:'铁皮棚屋',type:'house',w:94,d:65,h:56,roof:'roof',scale:1.25},
 {id:'woodhouse',name:'木板房',type:'house',w:72,d:64,h:62,roof:'rust',wood:true,scale:1.3},
 {id:'workshop',name:'维修棚',type:'workshop',w:125,d:75,h:65,scale:1.1},
 {id:'water',name:'高架水塔',type:'water',w:54,d:54,h:120,scale:1.2},
 {id:'bus',name:'废旧巴士',type:'bus',w:122,d:40,h:40,scale:1.5},
 {id:'car',name:'锈蚀小汽车',type:'car',w:63,d:32,h:27,scale:2.1},
 {id:'container',name:'货运集装箱',type:'container',w:102,d:44,h:44,scale:1.6},
 {id:'tent',name:'帆布帐篷',type:'tent',w:65,d:60,h:48,scale:1.6},
 {id:'barrel',name:'燃料桶',type:'barrel',w:20,d:20,h:28,scale:3},
 {id:'crate',name:'木箱',type:'crate',w:27,d:25,h:27,scale:2.8},
 {id:'sign',name:'空白木招牌',type:'sign',w:53,d:9,h:47,scale:2.5},
 {id:'fence',name:'木质围栏',type:'fence',w:75,d:7,h:25,scale:2.1},
 {id:'rock',name:'峡谷岩石',type:'rock',w:65,d:55,h:45,scale:1.8},
 {id:'flowers',name:'野草与小花',type:'flowers',w:50,d:35,h:22,scale:3}
];
function rng(seed){let s=seed>>>0;return()=>{s+=0x6D2B79F5;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const round=n=>Math.round(n*100)/100;
function makeRenderer(mode,extraObjects=[],gameOptions=null){
 const line=mode==='line',night=mode==='night',cyber=mode==='cyber',snow=mode==='snow';
 const C=COLORS[mode]||COLORS.day;let out=[];let random=rng(SEED),isolated=false;
 const s=v=>round(v);
 const color=v=>C[v]||C[String(v).replace(/(Light|Dark)(Light|Dark)$/,'$2')]||v;
 function el(tag,a,inner){let q='<'+tag;for(const k in a)if(a[k]!==undefined)q+=' '+k+'="'+a[k]+'"';out.push(q+(inner!==undefined?'>'+inner+'</'+tag+'>':'/>'));}
 function path(d,fill,stroke='ink',sw=.9,op){el('path',{d,fill:line?(fill==='none'?'none':'#fff'):color(fill),stroke:stroke==='none'?'none':line?'#343d40':color(stroke),'stroke-width':line?Math.min(1.3,Math.max(.5,sw*.7)):sw,'stroke-linejoin':'round','stroke-linecap':'round',opacity:op});}
 function polygon(pts,fill,stroke='ink',sw=.9,op){path('M'+pts.map(p=>p.map(s).join(',')).join('L')+'Z',fill,stroke,sw,op);}
 function ln(pts,stroke='ink',sw=1,op){path('M'+pts.map(p=>p.map(s).join(',')).join('L'),'none',stroke,sw,op);}
 function circle(x,y,r,fill,stroke='none',sw=1,op){el('circle',{cx:s(x),cy:s(y),r:s(r),fill:line?(fill==='none'?'none':'white'):color(fill),stroke:stroke==='none'?'none':line?'#343d40':color(stroke),'stroke-width':sw,opacity:op});}
 function ellipse(x,y,rx,ry,fill,stroke='none',op){el('ellipse',{cx:s(x),cy:s(y),rx:s(rx),ry:s(ry),fill:line?(fill==='none'?'none':'white'):color(fill),stroke:stroke==='none'?'none':line?'#343d40':color(stroke),'stroke-width':1,opacity:op});}
 function group(a){let q='<g';for(const k in a)q+=' '+k+'="'+a[k]+'"';out.push(q+'>');}function end(){out.push('</g>');}
 const P=(x,z,h=0)=>[800+(x-z)*1.04,468+(x+z)*.49-h];
 const pp=(x,z,h=0)=>P(x,z,h).map(s).join(',');
 function poly3(p,fill,stroke='ink',sw=.9,op){polygon(p.map(t=>P(...t)),fill,stroke,sw,op);}
 function line3(p,stroke='ink',sw=1,op){ln(p.map(t=>P(...t)),stroke,sw,op);}
 function box(x,z,w,d,h,mat='wall',base=0,details=false){
  poly3([[x+w,z,base],[x+w,z+d,base],[x+w,z+d,h+base],[x+w,z,h+base]],mat+'Dark');
  poly3([[x,z+d,base],[x+w,z+d,base],[x+w,z+d,h+base],[x,z+d,h+base]],mat);
  poly3([[x,z,h+base],[x+w,z,h+base],[x+w,z+d,h+base],[x,z+d,h+base]],mat+'Light');
  if(details){for(let i=12;i<w;i+=13){line3([[x+i,z+d,base+2],[x+i,z+d,base+h-2]],mat+'Dark',.65,.6);if(h>30){const b=P(x+i,z+d+.2,base+h-5);circle(b[0],b[1],.8,'metalDark');const c=P(x+i,z+d+.2,base+5);circle(c[0],c[1],.8,'metalDark');}}for(let i=12;i<d;i+=13)line3([[x+w,z+i,base+2],[x+w,z+i,base+h-2]],'ink',.6,.35);}
 }
 function shadow(x,z,w,d){if(line||isolated)return;poly3([[x,z,0],[x+w,z,0],[x+w+38,z+d+28,0],[x+35,z+d+28,0]],'shadow','none',0,.15);}
 function windowFront(x,z,h,w=15,hh=17){
  poly3([[x,z,h],[x+w,z,h],[x+w,z,h+hh],[x,z,h+hh]],'window','trim',1.7);
  if(!line){poly3([[x+2,z,h+hh-3],[x+w-2,z,h+hh-3],[x+2,z,h+3]],'glass','none',0,.45);}
  line3([[x+w/2,z,h],[x+w/2,z,h+hh]],'trim',1.2);line3([[x-2,z,h-2],[x+w+2,z,h-2]],'woodDark',2.5);
 }
 function windowSide(x,z,h,w=16,hh=18){poly3([[x,z,h],[x,z+w,h],[x,z+w,h+hh],[x,z,h+hh]],'window','trim',1.3);line3([[x,z+w/2,h],[x,z+w/2,h+hh]],'trim',1);line3([[x,z,h+hh/2],[x,z+w,h+hh/2]],'trim',1);if(!line)line3([[x,z+2,h+hh-2],[x,z+w-3,h+3]],'glass',1.1);}
 function pipe(x,z,base,h,r=6,mat='metal'){
  const [px,py]=P(x,z,base);const yt=py-h;
  if(!line){el('path',{d:`M${s(px-r)},${s(py)}V${s(yt)}A${r},${r*.42} 0 0 1 ${s(px+r)},${s(yt)}V${s(py)}Z`,fill:color(mat),stroke:color('ink'),'stroke-width':.8});el('path',{d:`M${s(px-r*.55)},${s(py-1)}V${s(yt+1)}`,stroke:color(mat+'Light'),'stroke-width':r*.55,opacity:.55});}
  else path(`M${s(px-r)},${s(py)}V${s(yt)}L${s(px+r)},${s(yt)}V${s(py)}`,'#fff');
  ellipse(px,yt,r,r*.42,mat+'Dark','ink');
  for(let yy=base+15;yy<base+h-3;yy+=27){const a=P(x,z,yy);ellipse(a[0],a[1],r+1.5,r*.4,'none','ink',.65);}
  return [px,yt];
 }
 function stairs(x,z,w,steps,sh=5,sd=7){for(let i=0;i<steps;i++)box(x,z-i*sd,w,sd,sh*(i+1),'metal');}
 function gear(x,z,h,r=46){const [px,py]=P(x,z,h);group({transform:`matrix(1.04 .49 0 1 ${s(px)} ${s(py)})`});
  const pts=[];for(let i=0;i<64;i++){const a=i*Math.PI/32,rad=r*([0,3].includes(i%4)?.84:1);pts.push([Math.cos(a)*rad,Math.sin(a)*rad]);}
  group({transform:'translate(0 4)'});polygon(pts,'rustDark','ink',1.2);end();polygon(pts,'rustLight','rustDark',1.5);circle(0,0,r*.64,'metalDark','rustDark',2.8);circle(0,0,r*.53,'wallDark','rustDark',1.2);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;ln([[Math.cos(a)*r*.18,Math.sin(a)*r*.18],[Math.cos(a)*r*.62,Math.sin(a)*r*.62]],'rustLight',r*.14);circle(Math.cos(a)*r*.7,Math.sin(a)*r*.7,1.6,'metalDark');}
  circle(0,0,r*.22,'rustLight','rustDark',2);circle(0,0,r*.11,'metalDark','trim',1);end();
 }
 function house(o){const{x,z,w,d,h}=o,roof=o.roof||'roof';shadow(x,z,w,d);box(x,z,w,d,h,o.wood?'wood':'wall',0,true);
  poly3([[x,z+d,h],[x+w,z+d,h],[x+w/2,z+d,h+24]],o.wood?'woodLight':'wallLight');
  poly3([[x-5,z-5,h],[x+w/2,z-5,h+24],[x+w/2,z+d+5,h+24],[x-5,z+d+5,h]],roof+'Light');
  poly3([[x+w/2,z-5,h+24],[x+w+5,z-5,h],[x+w+5,z+d+5,h],[x+w/2,z+d+5,h+24]],roof);
  for(let j=1;j<8;j++){let zz=z-5+(d+10)*j/8;line3([[x-5,zz,h],[x+w/2,zz,h+24],[x+w+5,zz,h]],roof+'Dark',1.2,.8);}
  line3([[x+w/2,z-7,h+25],[x+w/2,z+d+7,h+25]],'trim',2);
  windowFront(x+10,z+d+.1,20,17,18);if(w>80)windowFront(x+w-29,z+d+.1,20,16,18);windowSide(x+w+.2,z+d*.31,22,16,18);
  // Repaired metal roof sheets, bolts, side utility box and exposed conduit.
  const patchX=x+w*.62,patchZ=z+d*.22,patchH=h+24-(patchX-(x+w/2))*48/w;
  poly3([[patchX,patchZ,patchH+.7],[patchX+13,patchZ,patchH-13*48/w+.7],[patchX+13,patchZ+18,patchH-13*48/w+.7],[patchX,patchZ+18,patchH+.7]],roof+'Light',roof+'Dark',.55,.65);
  for(const ax of [0,13])for(const az of [0,18]){const b=P(patchX+ax,patchZ+az,patchH-ax*48/w+1);circle(b[0],b[1],.8,'metalDark');}
  box(x+w+1,z+8,5,12,14,'metal',9);line3([[x+w+4,z+14,24],[x+w+4,z+14,h-4]],'metalLight',1.3);
  const dx=x+w*.53;poly3([[dx-8,z+d+.2,0],[dx+8,z+d+.2,0],[dx+8,z+d+.2,33],[dx-8,z+d+.2,33]],'woodDark','trim',1.3);line3([[dx-6,z+d+.3,16],[dx+6,z+d+.3,16]],'wood',1);const knob=P(dx+4,z+d+.5,17);circle(...knob,1.2,'trim');
  box(x+w*.5-13,z+d+1,26,8,4,'wood');
  if(o.awning!==false){const az=z+d+22;poly3([[x+3,z+d,43],[x+w-3,z+d,43],[x+w-3,az,35],[x+3,az,35]],o.wood?'roof':'rustLight');for(let q=12;q<w-5;q+=17)line3([[x+q,z+d,43],[x+q,az,35]],'trim',5,.5);line3([[x+3,az,0],[x+3,az,35]],'woodDark',2.4);line3([[x+w-3,az,0],[x+w-3,az,35]],'woodDark',2.4);}
  pipe(x+w*.75,z+d*.27,h+6,22,3.5,'rust');
  if(snow){poly3([[x-3,z-3,h+2],[x+w/2,z-3,h+26],[x+w/2,z+d+4,h+26],[x-3,z+d+4,h+2]],'roofLight','none');line3([[x-4,z+d+5,h+2],[x+w/2,z+d+5,h+26],[x+w+5,z+d+5,h+2]],'#f3f5e9',4);}
  if(cyber){line3([[x-5,z+d+6,h],[x+w/2,z+d+6,h+24],[x+w+5,z+d+6,h]],'glow',2);line3([[x+w,z+d,3],[x+w,z+d,h]],'#ef81c7',2);}
 }
 function chimney(o){const base=o.base||0;if(!base)shadow(o.x,o.z,36,35);box(o.x-13,o.z-13,26,26,15,'rust',base,true);const top=pipe(o.x,o.z,base+15,o.h||150,12,'rust');pipe(o.x,o.z,base+(o.h||150)+8,10,16,'metal');return top;}
 function factory(o){const{x,z,w,d,h}=o;shadow(x,z,w,d);box(x,z,w,d,h,'wall',0,true);
  for(let zz=10;zz<d;zz+=22)box(x+w-2,z+zz,6,5,h+2,'rust');
  box(x-5,z-5,w+10,d+10,6,'metal',h,true);box(x+34,z+14,w-60,d-32,36,'rust',h+6,true);box(x+29,z+9,w-50,d-22,5,'metal',h+42);
  for(let xx=15;xx<w;xx+=29){box(x+xx,z+d,7,5,h+1,'rust');if(xx<50||xx>w-35)windowFront(x+xx+9,z+d+.3,49,15,23);}
  box(x+w*.39,z+d+1,w*.25,4,45,'metalDark');line3([[x+w*.515,z+d+5,0],[x+w*.515,z+d+5,45]],'metalLight',1.6);
  for(let i=0;i<5;i++)line3([[x+w*.4,z+d+5,7+i*7],[x+w*.63,z+d+5,7+i*7]],'metal',1);
  box(x-5,z+d+5,w+10,19,6,'metal',31,true);stairs(x+w*.72,z+d+67,31,8,4.6,7);
  line3([[x-5,z+d+23,38],[x+w+5,z+d+23,38]],'trim',1.5);for(let q=0;q<w;q+=14)line3([[x+q,z+d+23,38],[x+q,z+d+23,49]],'metalDark',1.7);line3([[x-5,z+d+23,49],[x+w+5,z+d+23,49]],'trim',2);
  for(let i=0;i<4;i++)chimney({x:x+18+i*(w-36)/3,z:z+23,h:110+i%2*24,base:h+6});
  gear(x+w*.48,z+d+8,h+22,54);
  for(let i=0;i<3;i++)pipe(x+w+11+i*10,z+d*.6,0,h*.8+i*6,3,'metal');
  line3([[x+w+11,z+d*.6,h*.8],[x+w+11,z+d+9,h*.8],[x+w*.76,z+d+9,h*.8]],'metalLight',5);
  if(snow)box(x-5,z-5,w+10,d+10,3,'roof',h+6);
  if(cyber){line3([[x-4,z+d+24,33],[x+w+4,z+d+24,33]],'glow',2.6);circle(...P(x+w*.48,z+d+9,h+22),8,'glow');}
 }
 function workshop(o){const{x,z,w,d,h}=o;shadow(x,z,w,d);box(x,z,w,d,h,'wall',0,true);
  poly3([[x+12,z+d+.1,0],[x+w-12,z+d+.1,0],[x+w-12,z+d+.1,h-12],[x+12,z+d+.1,h-12]],'woodDark');
  for(let k=0;k<4;k++)line3([[x+16,z+d+.2,5+k*9],[x+w-16,z+d+.2,5+k*9]],'metal',1,.5);
  box(x-6,z-7,w+12,d+16,5,snow?'roof':'rust',h,true);for(let k=0;k<w;k+=11)line3([[x+k,z-7,h+5],[x+k,z+d+9,h+5]],'rustDark',1,.6);
  box(x+w*.3,z+d+2,w*.4,3,14,'roof',h-5);line3([[x+w*.36,z+d+5,h+2],[x+w*.63,z+d+5,h+2]],'trim',2);
  for(let k=0;k<3;k++)barrel({x:x+w+6+k*10,z:z+d-15,w:12,h:19});
  if(cyber)line3([[x-4,z+d+10,h+5],[x+w+4,z+d+10,h+5]],'glow',3);
 }
 function water(o){const{x,z}=o,r=25,h=o.h||120;shadow(x-20,z-20,40,40);
  for(const a of [-18,18])for(const b of [-18,18]){line3([[x+a,z+b,0],[x+a*.85,z+b*.85,h-36]],'woodDark',4);box(x+a-4,z+b-4,8,8,4,'metal');}
  for(const a of [-18,18]){line3([[x+a,z-18,13],[x+a,z+18,h-41]],'wood',2);line3([[x+a,z+18,13],[x+a,z-18,h-41]],'wood',2);}
  line3([[x-18,z+18,13],[x+18,z+18,h-41]],'wood',2);line3([[x+18,z+18,13],[x-18,z+18,h-41]],'wood',2);
  const [px,py]=P(x,z,h-37);path(`M${s(px-r)},${s(py)}V${s(py-37)}H${s(px+r)}V${s(py)}Q${s(px)},${s(py+14)} ${s(px-r)},${s(py)}`,'rust');
  for(let a=-18;a<24;a+=7)ln([[px+a,py-34],[px+a,py+4-Math.abs(a)*.19]],'rustDark',1);
  for(let a of [4,28]){path(`M${s(px-r)},${s(py-a)}Q${s(px)},${s(py-a+13)} ${s(px+r)},${s(py-a)}`,'none','metalDark',3);}
  ellipse(px,py-37,r,11,'rustLight','ink');polygon([[px-r-4,py-37],[px,py-54],[px+r+4,py-37],[px,py-26]],snow?'roofLight':'roof');
  const la=P(x+24,z+14);line3([[x+24,z+14,0],[x+24,z+14,h-32]],'metalDark',1.5);line3([[x+33,z+14,0],[x+33,z+14,h-32]],'metalDark',1.5);for(let t=4;t<h-32;t+=8)line3([[x+24,z+14,t],[x+33,z+14,t]],'metal',1.4);
 }
 function wheel(x,z,h,r=10){const [px,py]=P(x,z,h);ellipse(px,py,r*.9,r,'ink','metalDark');ellipse(px+.5,py-.2,r*.46,r*.6,'metal','metalLight');circle(px,py,1.7,'trim');}
 function bus(o){const{x,z}=o,w=o.w||122,d=o.d||40,h=o.h||40;shadow(x,z,w,d);for(let a of [.2,.79])wheel(x+w*a,z+d+1,8,9);box(x,z,w,d,h-7,'rust',8,true);box(x-1,z-1,w+2,d+2,4,'metal',h+1,true);
  poly3([[x+4,z+d+.2,17],[x+w-4,z+d+.2,17],[x+w-4,z+d+.2,21],[x+4,z+d+.2,21]],'trim','none');
  for(let a=7;a<w-7;a+=17){poly3([[x+a,z+d+.4,25],[x+a+12,z+d+.4,25],[x+a+12,z+d+.4,37],[x+a,z+d+.4,37]],'window','metalDark',1.3);line3([[x+a+2,z+d+.5,35],[x+a+10,z+d+.5,27]],'glass',1.2);}
  poly3([[x+w+.1,z+4,25],[x+w+.1,z+d-4,25],[x+w+.1,z+d-4,38],[x+w+.1,z+4,38]],'window','trim',1.5);
  for(let a of [7,d-7]){const q=P(x+w+1,z+a,18);ellipse(q[0],q[1],2.2,3,'glow','ink');}box(x+w,z-1,4,d+2,4,'metal',8);for(let a of [.2,.79])wheel(x+w*a,z+d+1.5,8,9);
  box(x+20,z+8,30,23,5,snow?'roof':'metal',h+5,true);
 }
 function car(o){const{x,z}=o,w=o.w||63,d=o.d||32;shadow(x,z,w,d);box(x,z,w,d,12,'rust',6);box(x+w*.25,z+2,w*.48,d-4,13,'roof',18);poly3([[x+w*.27,z+d-1,22],[x+w*.7,z+d-1,22],[x+w*.7,z+d-1,29],[x+w*.27,z+d-1,29]],'window','metalLight',1);for(let a of [.2,.78])wheel(x+w*a,z+d+1,7,6.5);box(x+w,z,3,d,3,'metal',7);}
 function container(o){const{x,z}=o,w=o.w||102,d=o.d||44,h=o.h||44;shadow(x,z,w,d);box(x,z,w,d,h,'rust',0,true);for(let a=5;a<w;a+=6)line3([[x+a,z+d+.1,3],[x+a,z+d+.1,h-3]],'rustLight',1.5);for(let a=4;a<d;a+=8)line3([[x+w+.1,z+a,3],[x+w+.1,z+a,h-3]],'rustDark',1.8);line3([[x+w+.2,z+d*.5,0],[x+w+.2,z+d*.5,h]],'metal',2);for(let a=0;a<2;a++)line3([[x+w+.3,z+10+a*22,4],[x+w+.3,z+10+a*22,h-4]],'trim',1.8);if(snow)box(x,z,w,d,2,'roof',h);}
 function tent(o){const{x,z}=o,w=o.w||65,d=o.d||60,h=o.h||48;shadow(x,z,w,d);poly3([[x-5,z-4,0],[x+w/2,z-4,h],[x+w/2,z+d+4,h],[x-5,z+d+4,0]],'trim');poly3([[x+w/2,z-4,h],[x+w+5,z-4,0],[x+w+5,z+d+4,0],[x+w/2,z+d+4,h]],'woodLight');poly3([[x,z+d,0],[x+w,z+d,0],[x+w/2,z+d,h]],'trim');poly3([[x+w*.3,z+d+.1,0],[x+w*.7,z+d+.1,0],[x+w/2,z+d+.1,h-9]],'woodDark');for(let a=0;a<2;a++){line3([[x+w/2,z+a*d,h],[x-15,z+a*d+4,0]],'woodDark',.7);line3([[x+w/2,z+a*d,h],[x+w+15,z+a*d+4,0]],'woodDark',.7);}if(snow)line3([[x+w/2,z-4,h+1],[x+w/2,z+d+4,h+1]],'roofLight',5);}
 function barrel(o){const{x,z}=o,r=(o.w||20)/2,h=o.h||28;const [px,py]=P(x,z);path(`M${s(px-r)},${s(py)}V${s(py-h)}H${s(px+r)}V${s(py)}Q${s(px)},${s(py+8)} ${s(px-r)},${s(py)}`,'rust','rustDark',1);ellipse(px,py-h,r,r*.44,'rustLight','rustDark');for(let k of [.22,.73])path(`M${s(px-r)},${s(py-h*k)}Q${s(px)},${s(py-h*k+8)} ${s(px+r)},${s(py-h*k)}`,'none','metalDark',2);ellipse(px+r*.36,py-h-1,1.8,1,'metalDark');}
 function crate(o){const{x,z}=o,w=o.w||27,d=o.d||25,h=o.h||27;box(x,z,w,d,h,'wood',0,true);line3([[x+2,z+d+.1,2],[x+w-2,z+d+.1,h-2],[x+2,z+d+.1,h-2],[x+w-2,z+d+.1,2]],'woodLight',3);line3([[x+w+.1,z+2,2],[x+w+.1,z+d-2,h-2],[x+w+.1,z+2,h-2],[x+w+.1,z+d-2,2]],'woodLight',2.5);}
 function sign(o){const{x,z}=o,w=o.w||53,h=o.h||47;line3([[x+w*.5,z,0],[x+w*.5,z,h]],'woodDark',4);box(x,z,w,4,19,'wood',h-23,true);line3([[x+5,z+4.2,h-15],[x+w-5,z+4.2,h-15]],'woodLight',1);for(let a of [5,w-5]){circle(...P(x+a,z+4.2,h-9),1,'metalDark');}}
 function fence(o){const{x,z}=o,w=o.w||75;for(let a of [7,18])box(x,z,w,3,4,'wood',a);for(let a=0;a<=w;a+=w/4){box(x+a,z-2,4,6,27,'wood');poly3([[x+a,z-2,27],[x+a+4,z-2,27],[x+a+2,z-2,31]],'woodLight');}}
 function rock(o){const{x,z}=o,w=o.w||65,d=o.d||55,h=o.h||45;
  const a=[x,z,0],b=[x+w*.7,z-d*.1,0],c=[x+w,z+d*.6,0],dd=[x+w*.3,z+d,0],e=[x-w*.12,z+d*.4,0],f=[x+w*.12,z+d*.1,h*.86],g=[x+w*.63,z+d*.06,h],j=[x+w*.8,z+d*.56,h*.71],k=[x+w*.28,z+d*.72,h*.83];
  poly3([a,b,g,f],'rock');poly3([b,c,j,g],'rockDark');poly3([c,dd,k,j],'rock');poly3([dd,e,f,k],'rockDark');poly3([f,g,j,k],snow?'roofLight':'rockTop');poly3([e,a,f],'rock');line3([[x+w*.06,z+d*.55,h*.46],[x+w*.35,z+d*.85,h*.45],[x+w*.75,z+d*.7,h*.4]],'rockTop',1.2,.6);
 }
 function flowers(o){const {x,z}=o,rr=rng(Math.floor(x*81+z*131+SEED));for(let i=0;i<9;i++){let xx=x+rr()*35,zz=z+rr()*21,hh=7+rr()*12;const p=P(xx,zz);ln([[p[0]-3,p[1]-hh*.6],[p[0],p[1]],[p[0]+3,p[1]-hh]],'leaf',1.4);if(i%2===0){const q=[p[0]+3,p[1]-hh];for(let j=0;j<5;j++)circle(q[0]+Math.cos(j*1.256)*2,q[1]+Math.sin(j*1.256)*2,1.9,'flower');circle(...q,1.2,'trim');}}}
 const drawMap={house,chimney,factory,workshop,water,bus,car,container,tent,barrel,crate,sign,fence,rock,flowers};
 function object(o){group({'data-object':o.id||o.type});drawMap[o.type](o);end();}
 function defs(){out.push(`<defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${C.sky}"/><stop offset="1" stop-color="${C.horizon}"/></linearGradient>
  <linearGradient id="ground" x2=".4" y2="1"><stop stop-color="${C.sandLight}"/><stop offset="1" stop-color="${C.sand}"/></linearGradient>
  <radialGradient id="sun"><stop stop-color="${C.glow}" stop-opacity=".35"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>
  <radialGradient id="lamp"><stop stop-color="${C.glow}" stop-opacity=".3"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>
  <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" seed="18" result="noise"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".065"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
 </defs>`);}
 function landscape(){
  el('rect',{width:1600,height:900,fill:line?'#fff':'url(#sky)'});
  if(night||cyber){for(let i=0;i<110;i++){let x=random()*1600,y=random()*290;circle(x,y,.4+random()*1.1,'#e4e6ce','none',1,.3+random()*.6);}circle(1290,111,26,'#e7e7c9');circle(1300,103,26,C.sky);}
  else if(!line){circle(1270,118,44,'#fff0cb','none',1,.8);el('ellipse',{cx:1270,cy:118,rx:200,ry:145,fill:'url(#sun)'});}
  for(let layer=0;layer<3;layer++){
   const r=rng(980+layer);const pts=[[0,400]];for(let x=0;x<1700;x+=50){let y=180+layer*51+r()*52;pts.push([x,y],[x+25,y-12-r()*50],[x+45,y-12-r()*35]);}pts.push([1700,540],[0,540]);polygon(pts,layer===0?'rockTop':layer===1?'rock':'rockDark','none',0,line?.16:.13+layer*.035);
  }
  polygon([[0,305],[270,324],[545,348],[847,329],[1200,311],[1600,310],[1600,900],[0,900]],line?'#fff':'url(#ground)','none');
  // Layered canyon mesas: unique shapes with horizontal strata.
  const formations=[[-140,380,310,219],[80,325,190,180],[235,329,122,146],[1335,366,260,190],[1490,394,250,260],[1104,308,100,108]];
  for(let i=0;i<formations.length;i++){const [x,y,w,h]=formations[i];polygon([[x,y],[x+w*.12,y-h*.44],[x+w*.2,y-h*.48],[x+w*.29,y-h*.94],[x+w*.67,y-h],[x+w*.8,y-h*.45],[x+w*.94,y-h*.37],[x+w,y],[x+w*.6,y+33]],'rock',line?'ink':'none',.65);polygon([[x+w*.29,y-h*.94],[x+w*.67,y-h],[x+w*.72,y-h*.91],[x+w*.4,y-h*.87]],'rockTop',line?'ink':'none',.65);polygon([[x+w*.67,y-h],[x+w*.8,y-h*.45],[x+w*.94,y-h*.37],[x+w,y],[x+w*.62,y+33],[x+w*.63,y-h*.42]],'rockDark',line?'ink':'none',.65);for(let q=1;q<6;q++){const yy=y-h*q/7;ln([[x+w*.26,yy],[x+w*.63,yy-5],[x+w*.73,yy-1]],'rockTop',2,.45);}for(let q=0;q<5;q++)ln([[x+w*(.34+q*.065),y-h*.83],[x+w*(.3+q*.07),y-h*.35]],'rockDark',1,.35);}
  if(!line){el('rect',{x:0,y:282,width:1600,height:85,fill:C.fog,opacity:.14});}
  // Warm open roads thread through the settlement, rather than a tiled game board.
  const road=(pts,w)=>{const d='M'+pts.map(p=>P(...p).map(s).join(',')).join('L');if(line){el('path',{d,fill:'none',stroke:'#929a98','stroke-width':w+1.2,'stroke-linecap':'round','stroke-linejoin':'round'});el('path',{d,fill:'none',stroke:'#fff','stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'});}else path(d,'none','road',w);};
  road([[-460,55],[-300,75],[-145,95],[10,114],[185,104],[365,70],[510,105]],43);
  road([[84,-382],[83,-220],[73,-72],[78,75],[76,260],[113,460]],37);
  road([[-335,-35],[-210,-27],[-90,-8],[78,10],[249,5],[360,-40]],20);
  // Sand grain, scattered stones and tracks; fixed seed in every variant.
  for(let i=0;i<1100;i++){let x=random()*1600,y=350+random()*550,r=.3+random()*1.5;if(!line)ellipse(x,y,r*2,r*.6,i%3?'rock':'sandLight','none',.14);else if(i%12===0)ln([[x,y],[x+3,y-.7]],'ink',.25,.35);}
  for(let j=0;j<2;j++)line3([[-420,72+j*8,0],[-245,89+j*8,0],[-80,109+j*8,0]],'sand',1.8,.65);
 }
 function smoke(){if(line)return;for(let i=0;i<4;i++){const [px,py]=P(-155+i*46,-133,126+110+(i%2)*24);for(let j=0;j<6;j++){ellipse(px-7-j*8,py-j*14,8+j*4,7+j*2,'fog','none',.24-j*.027);}}}
 function windmill(x,z){line3([[x-12,z,0],[x,z,125],[x+12,z,0]],'woodDark',3);line3([[x-8,z,35],[x+8,z,35]],'wood',2);line3([[x-6,z,69],[x+6,z,69]],'wood',2);const [px,py]=P(x,z,125);for(let i=0;i<12;i++){const a=i*Math.PI/6;group({transform:`translate(${s(px)} ${s(py)}) rotate(${i*30})`});polygon([[5,0],[12,-3],[32,-7],[33,3],[12,3]],i%2?'metalLight':'metal');end();}circle(px,py,5,'rust','ink');line3([[x,z,125],[x-26,z-3,125]],'metalDark',2);}
 function lamp(x,z){line3([[x,z,0],[x,z,55],[x-10,z,60]],'metalDark',2.7);const q=P(x-10,z,57);polygon([[q[0]-4,q[1]-3],[q[0]+4,q[1]-3],[q[0]+3,q[1]+6],[q[0]-3,q[1]+6]],night||cyber?'glow':'trim','metalDark');if(night||cyber){el('ellipse',{cx:q[0],cy:q[1]+55,rx:46,ry:23,fill:'url(#lamp)'});circle(q[0],q[1]+1,17,'glow','none',1,.035);}}
 function scene(){landscape();
  const objs=[];const add=(type,x,z,w,d,h,extra={})=>objs.push({type,x,z,w,d,h,...extra});
  // Original authored layout. All variants use this exact list.
  add('house',-310,-220,69,56,51,{roof:'rust',wood:true});
  add('house',-352,-127,75,61,48,{roof:'roof'});
  add('house',104,-273,77,59,58,{wood:true,roof:'rust'});
  add('house',218,-207,82,60,57,{roof:'roof'});
  add('house',300,-115,71,62,53,{wood:true,roof:'rust'});
  add('water',289,-245,54,54,132);
  add('factory',-173,-156,175,110,105);
  add('workshop',-334,1,122,70,61);
  add('house',124,-96,87,68,57,{roof:'roof'});
  add('house',252,22,82,60,51,{wood:true,roof:'rust'});
  add('house',-171,150,82,59,47,{roof:'roof'});
  add('house',155,173,75,62,48,{roof:'rust',wood:true});
  add('tent',-104,12,64,52,43);add('tent',-10,29,54,44,38);
  add('bus',-300,217,127,41,41);
  add('car',139,72,61,30,27);add('car',316,154,59,30,27);
  add('container',251,236,102,44,43);
  add('container',-384,86,86,37,40);
  add('water',-370,-267,45,45,103);
  add('crate',-188,13,25,24,25);add('crate',-172,40,24,23,23);
  add('crate',-193,42,24,23,24);add('crate',227,39,24,23,24);
  add('barrel',26,-62,18,18,27);add('barrel',44,-59,17,17,26);add('barrel',42,-79,17,17,26);
  add('barrel',-223,161,17,17,25);add('barrel',-204,168,17,17,25);
  add('barrel',286,301,17,17,25);add('barrel',306,298,17,17,25);
  add('sign',-157,106,46,7,43);add('sign',155,-12,46,7,42);add('sign',105,275,48,7,49);
  for(let i=0;i<3;i++)add('fence',-111+i*65,250,55,6,26);
  for(let i=0;i<2;i++)add('fence',220+i*65,117,56,6,26);
  add('rock',-426,-209,85,64,88);add('rock',-411,-107,40,42,30);add('rock',371,-203,72,59,67);
  add('rock',394,70,75,62,49);add('rock',278,370,105,69,71);
  add('rock',-190,398,101,70,52);add('rock',-338,330,76,54,50);
  const rr=rng(716);for(let i=0;i<45;i++){let x=-460+rr()*960,z=-350+rr()*810;if(i<18||Math.abs(x-z)>310)add('flowers',x,z,35,25,18);}
  for(const o of extraObjects)objs.push({...o});
  objs.sort((a,b)=>(a.x+a.z+(a.d||0)*.5+(a.w||0)*.5)-(b.x+b.z+(b.d||0)*.5+(b.w||0)*.5));
  // Far infrastructure sits behind the town.
  windmill(-305,-264);windmill(355,-77);
  for(const o of objs)object(o);
  // Telegraph line ties the blocks together.
  const poles=[[-264,94],[-77,114],[100,135],[285,117]];
  for(const [x,z]of poles){line3([[x,z,0],[x,z,96]],'woodDark',3);line3([[x-10,z,87],[x+10,z,87]],'metal',2);for(const dx of [-7,7]){const q=P(x+dx,z,90);circle(...q,2,'glass','ink',.5);}}
  for(let j=0;j<poles.length-1;j++){const a=P(...poles[j],91),b=P(...poles[j+1],91);for(let off of [-4,4])path(`M${s(a[0]+off)},${s(a[1])}Q${s((a[0]+b[0])/2)},${s((a[1]+b[1])/2+27)} ${s(b[0]+off)},${s(b[1])}`,'none','woodDark',.9);}
  for(const q of [[-122,105],[83,170],[210,104],[-276,163],[93,-146]])lamp(...q);
  if(!gameOptions||gameOptions.factory)smoke();
  if(snow){const rr=rng(100);for(let i=0;i<110;i++){let xx=rr()*1600,yy=rr()*900;circle(xx,yy,.7+rr()*1.3,'#fff','none',1,.45+rr()*.4);}}
  if(mode==='paint'){el('rect',{width:1600,height:900,fill:'#e9d9b7',opacity:.035,filter:'url(#paper)'});}
  return objs;
 }
 function svgStart(w=WIDTH,h=HEIGHT,label='锈谷小镇'){out.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><title>${label}</title>`);defs();}
 function finish(){out.push('</svg>');return out.join('');}
 function render(){svgStart();const objs=scene();return{svg:finish(),objects:objs,mode};}
 function renderAsset(a,opts={}){isolated=true;const size=opts.size||512;svgStart(size,size,a.name);if(opts.background)el('rect',{width:size,height:size,fill:opts.background});
  const o={...a,x:0,z:0};const corners=[[0,0,0],[a.w,0,0],[a.w,a.d,0],[0,a.d,0],[0,0,a.h+70],[a.w,0,a.h+70],[a.w,a.d,a.h+70]];let ps=corners.map(q=>P(...q));let minX=Math.min(...ps.map(p=>p[0]))-30,maxX=Math.max(...ps.map(p=>p[0]))+30,minY=Math.min(...ps.map(p=>p[1]))-12,maxY=Math.max(...ps.map(p=>p[1]))+20;
  if(a.type==='factory'){minY-=80;minX-=10;maxY+=25;}if(a.type==='flowers'){minY=409;maxY=509;minX=770;maxX=865;}
  const scale=Math.min((size-42)/(maxX-minX),(size-42)/(maxY-minY));const tx=size/2-(maxX+minX)/2*scale,ty=size/2-(maxY+minY)/2*scale;
  group({transform:`translate(${s(tx)} ${s(ty)}) scale(${s(scale)})`});object(o);end();return finish();
 }
 function renderSheet(){svgStart(1600,1000,'锈谷小镇 · 素材展示板');el('rect',{width:1600,height:1000,fill:'#f6f4ed'});
  for(let i=0;i<assets.length;i++){const a=assets[i],x=(i%4)*400,y=Math.floor(i/4)*250;const sub=makeRenderer('day').renderAsset(a,{size:440});let inner=sub.replace(/^<svg[^>]*>[\s\S]*?<\/defs>/,'').replace(/<\/svg>$/,'');
   group({transform:`translate(${x+90} ${y-15}) scale(.5)`});out.push(inner);end();
   if(!line){out.push(`<text x="${x+200}" y="${y+233}" text-anchor="middle" font-family="Microsoft YaHei, sans-serif" font-size="15" fill="#565e56">${a.name}</text>`);}
  }return finish();
 }
 return{render,renderAsset,renderSheet,P};
}
function render(mode='day'){return makeRenderer(mode==='assets'?'day':mode)[mode==='assets'?'renderSheet':'render']();}
function renderAsset(id,opts={}){const a=assets.find(a=>a.id===id);if(!a)throw new Error('Unknown asset '+id);return makeRenderer(opts.mode||'day').renderAsset(a,opts);}
function renderGame(mode='day',objects=[],options={}){return makeRenderer(mode,objects,options).render();}
return{WIDTH,HEIGHT,SEED,MODES,COLORS,assets,render,renderAsset,renderGame};
});
