import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas=document.querySelector('#world');
const scene=new THREE.Scene();
scene.background=new THREE.Color('#a9bd84');
scene.fog=new THREE.FogExp2('#a9bd84',.0095);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,240);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
scene.add(new THREE.HemisphereLight('#e4f0ce','#4b5c34',2.05));
const sun=new THREE.DirectionalLight('#fff0c8',3.1);sun.position.set(-30,60,-25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-75;sun.shadow.camera.right=75;sun.shadow.camera.top=75;sun.shadow.camera.bottom=-75;sun.shadow.bias=-.0002;scene.add(sun);
const fill=new THREE.DirectionalLight('#b8d5be',.65);fill.position.set(45,28,30);scene.add(fill);
const mat=(color,rough=.9)=>new THREE.MeshStandardMaterial({color,roughness:rough});
const groundMat=mat('#758c4c');
const ground=new THREE.Mesh(new THREE.PlaneGeometry(230,230),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const rand=(()=>{let s=79123;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const resources=[],ponds=[],camps=[],decor=[];
const treeMats=[mat('#49663a'),mat('#5e7540'),mat('#758246'),mat('#526c3d')],trunkMat=mat('#76583c'),rockMat=mat('#777c61'),grassMat=mat('#94a35c');
function mesh(geo,material,parent=scene){const m=new THREE.Mesh(geo,material);parent.add(m);m.castShadow=true;m.receiveShadow=true;return m}
function addTree(x,z,apple=false,scale=1){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);scene.add(g);
  const trunk=mesh(new THREE.CylinderGeometry(.2,.34,2.4,7),trunkMat,g);trunk.position.y=1.2;
  if(apple){
    const crown=mesh(new THREE.SphereGeometry(1.38,9,7),mat('#547b42'),g);crown.position.y=2.7;crown.scale.set(1.05,.88,1);
    for(let i=0;i<7;i++){const a=i*2.4, r=.72+rand()*.28;const appleMesh=mesh(new THREE.SphereGeometry(.105,8,7),mat(i%3?'#d64e37':'#e76643',.48),g);appleMesh.position.set(Math.cos(a)*r,2.25+rand()*1.08,Math.sin(a)*r);appleMesh.castShadow=false;}
  }else{
    const crown=mesh(new THREE.ConeGeometry(1.38,2.65,7),treeMats[Math.floor(rand()*treeMats.length)],g);crown.position.y=3.25;
    const crown2=mesh(new THREE.ConeGeometry(1.05,2.15,7),treeMats[Math.floor(rand()*treeMats.length)],g);crown2.position.y=4.05;
  }
  decor.push({x,z,r:1.05*scale,kind:'tree'});return g;
}
function addChoppableTree(x,z,scale=1){const g=addTree(x,z,false,scale);resources.push({type:'tree',x,z,available:true,group:g});return g}
function addBush(x,z){
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const bush=mesh(new THREE.IcosahedronGeometry(.66,1),mat('#536d3a'),g);bush.position.y=.48;bush.scale.set(1.2,.8,.9);
  for(let i=0;i<8;i++){const a=i*2.4,r=.35+rand()*.2;const berry=mesh(new THREE.SphereGeometry(.075,7,6),mat(i%2?'#b94c3e':'#d06946',.48),g);berry.position.set(Math.cos(a)*r,.48+rand()*.44,Math.sin(a)*r);berry.castShadow=false;}
  resources.push({type:'berry',x,z,available:true,group:g});return g;
}
function addAppleTree(x,z){const g=addTree(x,z,true,.9+rand()*.2);resources.push({type:'apple',x,z,available:true,group:g});}
function addRock(x,z,s=1){const r=mesh(new THREE.DodecahedronGeometry(.8,0),rockMat);r.position.set(x,.47*s,z);r.scale.set(s*1.1,s*.72,s);r.rotation.set(rand(),rand()*3,rand());decor.push({x,z,r:.78*s,kind:'rock'});}
function addGrass(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);for(let i=0;i<3;i++){const blade=mesh(new THREE.ConeGeometry(.075,.52,4),grassMat,g);blade.position.set((rand()-.5)*.24,.25,(rand()-.5)*.24);blade.rotation.z=(rand()-.5)*.4;blade.castShadow=false;} }

const pondPoints=[[-25,-22],[25,-23],[-30,20],[28,22],[0,39]];
function addPond(x,z,index){
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const bank=mesh(new THREE.CylinderGeometry(5.15,5.25,.25,40),mat('#9a966c'),g);bank.position.y=.02;bank.scale.z=.82;
  const waterMat=new THREE.MeshStandardMaterial({color:'#69b8b2',roughness:.2,metalness:.12,transparent:true,opacity:.91});
  const water=mesh(new THREE.CircleGeometry(4.65,40),waterMat,g);water.rotation.x=-Math.PI/2;water.position.y=.18;water.scale.y=.82;water.castShadow=false;
  const glint=new THREE.Mesh(new THREE.CircleGeometry(1.1,24),new THREE.MeshBasicMaterial({color:'#d2e7ca',transparent:true,opacity:.19}));glint.rotation.x=-Math.PI/2;glint.position.set(-1.3,.195,-.5);glint.scale.set(1.8,.33,1);g.add(glint);
  for(let i=0;i<10;i++){let a=rand()*Math.PI*2,r=4.85+rand()*.45;let reed=mesh(new THREE.ConeGeometry(.06,.68,4),mat('#84934b'),g);reed.position.set(Math.cos(a)*r,.33,Math.sin(a)*r*.82);reed.rotation.z=(rand()-.5)*.35;}
  ponds.push({x,z,r:4.7,water,glint,index});
}
pondPoints.forEach((p,i)=>addPond(...p,i));
const campPoints=[[0,-34],[32,-10],[19,31],[-24,29],[-34,-7]];
const canvasMat=mat('#c5ad78'),canvasDark=mat('#967f59'),poleMat=mat('#594a35');
function addCamp(x,z,index){
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const clearing=mesh(new THREE.CylinderGeometry(5.1,5.1,.12,32),mat('#9c9566'),g);clearing.position.y=.01;clearing.scale.z=.8;
  const tent=new THREE.Group();tent.position.set(.5,.12,0);tent.rotation.y=-.18;g.add(tent);
  // Two canvas slopes and a triangular rear panel form a simple expedition tent.
  const sideA=mesh(new THREE.BufferGeometry(),canvasMat,tent);
  sideA.geometry.setAttribute('position',new THREE.Float32BufferAttribute([-1.65,0,1.22,0,1.58,1.22,0,0,-1.22,-1.65,0,1.22,0,0,-1.22,0,1.58,1.22],3));sideA.geometry.computeVertexNormals();sideA.material.side=THREE.DoubleSide;
  const sideB=mesh(new THREE.BufferGeometry(),canvasDark,tent);sideB.geometry.setAttribute('position',new THREE.Float32BufferAttribute([1.65,0,1.22,0,1.58,1.22,0,0,-1.22,1.65,0,1.22,0,0,-1.22,0,1.58,1.22],3));sideB.geometry.computeVertexNormals();sideB.material.side=THREE.DoubleSide;
  const back=mesh(new THREE.BufferGeometry(),canvasMat,tent);back.geometry.setAttribute('position',new THREE.Float32BufferAttribute([-1.65,0,-1.22,1.65,0,-1.22,0,1.58,-1.22],3));back.geometry.computeVertexNormals();back.material.side=THREE.DoubleSide;
  const pole=mesh(new THREE.CylinderGeometry(.045,.045,1.85,6),poleMat,tent);pole.position.y=.88;pole.rotation.z=Math.PI/2;
  const awning=mesh(new THREE.BufferGeometry(),canvasMat,tent);awning.geometry.setAttribute('position',new THREE.Float32BufferAttribute([-1.65,0,1.22,0,1.58,1.22,0,0,1.22],3));awning.geometry.computeVertexNormals();awning.material.side=THREE.DoubleSide;
  const fireRing=mesh(new THREE.CylinderGeometry(.62,.72,.16,12),rockMat,g);fireRing.position.set(-2.2,.1,1.9);
  for(let i=0;i<3;i++){const log=mesh(new THREE.CylinderGeometry(.09,.09,.75,6),trunkMat,g);log.position.set(-2.2,.25,1.9);log.rotation.z=Math.PI/2;log.rotation.y=i*Math.PI/3;}
  const ember=new THREE.PointLight('#f18b48',0,8);ember.position.set(-2.2,.7,1.9);g.add(ember);
  const marker=mesh(new THREE.CylinderGeometry(.12,.12,.08,16),mat('#e7c889'),g);marker.position.set(0,.35,-2.4);
  camps.push({x,z,index,group:g,ember});
}
campPoints.forEach((p,i)=>addCamp(...p,i));

// A loose, hand-seeded scattering keeps clear paths around the five water holes and camps.
for(let i=0;i<78;i++){
  const a=rand()*Math.PI*2,r=12+rand()*68,x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.abs(x)>83||Math.abs(z)>83)continue;
  if(pondPoints.some(([px,pz])=>Math.hypot(x-px,z-pz)<8.7)||campPoints.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<7))continue;
  if(i%4===0)addAppleTree(x,z);else {const scale=.72+rand()*.65;addChoppableTree(x,z,scale)}
}
for(let i=0;i<31;i++){
  const a=rand()*Math.PI*2,r=10+rand()*57,x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(pondPoints.some(([px,pz])=>Math.hypot(x-px,z-pz)<8)||campPoints.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<5))continue;
  if(i%3===0)addRock(x,z,.65+rand()*.8);else addBush(x,z);
}
for(let i=0;i<270;i++){const a=rand()*Math.PI*2,r=8+rand()*72;addGrass(Math.cos(a)*r,Math.sin(a)*r)}

