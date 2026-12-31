import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createTown } from './world.js';

const canvas=document.getElementById('world'),frame=document.getElementById('frame'),loading=document.getElementById('loading');
try{
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.94;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xefdbb8);scene.fog=new THREE.Fog(0xefdbb8,94,170);
 const camera=new THREE.OrthographicCamera(-40,40,22.5,-22.5,.1,250);const target=new THREE.Vector3(0,2,0);camera.position.set(52,54,52);camera.lookAt(target);
 const controls=new OrbitControls(camera,canvas);controls.target.copy(target);controls.enableDamping=true;controls.dampingFactor=.10;controls.minZoom=.65;controls.maxZoom=3.2;controls.minPolarAngle=Math.PI/8;controls.maxPolarAngle=Math.PI/3;controls.maxTargetRadius=25;
 scene.add(new THREE.HemisphereLight(0xf3f1df,0x8f9874,1.8));const sun=new THREE.DirectionalLight(0xffdfa6,2.7);sun.position.set(-30,48,27);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-42;sun.shadow.camera.right=42;sun.shadow.camera.top=42;sun.shadow.camera.bottom=-42;sun.shadow.camera.near=1;sun.shadow.camera.far=135;sun.shadow.bias=-.00015;sun.shadow.normalBias=.04;sun.shadow.radius=4;scene.add(sun);sun.target.position.set(0,0,0);scene.add(sun.target);
 const town=createTown(scene),timer=new THREE.Timer();timer.connect(document);let dirty=true,motion=false,time=0,ready=false,renderedFrames=0,width=1,height=1,mode='isometric';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function resize(){const r=frame.getBoundingClientRect();width=Math.max(1,Math.round(r.width));height=Math.max(1,Math.round(r.height));renderer.setSize(width,height,false);const aspect=width/height,half=25;camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();dirty=true;}
 const observer=new ResizeObserver(resize);observer.observe(frame);resize();controls.addEventListener('change',()=>{dirty=true;});
 function setView(aerial=false){controls.target.copy(target);camera.zoom=1;camera.position.set(aerial?40:52,aerial?83:54,aerial?40:52);camera.updateProjectionMatrix();camera.lookAt(target);controls.update();mode=aerial?'aerial':'isometric';dirty=true;}
 document.getElementById('reset').onclick=()=>setView(false);document.getElementById('aerial').onclick=()=>setView(true);document.getElementById('motion').onclick=()=>{motion=!motion;document.getElementById('motion').textContent=motion?'停止装置':'启动装置';dirty=true;};
 function exportImage(){const oldRatio=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setSize(1920,1080,false);renderer.render(scene,camera);const data=canvas.toDataURL('image/png');renderer.setPixelRatio(oldRatio);resize();renderer.render(scene,camera);const link=document.createElement('a');link.download='rusthaven-1920x1080.png';link.href=data;link.click();dirty=true;}
 document.getElementById('export').onclick=exportImage;
 renderer.setAnimationLoop(()=>{timer.update();const dt=Math.min(.05,Math.max(0,timer.getDelta()));const changed=controls.update();if(motion&&!reduced)time+=dt;town.update(time,time>0&&!reduced);if(dirty||changed||motion){renderer.render(scene,camera);renderedFrames++;dirty=false;if(!ready){ready=true;loading.hidden=true;}}});
 canvas.addEventListener('webglcontextrestored',()=>{dirty=true;});
 window.render_game_to_text=()=>JSON.stringify({version:'0.1.0',ready,aspect:width/height,canvas:[canvas.width,canvas.height],cameraType:camera.type,cameraPosition:camera.position.toArray(),target:controls.target.toArray(),zoom:camera.zoom,mode,motion,reducedMotion:reduced,gearAngle:town.gear.rotation.z,frames:renderedFrames,counts:town.counts,batches:town.meshBatches,shadowMap:renderer.shadowMap.enabled,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,three:THREE.REVISION});
 addEventListener('pagehide',()=>{renderer.setAnimationLoop(null);observer.disconnect();controls.dispose();timer.dispose();town.dispose();renderer.dispose();},{once:true});
}catch(error){loading.hidden=false;loading.textContent='场景未能启动：'+error.message;console.error(error);}
