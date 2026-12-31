const fs=require('fs');
const path=require('path');
const sharp=require('sharp');
const root=path.resolve(__dirname,'..');
const R=require(path.join(root,'源码/scene.js'));
(async()=>{
const report={method:'Original procedural SVG artwork. No image-generation API requests.',seed:R.SEED,scenes:[],assets:[]};
for(const m of R.MODES){
 const r=R.render(m.id),svg=typeof r==='string'?r:r.svg;const base=path.join(root,'场景图',m.file);
 fs.writeFileSync(base+'.svg',svg);const height=m.id==='assets'?1280:1152;
 await sharp(Buffer.from(svg)).resize(2048,height).png().toFile(base+'.png');
 await sharp(Buffer.from(svg)).resize(400,225,{fit:'contain',background:'#f6f4ed'}).jpeg({quality:85}).toFile(base+'-缩略.jpg');
 const meta=await sharp(base+'.png').metadata();report.scenes.push({id:m.id,width:meta.width,height:meta.height,objects:r.objects?.length||16,bytes:fs.statSync(base+'.png').size});
 console.log('scene',m.id,meta.width,meta.height,report.scenes.at(-1).bytes);
}
for(const a of R.assets){
 const svg=R.renderAsset(a.id),base=path.join(root,'独立素材',a.id);fs.writeFileSync(base+'.svg',svg);
 await sharp(Buffer.from(svg)).png().toFile(base+'.png');
 const {data,info}=await sharp(base+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});let transparent=0,visible=0,edge=0;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){const alpha=data[(y*info.width+x)*4+3];if(alpha===0)transparent++;else visible++;if((x===0||y===0||x===info.width-1||y===info.height-1)&&alpha>0)edge++;}
 report.assets.push({id:a.id,name:a.name,width:info.width,height:info.height,transparentPixels:transparent,visiblePixels:visible,visibleEdgePixels:edge,passed:transparent>0&&visible>0&&edge===0});
 console.log('asset',a.id,'alpha',transparent,'edge',edge);
}
const day=R.render('day').objects.map(({id,type,x,z,w,d,h})=>({id,type,x,z,w,d,h}));
report.layoutChecks=R.MODES.filter(m=>!['day','assets'].includes(m.id)).map(m=>({mode:m.id,exactSameCoordinates:JSON.stringify(R.render(m.id).objects.map(({id,type,x,z,w,d,h})=>({id,type,x,z,w,d,h})))===JSON.stringify(day)}));
fs.writeFileSync(path.join(root,'验证记录.json'),JSON.stringify(report,null,2));
const manifest={title:'锈谷小镇',source:{kind:'original-code',authoring:'Original procedural vector artwork',referenceArticle:'https://www.toutiao.com/article/7720147211027317299/',referenceNote:'Concept and theme inspiration only; no article imagery is included in delivered artwork.'},seed:R.SEED,scenes:report.scenes,assets:R.assets.map(a=>({...a,pivot:'bottom-center, project-specific adjustment required',technical_checks_passed:report.assets.find(x=>x.id===a.id).passed})),productionStatus:'Artwork prototype; not tested in a game engine.'};
fs.writeFileSync(path.join(root,'素材清单.json'),JSON.stringify(manifest,null,2));
if(report.assets.some(a=>!a.passed)||report.layoutChecks.some(c=>!c.exactSameCoordinates))process.exitCode=1;
})();
