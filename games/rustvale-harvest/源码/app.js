(function(){
'use strict';
const $=id=>document.getElementById(id), R=window.Rustvale;
const icons=['☀','◇','◒','✎','✧','☾','❄','▦'];
const descriptions={day:'暖阳落在生锈的齿轮与青绿屋顶上。集市沿沙土路展开，峡谷边缘冒出几簇野花。',line:'保留所有建筑、道路与道具的位置。去除色彩和光影，用清晰轮廓查看同一座小镇的结构。',cartoon:'提亮材质与配色，降低明暗反差，让铁皮、木板和岩石呈现柔和的卡通色块。',paint:'低饱和的灰绿与赭石，搭配克制的纸纹，形成同一布局的平面手绘色稿。',cyber:'保留废土建筑和机械轮廓，以青色发光线、洋红点缀和暮色环境改写场景气氛。',night:'峡谷沉入深蓝色夜幕，星光、窗口与路灯成为光源；道路和建筑仍在原来的位置。',snow:'屋顶、岩石与沙地覆上初雪。冷色环境里保留锈铁与木材的暖色痕迹。',assets:'16 种建筑与道具，直接复用场景的绘制源。点击素材查看，并下载独立透明 PNG 或 SVG。'};
const badges={day:'暖阳 / 16:9',line:'结构 / 16:9',cartoon:'柔光 / 16:9',paint:'色稿 / 16:9',cyber:'霓虹 / 16:9',night:'夜色 / 16:9',snow:'初雪 / 16:9'};
const cache=new Map(),assetCache=new Map();let current='day',zoom=1,pan={x:0,y:0},comparing=false,selectedAsset=null,toastTimer;
function getScene(mode){if(!cache.has(mode)){let result=R.render(mode),svg=typeof result==='string'?result:result.svg;cache.set(mode,{svg,url:URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})),count:result.objects?.length||16});}return cache.get(mode);}
function assetData(id){if(!assetCache.has(id)){const svg=R.renderAsset(id);assetCache.set(id,{svg,url:URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))});}return assetCache.get(id);}
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3200);}
function transform(){$('artTransform').style.transform=`translate(${pan.x}px,${pan.y}px) scale(${zoom})`;$('zoomValue').value=Math.round(zoom*100)+'%';$('zoomOut').disabled=zoom<=1;$('zoomIn').disabled=zoom>=3;}
function reset(){zoom=1;pan={x:0,y:0};transform();}
function setCompare(on){comparing=on&&current!=='day'&&current!=='assets';$('artArea').classList.toggle('comparing',comparing);$('compareRange').hidden=!comparing;$('compareButton').setAttribute('aria-pressed',String(comparing));if(comparing){reset();$('baseArt').src=getScene('day').url;}}
function select(mode){
 current=mode;const info=R.MODES.find(m=>m.id===mode),isAssets=mode==='assets';
 $('sceneTitle').innerHTML=info.name+' <span>'+info.en+'</span>';$('sceneEyebrow').textContent=(isAssets?'OBJECT COLLECTION':'LIGHT & MATERIAL')+' / '+String(R.MODES.indexOf(info)+1).padStart(2,'0');
 $('sceneDescription').textContent=descriptions[mode];$('sizeValue').textContent=isAssets?'512 × 512 / 素材':'2048 × 1152';
 $('sceneBadge').textContent=badges[mode]||'';$('viewport').hidden=isAssets;$('assetGrid').hidden=!isAssets;
 $('canvasCaption').innerHTML='<i></i>'+(isAssets?'16 种素材 · 点击查看与下载':'固定视角 · 原创程序绘制');
 for(const b of document.querySelectorAll('[data-mode]')){const active=b.dataset.mode===mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));}
 $('compareButton').disabled=isAssets||mode==='day';for(const id of ['zoomOut','zoomIn','resetView'])$(id).disabled=isAssets;
 if(!isAssets){const data=getScene(mode);$('art').src=data.url;$('art').alt=info.name+'：峡谷废土蒸汽朋克小镇';$('objectCount').textContent=data.count+' / 固定';reset();}else{$('objectCount').textContent='16 / 独立';}
 setCompare(comparing);try{localStorage.setItem('rustvale-mode',mode);}catch(e){}
}
for(const [i,m]of R.MODES.entries()){
 const b=document.createElement('button');b.className='mode-button';b.dataset.mode=m.id;b.innerHTML=`<span class="mode-icon" aria-hidden="true">${icons[i]}</span><span class="mode-name">${m.name}</span><span class="mode-index">${String(i+1).padStart(2,'0')}</span>`;b.onclick=()=>select(m.id);$('modeNav').append(b);
 const thumb=document.createElement('button');thumb.className='thumbnail';thumb.dataset.mode=m.id;thumb.setAttribute('aria-label','查看'+m.name);const img=document.createElement('img');img.alt=m.name+'缩略图';img.src='场景图/'+m.file+'-缩略.jpg';img.loading='lazy';thumb.append(img);const label=document.createElement('span');label.textContent=m.name;thumb.append(label);thumb.onclick=()=>select(m.id);$('filmstrip').append(thumb);
}
for(const [i,a]of R.assets.entries()){
 const card=document.createElement('button');card.className='asset-card';card.dataset.asset=a.id;card.innerHTML=`<img src="独立素材/${a.id}.png" alt="${a.name}" loading="lazy"><span>${a.name}<small>${String(i+1).padStart(2,'0')} ↗</small></span>`;
 card.onclick=()=>{selectedAsset=a;$('assetName').textContent=a.name;$('assetPreview').src=assetData(a.id).url;$('assetPreview').alt=a.name+'透明素材';$('assetDialog').showModal();};$('assetGrid').append(card);
}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
async function png(svg,w,h){const blob=new Blob([svg],{type:'image/svg+xml'}),url=URL.createObjectURL(blob);try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(img,0,0,w,h);return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('无法导出图片')),'image/png'));}finally{URL.revokeObjectURL(url);}}
$('exportSvg').onclick=()=>{const m=R.MODES.find(m=>m.id===current);download(new Blob([getScene(current).svg],{type:'image/svg+xml'}),m.file+'.svg');toast('已导出完整 SVG');};
$('exportPng').onclick=async()=>{const b=$('exportPng');b.disabled=true;try{const m=R.MODES.find(m=>m.id===current);download(await png(getScene(current).svg,2048,current==='assets'?1280:1152),m.file+'.png');toast('已导出完整 PNG');}catch(e){toast('导出失败，请使用“场景图”文件夹中的成品。');console.error(e);}finally{b.disabled=false;}};
$('assetSvg').onclick=()=>{if(selectedAsset)download(new Blob([assetData(selectedAsset.id).svg],{type:'image/svg+xml'}),selectedAsset.id+'.svg');};
$('assetPng').onclick=async()=>{if(!selectedAsset)return;const b=$('assetPng');b.disabled=true;try{download(await png(assetData(selectedAsset.id).svg,512,512),selectedAsset.id+'.png');toast('已导出透明 PNG');}catch(e){console.error(e);toast('导出失败，请使用“独立素材”文件夹中的成品。');}finally{b.disabled=false;}};
$('zoomIn').onclick=()=>{zoom=Math.min(3,Math.round((zoom+.25)*100)/100);transform();};$('zoomOut').onclick=()=>{zoom=Math.max(1,Math.round((zoom-.25)*100)/100);if(zoom===1)pan={x:0,y:0};transform();};$('resetView').onclick=reset;
$('compareButton').onclick=()=>setCompare(!comparing);$('compareRange').oninput=e=>{const value=+e.target.value;$('compareBase').style.clipPath=`inset(0 ${100-value}% 0 0)`;$('compareLine').style.left=value+'%';};
$('fullscreenButton').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('artArea').requestFullscreen();}catch(e){toast('当前浏览器不支持全屏，请放大窗口预览。');}};
let drag=null;const viewport=$('viewport');viewport.addEventListener('pointerdown',e=>{if(zoom===1||comparing||e.button!==0)return;drag={x:e.clientX,y:e.clientY,px:pan.x,py:pan.y};viewport.setPointerCapture(e.pointerId);viewport.style.cursor='grabbing';});
viewport.addEventListener('pointermove',e=>{if(!drag)return;let mx=viewport.clientWidth*(zoom-1)/2,my=viewport.clientHeight*(zoom-1)/2;pan.x=Math.max(-mx,Math.min(mx,drag.px+e.clientX-drag.x));pan.y=Math.max(-my,Math.min(my,drag.py+e.clientY-drag.y));transform();});
for(const event of ['pointerup','pointercancel'])viewport.addEventListener(event,()=>{drag=null;viewport.style.cursor=zoom>1?'grab':'default';});
$('helpButton').onclick=()=>{$('helpDialog').showModal();$('helpButton').setAttribute('aria-expanded','true');};$('closeHelp').onclick=()=>$('helpDialog').close();$('helpDialog').addEventListener('close',()=>$('helpButton').setAttribute('aria-expanded','false'));$('closeAsset').onclick=()=>$('assetDialog').close();
for(const id of ['assetDialog','helpDialog'])$(id).addEventListener('click',e=>{if(e.target===$(id)){const r=$(id).getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$(id).close();}});
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.target.matches('input,button'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();let i=R.MODES.findIndex(m=>m.id===current);select(R.MODES[(i+(e.key==='ArrowRight'?1:7))%8].id);}});
select('day');
window.RustvaleApp={select,getScene,get current(){return current;}};
})();
