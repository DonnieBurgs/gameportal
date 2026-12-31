const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=__dirname,target=process.argv[2]?path.resolve(process.argv[2]):path.resolve(src,'../cloudrail.html');
let html=fs.readFileSync(path.join(src,'index.html'),'utf8');const css=fs.readFileSync(path.join(src,'styles.css'),'utf8');
if(!html.includes('<link rel="stylesheet" href="styles.css">'))throw Error('Stylesheet reference missing');html=html.replace('<link rel="stylesheet" href="styles.css">','<style>'+css+'</style>');
for(const file of ['market.js','model.js','map.js','scene.js','app.js']){const code=fs.readFileSync(path.join(src,file),'utf8');new vm.Script(code);const tag=`<script src="${file}"></script>`;if(!html.includes(tag))throw Error('Script reference missing: '+file);html=html.replace(tag,'<script>'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>');}
fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html);console.log('Built '+target);