// Small reserve boundary posts make the playable clearing legible from the camera.
for(let i=0;i<32;i++){const a=i/32*Math.PI*2,x=Math.cos(a)*84,z=Math.sin(a)*84;const post=mesh(new THREE.CylinderGeometry(.13,.18,1.15,6),trunkMat);post.position.set(x,.55,z);}

const player=new THREE.Group();scene.add(player);
const skin=mat('#d7aa7c'),shirt=mat('#b47743'),pants=mat('#454c3c'),bootMat=mat('#514637'),packMat=mat('#7d5d38');
const torso=mesh(new THREE.CapsuleGeometry(.37,.58,4,8),shirt,player);torso.position.y=1.1;torso.castShadow=true;
const head=mesh(new THREE.SphereGeometry(.26,12,10),skin,player);head.position.set(0,1.72,.02);
const hat=mesh(new THREE.CylinderGeometry(.33,.31,.12,12),mat('#d6bd80'),player);hat.position.y=1.96;
const crown=mesh(new THREE.CylinderGeometry(.19,.22,.21,10),mat('#c5a96f'),player);crown.position.y=2.1;
const pack=mesh(new THREE.BoxGeometry(.48,.53,.23),packMat,player);pack.position.set(0,1.14,-.38);
const legs=[];for(const x of [-.16,.16]){const leg=mesh(new THREE.CapsuleGeometry(.13,.44,3,6),pants,player);leg.position.set(x,.48,0);legs.push(leg);const boot=mesh(new THREE.BoxGeometry(.25,.15,.35),bootMat,player);boot.position.set(x,.12,.08);}
const arms=[];for(const x of [-.48,.48]){const arm=mesh(new THREE.CapsuleGeometry(.12,.42,3,6),shirt,player);arm.position.set(x,1.13,0);arms.push(arm)}
player.position.set(0,0,-29);player.rotation.y=0;

