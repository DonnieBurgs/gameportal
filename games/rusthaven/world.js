import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function createTown(scene){
 const town=new THREE.Group();scene.add(town);let seed=18427;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const colors={sand:0xd6b57c,path:0xe5c899,rust:0xb86b43,darkRust:0x845137,wood:0xb99565,woodDark:0x83694f,tin:0x659894,tinDark:0x426d70,cream:0xe6d7ac,steel:0x747966,iron:0x4c5f57,gold:0xd9a856,glass:0x577f85,grass:0x80a54e};
 const materials=new Map(),geometries=new Map(),created=[];
 const mat=(name,color=colors[name]??0xffffff)=>{if(!materials.has(name))materials.set(name,new THREE.MeshStandardMaterial({color,roughness:.93,metalness:.03,flatShading:true}));return materials.get(name);};
 const geo=(name,make)=>{if(!geometries.has(name))geometries.set(name,make());return geometries.get(name);};
 const boxGeo=geo('box',()=>new THREE.BoxGeometry(1,1,1));
 function mesh(g,m,x,y,z,sx=1,sy=1,sz=1,parent=town){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);created.push(o);return o;}
 const box=(x,y,z,w,h,d,m,parent=town)=>mesh(boxGeo,typeof m==='string'?mat(m):m,x,y,z,w,h,d,parent);
 function cylinder(x,y,z,r,h,m,parent=town,sides=12){const g=geo('cylinder'+sides,()=>new THREE.CylinderGeometry(1,1,1,sides));return mesh(g,typeof m==='string'?mat(m):m,x,y,z,r,h,r,parent);}
 const ballGeo=geo('ball',()=>new THREE.IcosahedronGeometry(1,1));
 const counts={buildings:0,cars:0,buses:0,tanks:0,chimneys:0,containers:0,signs:0,graffiti:0,grassPatches:0,flowers:0,cliffRocks:0};
 function group(x,z,angle=0,parent=town){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=angle;parent.add(g);return g;}
 function pipe(parent,a,b,r=.12,m='iron'){const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),mid=from.clone().add(to).multiplyScalar(.5),o=cylinder(mid.x,mid.y,mid.z,r,from.distanceTo(to),m,parent,10);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.sub(from).normalize());return o;}
 const ground=box(0,-.22,0,120,.4,120,'sand');ground.castShadow=false;
 box(3,.005,0,5.5,.025,39,'path').castShadow=false;box(0,.006,5,39,.026,5.5,'path').castShadow=false;
 box(-11,.004,0,3.0,.023,34,'path').castShadow=false;box(0,.003,-11,37,.023,3.2,'path').castShadow=false;
 cylinder(0,.04,-1,7.5,.16,'cream',town,40).castShadow=false;
 // Sand patches, low rocks, tufts and pale flowers remain sparse and subdued.
 const patchMat=mat('warm-patch',0xcda66c),stoneMat=mat('small-stone',0x9b8a68);
 for(let i=0;i<75;i++){const x=(rnd()-.5)*54,z=(rnd()-.5)*45;const disk=cylinder(x,.005,z,.5+rnd()*1.5,.015,patchMat,town,12);disk.scale.z*=.5+rnd();disk.castShadow=false;}
 for(let i=0;i<48;i++){const x=(rnd()-.5)*53,z=(rnd()-.5)*45;if(Math.abs(x)<7&&Math.abs(z)<9)continue;mesh(ballGeo,stoneMat,x,.08,z,.12+rnd()*.28,.1+rnd()*.2,.15+rnd()*.3);}
 const grassGeo=geo('grass',()=>new THREE.ConeGeometry(1,1,4));const petalGeo=geo('petal',()=>new THREE.IcosahedronGeometry(1,0));
 for(let i=0;i<105;i++){const x=(rnd()-.5)*51,z=(rnd()-.5)*42;if((Math.abs(x-3)<2.5||Math.abs(z-5)<2.3)&&rnd()<.8)continue;counts.grassPatches++;for(let k=0;k<3;k++){const h=.26+rnd()*.34;const o=mesh(grassGeo,mat('grass'),x+(rnd()-.5)*.3,h/2,z+(rnd()-.5)*.3,.07,h,.06);o.rotation.z=(rnd()-.5)*.45;o.castShadow=false;}
  if(i%2===0){counts.flowers++;const h=.36+rnd()*.12;pipe(town,[x,0,z],[x,h,z],.014,'grass');for(let k=0;k<5;k++){const a=k*Math.PI*2/5;const o=mesh(petalGeo,mat(i%4?'pink-flower':'white-flower',i%4?0xf0b4bf:0xf8ecd8),x+Math.cos(a)*.12,h,z+Math.sin(a)*.12,.12,.04,.085);o.castShadow=false;}mesh(petalGeo,mat('flower-heart',0xe0b252),x,h+.015,z,.052,.045,.052).castShadow=false;}
 }
 function roof(g,y,w,d,color){const r=box(0,y,0,w,.17,d,color,g);r.rotation.z=-.06+rnd()*.12;for(let i=0;i<Math.ceil(w/.34);i++){const o=box(-w/2+i*.34,y+.12,0,.045,.06,d-.04,color==='tin'?'tinDark':'darkRust',g);o.rotation.z=r.rotation.z;}for(let k=0;k<4;k++){const o=box((rnd()-.5)*w*.8,y+.14,(rnd()-.5)*d*.8,.18+rnd()*.55,.025,.25+rnd()*.65,'darkRust',g);o.rotation.z=r.rotation.z;}}
 function shack(x,z,w,d,h,angle,wood=false){counts.buildings++;const g=group(x,z,angle),raised=.2+rnd()*.55;box(0,raised/2,0,w+.25,raised,d+.25,'steel',g);
  box(0,raised+h/2,0,w,h,d,wood?'wood':'tin',g);for(let i=0;i<Math.floor(w/.38);i++)box(-w/2+.15+i*.38,raised+h/2,d/2+.025,.025,h,.045,wood?'woodDark':'tinDark',g);
  for(let i=0;i<Math.floor(d/.45);i++)box(w/2+.023,raised+h/2,-d/2+.16+i*.45,.045,h,.025,wood?'woodDark':'tinDark',g);
  roof(g,raised+h+.05,w+.38,d+.4,wood?'darkRust':rnd()>.5?'rust':'tin');
  box(-w*.16,raised+.9,d/2+.035,.68,1.8,.08,'woodDark',g);box(-w*.16,raised+1.75,d/2+.095,.82,.1,.12,'cream',g);box(-w*.16-.38,raised+.9,d/2+.09,.09,1.8,.11,'cream',g);box(-w*.16+.38,raised+.9,d/2+.09,.09,1.8,.11,'cream',g);
  for(const side of [-1,1]){box(side*w*.31,raised+h*.61,d/2+.04,.64,.58,.08,'glass',g);box(side*w*.31,raised+h*.61,d/2+.1,.05,.62,.05,'cream',g);box(side*w*.31,raised+h*.61,d/2+.1,.69,.05,.05,'cream',g);}
  box(0,raised-.025,d/2+.25,1.3,.18,.75,'wood',g);
  if(h>3){box(w*.31,raised+h-.4,0,.7,.8,d+.4,'rust',g);pipe(g,[w*.55,0,d*.3],[w*.55,raised+h,d*.3],.055,'iron');for(let k=0;k<8;k++)pipe(g,[w*.45,k*.4,d*.3],[w*.63,k*.4,d*.3],.035,'cream');}
  if(h>=3.8){box(-w*.1,raised+h+.69,-d*.06,w*.49,1.18,d*.63,wood?'wood':'tin',g);roof(g,raised+h+1.3,w*.58,d*.7,wood?'darkRust':'rust');box(-w*.1,raised+h+.78,d*.27,.5,.46,.035,'glass',g);box(-w*.1,raised+h+.78,d*.3,.045,.5,.025,'cream',g);}
  if(wood){for(let k=0;k<4;k++){const plank=box((rnd()-.5)*w*.7,raised+h*.4,d/2+.12,.8,.13,.08,'cream',g);plank.rotation.z=(rnd()-.5)*.65;}}
  return g;
 }
 const lots=[[-12,-10,4.4,3.1,3.8,.10,true],[-16,-4,3.6,3.2,2.3,.04,false],[-12,2,4.3,3.2,3.0,-.07,true],[-13,10,4.2,3.5,4.0,-.1,false],[-6,12,3.4,3,2.2,.07,true],[-6,-15,3.8,3.2,2.5,.05,false],[0,-15,5,3.5,4.5,0,false],[7,-14,4.6,3.5,3.4,-.10,true],[13,-10,4.4,3.1,3.9,-.08,false],[14,-3,3.7,3.7,2.5,.04,true],[10,1,3.8,3,2.2,-.02,false],[14,9,4.5,3.3,3.8,-.04,true],[-19,14,3.4,3.4,1.9,.1,false],[9,14,3.4,3,2.0,.08,false],[-19,-13,3.3,3.3,2.2,-.18,true]];
 const houses=lots.map(args=>shack(...args));
 // Four industrial stacks and a huge copper gear define the silhouette of town.
 const smoke=[];
 for(const [i,x,z,h,r] of [[0,-5,-7,12.5,.65],[1,-1.8,-8,15,.72],[2,2.8,-7,11,.55],[3,6,-6,9.2,.48]]){counts.chimneys++;box(x,.35,z,2.2,.7,2.2,'woodDark');cylinder(x,h/2,z,r,h,'iron',town,14);for(let k=0;k<6;k++)cylinder(x,1+k*(h-1.3)/5,z,r+.06,.18,k%2?'rust':'steel',town,14);cylinder(x,h+.15,z,r+.14,.4,'darkRust');
  for(let k=0;k<5;k++){const material=new THREE.MeshStandardMaterial({color:0xe9ddc6,transparent:true,opacity:.14,roughness:1,depthWrite:false});const p=mesh(ballGeo,material,x+.15*k,h+1+k*.8,z+.2*k,.65+k*.16,.52+k*.18,.7+k*.15);p.castShadow=false;p.userData.dynamic=true;smoke.push({mesh:p,x,z,y:h+1,age:k/5,material});}
 }
 const gear=new THREE.Group();gear.position.set(0,7.8,-.4);gear.rotation.y=Math.PI/4;gear.userData.dynamic=true;town.add(gear);
 const outline=new THREE.Shape();const teeth=24,r1=4.5,r2=5.1;for(let i=0;i<teeth*4;i++){const a=i/(teeth*4)*Math.PI*2,rr=i%4===1||i%4===2?r2:r1;const x=Math.cos(a)*rr,y=Math.sin(a)*rr;i?outline.lineTo(x,y):outline.moveTo(x,y);}outline.closePath();const hole=new THREE.Path();hole.absarc(0,0,2.7,0,Math.PI*2,true);outline.holes.push(hole);
 const gearGeo=new THREE.ExtrudeGeometry(outline,{depth:.62,bevelEnabled:true,bevelSize:.08,bevelThickness:.07,bevelSegments:1,steps:1,curveSegments:48});geometries.set('gear',gearGeo);mesh(gearGeo,mat('gold'),0,0,-.31,1,1,1,gear);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;const spoke=box(Math.cos(a)*1.4,Math.sin(a)*1.4,0,2.5,.55,.65,'darkRust',gear);spoke.rotation.z=a;cylinder(Math.cos(a)*3.3,Math.sin(a)*3.3,.39,.17,.12,'iron',gear,10).rotation.x=Math.PI/2;}
 const axle=cylinder(0,0,.02,.65,1.4,'tin',gear,16);axle.rotation.x=Math.PI/2;gear.rotation.z=.16;
 for(const x of [-4.3,4.3]){box(x,3.8,-.8,.55,7.6,.75,'iron');box(x,1.4,-.8,1.1,2.8,1.2,'rust');}pipe(town,[-4.3,6,-.8],[4.3,6,-.8],.22,'steel');
 pipe(town,[-5,2,-7],[-5,2,-3],.3,'rust');pipe(town,[-5,2,-3],[-2,2,-3],.3,'rust');pipe(town,[2.8,3,-7],[7.8,3,-7],.26,'steel');
 function vehicle(x,z,angle=0,bus=false){bus?counts.buses++:counts.cars++;const g=group(x,z,angle),length=bus?6.5:3.6,width=bus?2.25:1.8;const color=mat('vehicle-'+Math.floor(rnd()*4),[0xad7858,0x6e9b95,0xc4a65b,0xb86142][Math.floor(rnd()*4)]);
  box(0,.72,0,width,.72,length,color,g);box(0,.25,0,width*.86,.24,length*.92,'iron',g);const cab=box(0,bus?1.55:1.25,bus?0:-.2,width*.86,bus?1.12:.6,bus?length*.88:1.7,color,g);cab.rotation.z=bus?0:(rnd()-.5)*.09;
  const pane=mat('vehicle-glass',0x507879);box(0,bus?1.69:1.37,bus?length*.44:.65,width*.74,bus?.56:.4,.035,pane,g);
  for(const side of [-1,1]){const n=bus?5:2;for(let i=0;i<n;i++)box(side*(width*.44+.012),bus?1.73:1.38,(i-(n-1)/2)*(bus?1:.73),.035,bus?.55:.38,bus?.62:.6,pane,g);for(const zz of [-length*.31,length*.31]){const wheel=cylinder(side*width*.5,.42,zz,bus?.39:.33,.2,'iron',g,10);wheel.rotation.z=Math.PI/2;cylinder(side*(width*.55),.42,zz,bus?.19:.15,.045,'rust',g,10).rotation.z=Math.PI/2;}}
  for(let i=0;i<4;i++){const p=box((rnd()-.5)*width*.7,bus?2.13:1.58,(rnd()-.5)*(bus?length*.7:1.2),.18+rnd()*.32,.025,.22+rnd()*.5,'darkRust',g);p.rotation.y=rnd();}
  if(!bus&&rnd()<.35){const hood=box(0,1.06,length*.34,width*.9,.12,.85,'darkRust',g);hood.rotation.x=-.45;}else if(!bus)box(0,1.04,length*.36,width*.85,.1,.9,color,g);
  for(const xx of [-.58,.58])box(xx,.83,length/2+.015,.25,.17,.05,'cream',g);return g;
 }
 for(let i=0;i<9;i++)vehicle(-18+i*4.3+(rnd()-.5)*1.3,18+(rnd()-.5)*2.6,(rnd()-.5)*1.1);
 for(let i=0;i<7;i++){vehicle(-19.4+(rnd()-.5)*1.4,-14+i*4.1+(rnd()-.5)*.8,Math.PI/2+(rnd()-.5)*.8);vehicle(19.8+(rnd()-.5)*1.3,-13+i*4.3+(rnd()-.5)*.8,Math.PI/2+(rnd()-.5)*.7);}
 vehicle(-21,3,.55);vehicle(21,15,Math.PI/2,true);vehicle(-18,19,.1,true);vehicle(18,-16,Math.PI/2,true);
 function tank(x,z,angle){counts.tanks++;const g=group(x,z,angle);box(0,.35,0,1.7,.45,4.9,'iron',g);const body=cylinder(0,1.5,0,1.1,4.6,'cream',g,16);body.rotation.x=Math.PI/2;for(const zz of [-1.65,1.65]){const ring=cylinder(0,1.5,zz,1.13,.2,'rust',g,16);ring.rotation.x=Math.PI/2;}for(const xx of [-.6,.6])box(xx,.6,0,.17,.7,3.8,'darkRust',g);cylinder(0,2.68,0,.28,.16,'iron',g);pipe(g,[0,2.7,0],[0,3.15,0],.06,'rust');}
 for(const args of [[-22,-18,.1],[22,-5,Math.PI/2],[10,21,Math.PI/2],[-21,9,-.2],[17,15,.3]])tank(...args);
 function container(x,z,angle,color,stack=0){counts.containers++;const g=group(x,z,angle);g.position.y=stack;box(0,1.16,0,2.5,2.3,5.4,color,g);for(let i=0;i<13;i++)for(const side of [-1,1])box(side*1.27,1.15,-2.6+i*.42,.065,2.15,.065,'darkRust',g);for(const side of [-1,1])box(side*.64,1.15,2.74,1.18,2.18,.09,color,g);pipe(g,[-.8,.25,2.8],[-.8,2.04,2.8],.04,'cream');pipe(g,[.8,.25,2.8],[.8,2.04,2.8],.04,'cream');}
 container(-17,7,.07,'tin');container(-17,7,.07,'rust',2.3);container(17,6,Math.PI/2,'rust');container(13,-17,.06,'tin');container(-14,-17,Math.PI/2,'cream');
 for(let i=0;i<36;i++){const x=(rnd()-.5)*42,z=(rnd()-.5)*38;if(Math.abs(x)<5&&Math.abs(z)<9)continue;cylinder(x,.43,z,.31,.86,rnd()>.5?'rust':'gold',town,10);cylinder(x,.87,z,.31,.035,'iron',town,10);for(const y of [.23,.64])cylinder(x,y,z,.325,.055,'darkRust',town,10);}
 for(let i=0;i<24;i++){const x=(rnd()-.5)*44,z=(rnd()-.5)*36;if(Math.abs(x)<7&&Math.abs(z)<7)continue;const g=group(x,z,rnd()*.5);box(0,.33,0,.75,.66,.75,'wood',g);for(const zz of [-.38,.38]){const slat=box(0,.33,zz,.76,.065,.04,'woodDark',g);slat.rotation.z=.7;}}
 function fence(x,z,length,angle){const g=group(x,z,angle);for(let i=0;i<=length;i++){if(i===3||i===5)continue;box(i-length/2,.64,0,.12,1.28,.14,'woodDark',g);if(i<length&&i!==2){for(const y of [.48,.91]){const board=box(i+.5-length/2,y,.04,.95,.13,.07,'wood',g);board.rotation.z=(rnd()-.5)*.12;}}}}
 fence(-9,16,8,.03);fence(11,-17,7,-.02);fence(-17,-8,5,Math.PI/2);fence(16,12,6,-.08);fence(21,1,4,Math.PI/2);
 function tent(x,z,angle,color){const g=group(x,z,angle);box(0,.08,0,3.6,.16,2.8,'woodDark',g);const vertices=new Float32Array([-1.8,0,-1.4,0,2.0,-1.4,1.8,0,-1.4,-1.8,0,1.4,1.8,0,1.4,0,2.0,1.4]);const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(vertices,3));geometry.setIndex([0,1,2,3,4,5,0,3,5,0,5,1,1,5,4,1,4,2]);geometry.computeVertexNormals();geometry.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(12).fill(0),2));geometries.set('tent'+x,geometry);mesh(geometry,mat(color),0,.08,0,1,1,1,g);for(const x of [-1.65,1.65])pipe(g,[x,0,1.6],[x,1.0,1.1],.04,'iron');box(0,.67,1.415,.75,1.25,.018,'woodDark',g);}
 tent(-7,8,.06,'tin');tent(8,8,-.1,'rust');tent(-22,-2,Math.PI/2,'cream');
 const textures=[];
 function signTexture(text){const c=document.createElement('canvas');c.width=384;c.height=160;const ctx=c.getContext('2d');ctx.clearRect(0,0,384,160);ctx.font='bold 58px Microsoft YaHei, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#efdab3';ctx.fillText(text,192,79);ctx.strokeStyle='#8a6447';for(let i=0;i<22;i++){ctx.globalAlpha=.25;ctx.beginPath();ctx.moveTo(rnd()*384,rnd()*160);ctx.lineTo(rnd()*384,rnd()*160);ctx.stroke();}ctx.globalAlpha=1;const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;textures.push(texture);return texture;}
 const boardGeo=geo('boardplane',()=>new THREE.PlaneGeometry(1,1));
 const signs=[[-4,7,'集市'],[5,12,'水站'],[-10,-4,'修车铺'],[12,3,'旅店'],[-5,-10,'齿轮厂'],[17,11,'加油'],[-17,12,'旧营地'],[9,-11,'仓库']];
 for(const [x,z,text] of signs){counts.signs++;const g=group(x,z,Math.PI/4);box(0,1.25,0,.13,2.5,.13,'woodDark',g);for(const yy of [2.1,2.43])box((rnd()-.5)*.12,yy,.06,2.1,.31,.14,'wood',g);const material=new THREE.MeshStandardMaterial({map:signTexture(text),transparent:true,alphaTest:.06,roughness:1});mesh(boardGeo,material,0,2.28,.14,1.8,.75,1,g).castShadow=false;for(const xx of [-.81,.81])cylinder(xx,2.28,.153,.04,.025,'iron',g,6).rotation.x=Math.PI/2;}
 function graffiti(g,w,d,h,index){counts.graffiti++;const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d');ctx.strokeStyle=index%2?'#efbc70':'#87cbb5';ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(25,92);ctx.lineTo(68,35);ctx.lineTo(89,89);ctx.lineTo(136,28);ctx.lineTo(165,90);ctx.lineTo(222,44);ctx.stroke();ctx.strokeStyle='#f2d0b0';ctx.lineWidth=4;ctx.strokeRect(16,16,224,98);for(let k=0;k<26;k++){ctx.clearRect(rnd()*240,rnd()*125,2+rnd()*5,2+rnd()*3);}const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;textures.push(texture);const m=new THREE.MeshStandardMaterial({map:texture,transparent:true,alphaTest:.03,roughness:1});const p=mesh(boardGeo,m,w*.2,h*.48+.55,d/2+.07,1.6,.8,1,g);p.castShadow=false;}
 [0,2,3,8,9,11].forEach(i=>graffiti(houses[i],lots[i][2],lots[i][3],lots[i][4],i));
 // Faceted perimeter cliffs are higher at the back and open toward the viewer.
 const rockMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,flatShading:true});materials.set('cliff',rockMat);const rockGeo=new THREE.IcosahedronGeometry(1,1);const positions=rockGeo.getAttribute('position'),rockColors=[];for(let i=0;i<positions.count;i+=3){const color=new THREE.Color([0xbda17a,0xc9b086,0xad9069,0xd0b58a,0xb39973][Math.floor(rnd()*5)]);for(let k=0;k<3;k++)rockColors.push(color.r,color.g,color.b);}rockGeo.setAttribute('color',new THREE.Float32BufferAttribute(rockColors,3));geometries.set('cliff',rockGeo);
 for(let i=0;i<11;i++){const x=-28+i*5.4;for(const z of [-25,25]){const h=z<0?5+rnd()*4:(Math.abs(x)<12?1.3+rnd():2.8+rnd()*2);counts.cliffRocks++;const o=mesh(rockGeo,rockMat,x,h*.45,z+(rnd()-.5)*1.5,3.5+rnd()*1.6,h*.63,3.5+rnd()*1.3);o.rotation.y=rnd()*.8;}}
 for(let i=0;i<8;i++)for(const x of [-29,29]){const z=-20+i*5.6,h=3.8+rnd()*4;counts.cliffRocks++;mesh(rockGeo,rockMat,x,h*.44,z,3.7,h*.66,4.1).rotation.y=rnd()*.6;}
 // Static meshes are merged by material and shadow policy to keep interaction light.
 town.updateMatrixWorld(true);const buckets=new Map(),staticMeshes=[];
 function collect(o,dynamic=false){dynamic=dynamic||!!o.userData.dynamic;if(o.isMesh&&!dynamic){const key=o.material.uuid+':'+o.castShadow+':'+o.receiveShadow;if(!buckets.has(key))buckets.set(key,{material:o.material,cast:o.castShadow,receive:o.receiveShadow,geos:[]});const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);buckets.get(key).geos.push(g);staticMeshes.push(o);}for(const child of [...o.children])collect(child,dynamic);}
 collect(town);const staticGroup=new THREE.Group();scene.add(staticGroup);for(const b of buckets.values()){const merged=mergeGeometries(b.geos,false);if(!merged)throw Error('Geometry batch mismatch');const o=new THREE.Mesh(merged,b.material);o.castShadow=b.cast;o.receiveShadow=b.receive;staticGroup.add(o);for(const g of b.geos)g.dispose();}for(const o of staticMeshes)o.removeFromParent();
 const originalRotation=gear.rotation.z;
 function update(time,enabled){gear.rotation.z=originalRotation+(enabled?time*.085:0);for(const p of smoke){const age=enabled?(p.age+time*.075)%1:p.age;p.mesh.position.set(p.x+age*.7,p.y+age*4,p.z+age*.7);p.material.color.setHex(0xcbd0c4);p.material.opacity=(1-age)*.28;}}
 update(0,false);
 return {counts,gear,update,meshBatches:staticGroup.children.length,dispose(){scene.remove(town,staticGroup);for(const g of geometries.values())g.dispose();for(const o of staticGroup.children)o.geometry.dispose();for(const m of materials.values())m.dispose();for(const t of textures)t.dispose();for(const p of smoke)p.material.dispose();}};
}
