import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#game');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c8cf);
scene.fog = new THREE.FogExp2(0x9abf96, 0.006);
const camera = new THREE.PerspectiveCamera(52, innerWidth/innerHeight, .1, 500);

scene.add(new THREE.HemisphereLight(0xbfe2ef,0x6c7840,2));
const sun = new THREE.DirectionalLight(0xffe7bd,3.2);
sun.position.set(-60,90,35); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-90; sun.shadow.camera.right=90; sun.shadow.camera.top=90; sun.shadow.camera.bottom=-90;
scene.add(sun);

const ground = new THREE.Mesh(new THREE.CircleGeometry(150,64), new THREE.MeshStandardMaterial({color:0x8fa95d, roughness:1}));
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

function mat(c){return new THREE.MeshStandardMaterial({color:c,roughness:.9});}
function mesh(g,m,x,y,z){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;}

// Curving dirt road network
function dirtSegment(a,b,w=5){
  const d=a.distanceTo(b), mid=a.clone().add(b).multiplyScalar(.5), m=mesh(new THREE.BoxGeometry(w,.025,d),mat(0xb69b63),mid.x,.012,mid.z);
  m.rotation.y=Math.atan2(b.x-a.x,b.z-a.z); return m;
}
const roadPts=[new THREE.Vector3(-118,-0.1,-80),new THREE.Vector3(-80,-0.1,-45),new THREE.Vector3(-30,-0.1,-62),new THREE.Vector3(20,-0.1,-25),new THREE.Vector3(65,-0.1,-52),new THREE.Vector3(118,-0.1,-20),new THREE.Vector3(85,-0.1,25),new THREE.Vector3(32,-0.1,45),new THREE.Vector3(-18,-0.1,18),new THREE.Vector3(-58,-0.1,55),new THREE.Vector3(-20,-0.1,92),new THREE.Vector3(35,-0.1,75),new THREE.Vector3(75,-0.1,100),new THREE.Vector3(115,-0.1,70)];
for(let i=0;i<roadPts.length-1;i++) dirtSegment(roadPts[i],roadPts[i+1],6.2);

// 7 distinct ponds
const ponds=[];
const pondPositions=[[-92,-18,11],[-42,55,9],[18,-58,12],[62,12,10],[92,68,8],[0,5,7],[48,-92,9]];
pondPositions.forEach((p,i)=>{
  const n=38,shape=new THREE.Shape();
  for(let k=0;k<n;k++){const t=k/n*Math.PI*2,r=p[2]*(1+Math.sin(k*1.7+i)*.12);const x=p[0]+Math.cos(t)*r,y=p[1]+Math.sin(t)*r*(.72+.08*Math.cos(k)); k?shape.lineTo(x,y):shape.moveTo(x,y)}
  const geom=new THREE.ShapeGeometry(shape);geom.rotateX(-Math.PI/2);
  const water=new THREE.Mesh(geom,new THREE.MeshPhysicalMaterial({color:0x4d9dad,roughness:.18,metalness:.05,transparent:true,opacity:.92,clearcoat:.7}));water.position.y=.05;water.receiveShadow=true;scene.add(water);ponds.push(water);
  const rim=mesh(new THREE.TorusGeometry(p[2]*.82,.7,6,32),mat(0x7d7950),p[0],.11,p[1]);rim.scale.y=.58;rim.rotation.x=Math.PI/2;
});

// Rocks
function rock(x,z,s=1){const g=new THREE.DodecahedronGeometry(s,1);const r=mesh(g,mat(0x777866),x,s*.55,z);r.scale.set(1.25,.72,.9);r.rotation.set(Math.random(),Math.random(),Math.random());}
for(let i=0;i<75;i++){const x=(Math.random()-.5)*260,z=(Math.random()-.5)*220;if(Math.abs(x)<24&&Math.abs(z)<20)continue;rock(x,z,1+Math.random()*2.8)}

// Acacia and round savanna trees
function acacia(x,z,s=1){
  mesh(new THREE.CylinderGeometry(.45*s,.75*s,6*s,7),mat(0x6d4b2d),x,3*s,z);
  const canopy=mesh(new THREE.ConeGeometry(5*s,1.7*s,10),mat(0x3f7437),x,7*s,z);canopy.scale.set(1.45,.48,1);
  for(let i=0;i<3;i++) mesh(new THREE.DodecahedronGeometry((2.2-i*.25)*s,1),mat(0x4c843b),x+(i-1)*3*s,7.5*s,z+(i%2)*1.2*s);
}
for(let i=0;i<34;i++){let x=(Math.random()-.5)*250,z=(Math.random()-.5)*220;if(Math.abs(x)<10&&Math.abs(z)<10)continue;acacia(x,z,.75+Math.random()*1.15)}

// Distant mountains
for(let i=0;i<12;i++){const x=-160+i*32,z=-145-Math.random()*25,h=16+Math.random()*18;const m=mesh(new THREE.ConeGeometry(24,h,5),mat(i%2?0x6d8069:0x7f886f),x,h/2,z);m.rotation.y=Math.PI/5}