const state={health:100,hunger:100,thirst:100,berries:0,apples:0,logs:0,day:1,time:0,survivedNights:0,ended:false,paused:false,walk:0,toastTimer:0};
const dayLength=78,nightStart=.55,nightEnd=.90;
const ui={health:document.querySelector('#health-value'),hunger:document.querySelector('#hunger-value'),thirst:document.querySelector('#thirst-value'),healthBar:document.querySelector('#health-meter'),hungerBar:document.querySelector('#hunger-meter'),thirstBar:document.querySelector('#thirst-meter'),day:document.querySelector('#day-label'),time:document.querySelector('#time-label'),progress:document.querySelector('#day-progress'),objective:document.querySelector('#objective-copy'),berries:document.querySelector('#berry-count'),apples:document.querySelector('#apple-count'),logs:document.querySelector('#log-count'),pack:document.querySelector('#pack-capacity'),prompt:document.querySelector('#interact-prompt'),promptCopy:document.querySelector('#prompt-copy'),toast:document.querySelector('#toast'),location:document.querySelector('#location-label'),nights:document.querySelector('#nights-left'),sun:document.querySelector('#weather-icon'),map:document.querySelector('#minimap'),loading:document.querySelector('#loading-cover')};
let nearest=null,nearestDist=Infinity;
function toast(text){ui.toast.textContent=text;ui.toast.classList.add('show');state.toastTimer=2.4}
function showEnd(win){state.ended=true;document.querySelector('#end-screen').hidden=false;document.querySelector('#end-icon').textContent=win?'✦':'✕';document.querySelector('#end-eyebrow').textContent=win?'EXPEDITION COMPLETE':'FIELD REPORT';document.querySelector('#end-title').textContent=win?'The wild is yours.':'Rescue team dispatched';document.querySelector('#end-copy').textContent=win?'Three sunrises, five camps and one remarkable journey. You made it through Wildhaven.':'You ran out of strength in the reserve. The rangers are bringing you back to base.'}
function setVital(name,value){state[name]=clamp(value,0,100)}
const keys=new Set();window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys.add(k);if(k==='e')interact();if(k==='f')eat('berry');if(k==='g')eat('apple');if(k==='escape')toggleHelp(false)});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
function isNight(){return state.time>=nightStart&&state.time<nightEnd}
function getClock(){const total=Math.floor(7*60+state.time*24*60);const h=Math.floor(total/60)%24,m=total%60;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`}
function nearestInteraction(){let best=null,d=Infinity;for(const r of resources){if(!r.available)continue;const n=Math.hypot(player.position.x-r.x,player.position.z-r.z);if(n<d){best={kind:r.type,ref:r,x:r.x,z:r.z};d=n}}
 for(const p of ponds){const n=Math.hypot(player.position.x-p.x,player.position.z-p.z);if(n<d){best={kind:'pond',ref:p,x:p.x,z:p.z};d=n}}
 for(const c of camps){const n=Math.hypot(player.position.x-c.x,player.position.z-c.z);if(n<d){best={kind:'camp',ref:c,x:c.x,z:c.z};d=n}}
 nearest=best;nearestDist=d;
 let copy='Explore the reserve';if(best&&d<4.2){if(best.kind==='berry')copy='Pick wild berries';else if(best.kind==='apple')copy='Gather red apples';else if(best.kind==='tree')copy='Chop tree · 2 logs';else if(best.kind==='pond')copy='Drink fresh water';else copy=isNight()?'Rest until sunrise':'Base camp · shelter';ui.prompt.classList.add('visible');ui.promptCopy.textContent=copy}else ui.prompt.classList.remove('visible');
}
function interact(){if(state.ended||state.paused)return;if(!nearest||nearestDist>4.2){toast('Nothing close by to use.');return}const target=nearest;
 if(target.kind==='berry'||target.kind==='apple'){
   if(state.berries+state.apples+state.logs>=8){toast('Your field pack is full. Eat something first.');return}
   target.ref.available=false;target.ref.group.visible=false;
   if(target.kind==='berry'){state.berries++;toast('Wild berries gathered · +1')}else{state.apples++;toast('Red apple gathered · +1')}
 }else if(target.kind==='pond'){setVital('thirst',state.thirst+48);toast('Cool water from the pond · hydration restored')}
 else if(isNight()){state.time=nightEnd+.01;state.health=Math.min(100,state.health+15);state.hunger=Math.max(0,state.hunger-3);state.thirst=Math.max(0,state.thirst-3);camps.forEach(c=>c.ember.intensity=0);state.survivedNights++;if(state.survivedNights>=3)showEnd(true);else toast('A safe night’s rest. Dawn is breaking.');}
 else{state.health=Math.min(100,state.health+8);toast('Base camp found · you feel safer here')}
}
function eat(kind){if(state.ended)return;const key=kind==='berry'?'berries':'apples';if(!state[key]){toast(`No ${kind==='berry'?'berries':'apples'} in your pack yet.`);return}state[key]--;setVital('hunger',state.hunger+(kind==='berry'?19:34));if(state.hunger>85&&state.health<100)state.health=Math.min(100,state.health+4);toast(kind==='berry'?'A handful of tart berries · hunger eased':'A crisp red apple · hunger eased')}

function movePlayer(dt){let x=0,z=0;if(keys.has('w')||keys.has('arrowup'))z-=1;if(keys.has('s')||keys.has('arrowdown'))z+=1;if(keys.has('a')||keys.has('arrowleft'))x-=1;if(keys.has('d')||keys.has('arrowright'))x+=1;
 if(virtualMove.forward)z-=1;if(virtualMove.back)z+=1;if(virtualMove.left)x-=1;if(virtualMove.right)x+=1;
 const moving=x!==0||z!==0;if(moving){const len=Math.hypot(x,z);x/=len;z/=len;const sprint=keys.has('shift')||virtualSprint;const speed=sprint?8.2:5.25;let nx=player.position.x+x*speed*dt,nz=player.position.z+z*speed*dt;
   // Gentle collision against props and a soft edge around the reserve.
   for(const d of decor){const dx=nx-d.x,dz=nz-d.z,dist=Math.hypot(dx,dz),min=d.r+.48;if(dist<min){const safe=dist||.01;nx=d.x+dx/safe*min;nz=d.z+dz/safe*min;}}
   player.position.x=clamp(nx,-87,87);player.position.z=clamp(nz,-87,87);player.rotation.y=Math.atan2(x,z);state.walk+=dt*(sprint?13:9);const swing=Math.sin(state.walk)*.38;legs[0].rotation.x=swing;legs[1].rotation.x=-swing;arms[0].rotation.x=-swing*.75;arms[1].rotation.x=swing*.75;torso.position.y=1.1+Math.abs(Math.sin(state.walk*2))*.045;
 }else{legs.forEach(l=>l.rotation.x*=.8);arms.forEach(a=>a.rotation.x*=.8);torso.position.y=1.1+Math.sin(performance.now()*.002)*.018}
}
const virtualMove={forward:false,back:false,left:false,right:false};let virtualSprint=false;
document.querySelectorAll('[data-move]').forEach(button=>{const direction=button.dataset.move;const down=e=>{e.preventDefault();virtualMove[direction]=true};const up=e=>{e.preventDefault();virtualMove[direction]=false};button.addEventListener('pointerdown',down);button.addEventListener('pointerup',up);button.addEventListener('pointerleave',up);button.addEventListener('pointercancel',up)});
const sprintButton=document.querySelector('#touch-sprint');sprintButton.addEventListener('pointerdown',e=>{e.preventDefault();virtualSprint=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>sprintButton.addEventListener(ev,()=>virtualSprint=false));
document.querySelector('#touch-interact').addEventListener('pointerdown',e=>{e.preventDefault();interact()});
document.querySelector('#eat-berries').addEventListener('click',()=>eat('berry'));document.querySelector('#eat-apples').addEventListener('click',()=>eat('apple'));
function toggleHelp(show){state.paused=show;document.querySelector('#help-modal').hidden=!show}
document.querySelector('#help-button').addEventListener('click',()=>toggleHelp(true));document.querySelector('#close-help').addEventListener('click',()=>toggleHelp(false));document.querySelector('#resume-button').addEventListener('click',()=>toggleHelp(false));
document.querySelector('#restart-button').addEventListener('click',()=>location.reload());

const mapCtx=ui.map.getContext('2d');
function drawMap(){const c=ui.map,w=c.width,h=c.height,scale=w/190;mapCtx.clearRect(0,0,w,h);mapCtx.fillStyle='#283c2b';mapCtx.beginPath();mapCtx.roundRect(2,2,w-4,h-4,17);mapCtx.fill();mapCtx.strokeStyle='#c1ca9a22';mapCtx.lineWidth=1;for(let i=1;i<5;i++){mapCtx.beginPath();mapCtx.arc(w/2,h/2,i*w*.105,0,Math.PI*2);mapCtx.stroke()}
 mapCtx.strokeStyle='#b9c68a66';mapCtx.setLineDash([3,5]);mapCtx.beginPath();mapCtx.arc(w/2,h/2,84*scale,0,Math.PI*2);mapCtx.stroke();mapCtx.setLineDash([]);
 for(const [x,z] of pondPoints){mapCtx.fillStyle='#83cbd0';mapCtx.beginPath();mapCtx.ellipse(w/2+x*scale,h/2+z*scale,5,4,0,0,Math.PI*2);mapCtx.fill()}
 for(const [x,z] of campPoints){mapCtx.fillStyle='#e2c482';mapCtx.beginPath();mapCtx.arc(w/2+x*scale,h/2+z*scale,3.8,0,Math.PI*2);mapCtx.fill();mapCtx.strokeStyle='#f0dfa966';mapCtx.lineWidth=1;mapCtx.stroke()}
 mapCtx.save();mapCtx.translate(w/2+player.position.x*scale,h/2+player.position.z*scale);mapCtx.rotate(player.rotation.y);mapCtx.fillStyle='#f6f1dc';mapCtx.beginPath();mapCtx.moveTo(0,-7);mapCtx.lineTo(5,5);mapCtx.lineTo(0,3);mapCtx.lineTo(-5,5);mapCtx.closePath();mapCtx.fill();mapCtx.restore();}
let elapsed=0,frame=0,last=performance.now();
function update(dt){if(state.ended)return;elapsed+=dt;if(state.toastTimer>0){state.toastTimer-=dt;if(state.toastTimer<=0)ui.toast.classList.remove('show')}
 if(!state.paused){movePlayer(dt);const previousTime=state.time;state.time+=dt/dayLength;if(previousTime<nightEnd&&state.time>=nightEnd&&previousTime>=nightStart){state.survivedNights++;if(state.survivedNights>=3)showEnd(true)}if(state.time>=1){state.time-=1;state.day++;}
  // Daily needs decline gently; an empty vital becomes a genuine survival risk.
  state.hunger=Math.max(0,state.hunger-dt*.17);state.thirst=Math.max(0,state.thirst-dt*.25);
  if(state.hunger<15||state.thirst<15)state.health=Math.max(0,state.health-dt*(state.thirst<15?.34:.22));
  const night=isNight(),safeCamp=camps.some(c=>Math.hypot(player.position.x-c.x,player.position.z-c.z)<5.4);
  if(night){if(safeCamp){state.health=Math.min(100,state.health+dt*.11);const camp=camps.find(c=>Math.hypot(player.position.x-c.x,player.position.z-c.z)<5.4);if(camp)camp.ember.intensity=1.5}
   else state.health=Math.max(0,state.health-dt*.27);
  }else camps.forEach(c=>c.ember.intensity=0);
  if(state.health<=0)showEnd(false);
 }
 const dayPhase=state.time;const night=isNight();const darkness=night?Math.min(clamp((dayPhase-nightStart)/.1,0,1),clamp((nightEnd-dayPhase)/.1,0,1)):0;
 const sky=new THREE.Color('#a9bd84').lerp(new THREE.Color('#17243a'),darkness*.84);scene.background.copy(sky);scene.fog.color.copy(sky);
 sun.intensity=3.1*(1-darkness*.84);fill.intensity=.65*(1-darkness*.6);sun.position.set(-30+Math.sin(dayPhase*Math.PI*2)*50,20+Math.max(0,Math.sin((dayPhase-.2)*Math.PI*2))*45,-25);sun.color.set(night?'#8799d0':'#fff0c8');
 camera.position.lerp(new THREE.Vector3(player.position.x,player.position.y+9.2,player.position.z+13.2),1-Math.pow(.001,dt));camera.lookAt(player.position.x,player.position.y+1.05,player.position.z);
 ponds.forEach((p,i)=>{p.water.material.color.set(night?'#397a88':'#69b8b2');p.glint.material.opacity=.13+.08*Math.sin(elapsed*1.5+i)});
 nearestInteraction();
 if(frame++%8===0){const pct=n=>Math.round(state[n]);ui.health.textContent=pct('health')+'%';ui.hunger.textContent=pct('hunger')+'%';ui.thirst.textContent=pct('thirst')+'%';ui.healthBar.style.width=state.health+'%';ui.hungerBar.style.width=state.hunger+'%';ui.thirstBar.style.width=state.thirst+'%';ui.berries.textContent=state.berries;ui.apples.textContent=state.apples;ui.logs.textContent=state.logs;ui.pack.textContent=`${state.berries+state.apples+state.logs} / 8`;ui.day.textContent=`DAY ${state.day}`;ui.time.textContent=`${night?'NIGHT':'DAYLIGHT'} · ${getClock()}`;ui.progress.style.width=(state.time*100)+'%';ui.nights.textContent=Math.max(0,3-state.survivedNights);ui.sun.textContent=night?'☾':'☀';ui.objective.textContent=night?(safeCamp?'Rest safely until dawn.':'Find a tent before the cold sets in.'):'Forage, drink and reach camp before dusk.';
  const campNear=camps.find(c=>Math.hypot(player.position.x-c.x,player.position.z-c.z)<5.5);ui.location.textContent=campNear?`BASE CAMP ${String(campNear.index+1).padStart(2,'0')}`:ponds.some(p=>Math.hypot(player.position.x-p.x,player.position.z-p.z)<7)?'FRESHWATER POND':night?'WILD · AFTER DARK':'OPEN SAVANNA';drawMap();}
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);renderer.render(scene,camera)}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))}
window.addEventListener('resize',resize);

camera.position.set(0,9,-16);camera.lookAt(player.position.x,1,player.position.z);drawMap();ui.loading.classList.add('done');requestAnimationFrame(animate);