// Animals: simplified giraffes and zebras
const animals=[];
function giraffe(x,z,rot=0){const g=new THREE.Group();const add=(geo,ma,px,py,pz)=>{const o=new THREE.Mesh(geo,ma);o.position.set(px,py,pz);o.castShadow=true;g.add(o);return o};
 const yellow=mat(0xd7a64d),brown=mat(0x7a4d2c);
 add(new THREE.SphereGeometry(.55,8,6),brown,0,1.7,1.2);add(new THREE.SphereGeometry(.8,8,6),yellow,0,2.1,0);
 add(new THREE.CylinderGeometry(.18,.22,3.4,7),yellow,0,4.6,-.1);add(new THREE.SphereGeometry(.42,8,6),yellow,0,6.45,-.1);
 [-.55,.55].forEach(xx=>{[-.65,.65].forEach(zz=>add(new THREE.CylinderGeometry(.09,.12,2,6),yellow,xx,1,zz));});
 g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(.85);scene.add(g);animals.push(g);
}
function zebra(x,z,rot=0){const g=new THREE.Group(),white=mat(0xe8e2ce),black=mat(0x252821);const b=new THREE.Mesh(new THREE.SphereGeometry(.8,10,7),white);b.scale.set(1.25,.75,.7);b.position.y=1.8;b.castShadow=true;g.add(b);[-.7,.7].forEach(xx=>[-.45,.45].forEach(zz=>{const leg=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,1.5,6),black);leg.position.set(xx,0.75,zz);leg.castShadow=true;g.add(leg)}));const neck=new THREE.Mesh(new THREE.CylinderGeometry(.28,.38,.9,8),white);neck.position.set(0,2.45,.65);neck.rotation.x=-.7;g.add(neck);g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);animals.push(g)}
[[-65,-30],[65,-38],[18,75],[-10,58],[82,35],[105,-42],[-80,68],[32,-18],[-35,-75],[72,92]].forEach((p,i)=>i%3?zebra(p[0],p[1],i*.7):giraffe(p[0],p[1],i*.7));

// Jeep
const jeep=new THREE.Group();
function part(g,m,x,y,z){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;jeep.add(o);return o}
const jeepRed=mat(0xd8a928),dark=mat(0x2d2d28),glass=mat(0x8fb1aa);
part(new THREE.BoxGeometry(5,1.25,3),jeepRed,0,1.8,0);part(new THREE.BoxGeometry(3.2,1.4,2.7),jeepRed,0,3,0);part(new THREE.BoxGeometry(2.7,1,.1),glass,.6,3.1,-1.37);part(new THREE.BoxGeometry(2.7,1,.1),glass,.6,3.1,1.37);
[[ -1.7,-1.55],[1.7,-1.55],[-1.7,1.55],[1.7,1.55]].forEach(p=>{const w=part(new THREE.CylinderGeometry(.75,.75,.5,12),dark,p[0],.75,p[1]);w.rotation.x=Math.PI/2});
jeep.position.set(-8,0,-48);scene.add(jeep);

const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let angle=Math.PI*.82, camDist=16, target=new THREE.Vector3();
let drag=false,lastX=0,lastY=0;
canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY});addEventListener('pointerup',()=>drag=false);
addEventListener('pointermove',e=>{if(drag){angle-= (e.clientX-lastX)*.006;lastX=e.clientX;lastY=e.clientY}});

// Mobile joystick
const stick=document.querySelector('#stick');let stickX=0,stickY=0;
stick.addEventListener('pointerdown',e=>{stick.setPointerCapture(e.pointerId)});
stick.addEventListener('pointermove',e=>{if(!stick.hasPointerCapture(e.pointerId))return;const r=stick.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2),l=Math.hypot(x,y)||1;stickX=x/l*Math.min(l,55)/55;stickY=y/l*Math.min(l,55)/55;});
stick.addEventListener('pointerup',()=>{stickX=0;stickY=0});

let visited=4;
document.querySelector('#action').onclick=()=>{visited=Math.min(7,visited+1);document.querySelector('#progress').style.width=(visited/7*100)+'%';document.querySelector('#mission .head span:last-child').textContent=visited+' / 7';};

function animate(){requestAnimationFrame(animate);
  const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)+(keys.z?1:0)-stickY;
  const s=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stickX;
  if(f||s){const sin=Math.sin(angle),cos=Math.cos(angle);jeep.position.x+=(-s*cos-f*sin)*.16;jeep.position.z+=( -s*sin+f*cos)*.16;if(f||s)jeep.rotation.y=Math.atan2(f,s)+angle-Math.PI/2;jeep.position.x=Math.max(-130,Math.min(130,jeep.position.x));jeep.position.z=Math.max(-120,Math.min(120,jeep.position.z));}
  target.copy(jeep.position);target.y=2;
  camera.position.set(target.x+Math.sin(angle)*camDist,target.y+7,target.z+Math.cos(angle)*camDist);camera.lookAt(target);
  ponds.forEach((p,i)=>{p.material.opacity=.86+Math.sin(performance.now*.001+i)*.04});
  renderer.render(scene,camera);
}
animate();

addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});
