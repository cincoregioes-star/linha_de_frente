// Desenho 3D do jogo. As regras continuam em index.html; aqui só se mostra o estado.
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const U=50,KZ=1.25,WW=4800,HH=2800;
const X=x=>(x-WW/2)/U, Z=y=>(y-HH/2)*KZ/U;
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(11);
let ren,scene,camera,sun,G,ready=false,time=0;
const tmp=new T.Vector3(),ray=new T.Raycaster(),plano=new T.Plane(new T.Vector3(0,1,0),0);

const mat=(c,o={})=>new T.MeshLambertMaterial({color:c,flatShading:true,...o});
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
const esf=(r,c,x,y,z,sx=1,sy=1,sz=1)=>{const o=mesh(new T.IcosahedronGeometry(r,1),mat(c),x,y,z);o.scale.set(sx,sy,sz);return o};
const caixa=(w,h,d,c,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),mat(c),x,y,z);
const cil=(a,b,h,c,x,y,z,n=7)=>mesh(new T.CylinderGeometry(a,b,h,n),mat(c),x,y,z);
const grupo=(...f)=>{const g=new T.Group();g.add(...f);return g};

// ---- peças feitas de formas simples (o que não existe nos pacotes) ----
function coqueiro(){const g=new T.Group();let x=0,y=0;for(let i=0;i<6;i++){const s=cil(.11-i*.008,.13-i*.008,.55,i%2?0x9a6b3f:0x8a5c34,x,y+.27,0);s.rotation.z=-i*.04;g.add(s);x+=i*.022;y+=.5}
 const copa=new T.Group();copa.position.set(x,y,0);for(let i=0;i<7;i++){const f=mesh(new T.ConeGeometry(.3,1.7,4),mat(i%2?0x4fae3a:0x3f962f));f.geometry.translate(0,.85,0);f.scale.z=.18;f.rotation.set(0,i*.9,0);f.rotateZ(1.9);copa.add(f)}
 copa.add(esf(.13,0x7a4b22,.12,-.1,.1),esf(.13,0x7a4b22,-.1,-.12,.05));g.add(copa);g.userData.copa=copa;return g}
function carnauba(){const g=grupo(cil(.1,.14,2.4,0xa58660,0,1.2,0));const copa=new T.Group();copa.position.y=2.5;for(let i=0;i<16;i++){const f=mesh(new T.ConeGeometry(.14,.95,3),mat(i%2?0x7fbf3f:0x5da033));f.geometry.translate(0,.5,0);f.scale.z=.3;const a=i*.8,b=.5+(i%4)*.35;f.rotation.set(Math.sin(a)*b*1.6,0,Math.cos(a)*b*1.6);copa.add(f)}g.add(copa);g.userData.copa=copa;return g}
function mandacaru(){const c=0x3f8f45,g=grupo(cil(.17,.19,1.5,c,0,.75,0,8),esf(.17,c,0,1.5,0));
 for(const[s,y,h]of[[1,.7,.6],[-1,.95,.45]]){g.add(cil(.11,.11,.34,c,s*.27,y,0,8).rotateZ(Math.PI/2),cil(.11,.11,h,c,s*.42,y+h/2,0,8),esf(.11,c,s*.42,y+h,0))}g.add(esf(.08,0xfff3d6,0,1.68,0),esf(.06,0xd6334a,.42,1.4,0));return g}
function falesia(){const g=new T.Group(),cs=[0xc4502f,0xe0823c,0xf2d9b0,0xd8652f,0xb8432c,0xeab06a];
 for(let k=0;k<4;k++){let y=0;const x=k*.85-1.3,z=(rnd()-.5)*.7,alt=3+Math.floor(rnd()*3);for(let i=0;i<alt;i++){const h=.28+rnd()*.3,r=.75-i*.06+rnd()*.12;const b=cil(r*.92,r,h,cs[(i+k)%cs.length],x,y+h/2,z,6);b.rotation.y=rnd();g.add(b);y+=h}g.add(esf(.45,0x6fae3c,x,y,z,1,.3,1))}return g}
function cerca(){return grupo(...[-.8,0,.8].map(x=>caixa(.12,.7,.12,0xf5efdd,x,.35,0)),caixa(1.8,.09,.07,0xf5efdd,0,.52,0),caixa(1.8,.09,.07,0xf5efdd,0,.26,0))}
function ponte(){const g=new T.Group();for(let i=0;i<22;i++){const x=(i-10.5)*.45;g.add(caixa(.4,.14,2.2,i%2?0xa06d3c:0x8d5d31,x,.3+Math.cos(x/5.2*1.57)*.3,0))}
 for(const z of[-1.05,1.05])for(let i=-2;i<=2;i++){const x=i*2.3,y=.3+Math.cos(x/5.2*1.57)*.3;g.add(caixa(.16,.9,.16,0x6f4522,x,y+.4,z));if(i<2)g.add(caixa(2.35,.1,.1,0x6f4522,x+1.15,y+.75,z))}return g}
function jangada(){const g=new T.Group();for(let i=0;i<6;i++){const t=cil(.13,.13,2.6,i%2?0xb98a55:0xa87a47,0,.13,(i-2.5)*.25);t.rotation.z=Math.PI/2;g.add(t)}
 g.add(cil(.05,.06,2.4,0x6f4522,-.1,1.3,0));const s=new T.Shape();s.moveTo(0,0);s.lineTo(1.3,.1);s.lineTo(0,2);const v=mesh(new T.ShapeGeometry(s),mat(0xfff8e8,{side:T.DoubleSide}),-.05,.45,0);g.add(v,caixa(.4,.3,.4,0x8d5d31,.8,.4,0));return g}
function mural(){return grupo(caixa(.12,1.3,.12,0x6f4522,-.6,.65,0),caixa(.12,1.3,.12,0x6f4522,.6,.65,0),caixa(1.3,.8,.08,0xa06d3c,0,.95,0),caixa(1.55,.14,.35,0xc4502f,0,1.45,0),...[[-.35,1.05,0xfff1a8],[.05,.85,0xffc6d9],[.4,1.1,0xbfe3ff],[-.3,.75,0xd2f5b0]].map(([x,y,c])=>caixa(.26,.24,.04,c,x,y,.06)))}
function canteiro(){return grupo(caixa(1.7,.16,1.7,0x6b4426,0,.08,0),...[-.55,-.18,.18,.55].map(z=>caixa(1.5,.1,.2,0x8a5a33,0,.19,z)),...[[-.87,0,.1,1.84],[.87,0,.1,1.84],[0,-.87,1.84,.1],[0,.87,1.84,.1]].map(([x,z,w,d])=>caixa(w,.26,d,0xc99a5d,x,.13,z)))}
function planta(k){const g=new T.Group();for(const[px,pz]of[[-.45,-.4],[.4,-.45],[0,.05],[-.4,.45],[.45,.4]]){const p=new T.Group();p.position.set(px,.2,pz);
  if(k==='milho'){p.add(cil(.035,.05,1,0x4f9a2e,0,.5,0,5),esf(.09,0xf2c230,.08,.62,0,1,1.9,1));for(let i=0;i<4;i++){const f=mesh(new T.ConeGeometry(.09,.6,3),mat(0x6cbb3c),0,.3+i*.17,0);f.geometry.translate(0,.3,0);f.scale.z=.2;f.rotation.set(0,i*1.6,1.1);p.add(f)}}
  else if(k==='feijao'){p.add(esf(.2,0x4f9a2e,0,.2,0,1,.9,1),esf(.14,0x6cbb3c,.1,.38,0),esf(.05,0x8b3a2b,.16,.2,.14,1,1.8,1),esf(.05,0x8b3a2b,-.14,.24,.14,1,1.8,1))}
  else{p.add(cil(.03,.04,.55,0x8a5c34,0,.28,0,5));for(let i=0;i<6;i++){const f=mesh(new T.ConeGeometry(.07,.42,3),mat(0x3f962f),0,.55,0);f.geometry.translate(0,.2,0);f.scale.z=.25;f.rotation.set(0,i,1.3);p.add(f)}}g.add(p)}return g}
function bicho(tipo){const g=new T.Group(),corpo=new T.Group(),cab=new T.Group(),pernas=[];
 const P={galinha:[0xf3ead8,.28,.28,0xe6a23c],pato:[0xf7d83f,.27,.24,0xf08c1f],vaca:[0xf5f2ea,.55,.55,0xd9a58a],cabra:[0xe9dfcb,.42,.48,0x8d7a62]}[tipo],[cor,r,alt,det]=P,ave=r<.3;
 corpo.add(esf(r,cor,0,alt+r*.6,0,1.35,1,1));cab.position.set(r*1.15,alt+r*1.35,0);
 cab.add(esf(r*.58,cor,0,0,0));cab.add(esf(r*.07,0x222222,r*.42,r*.15,r*.3),esf(r*.07,0x222222,r*.42,r*.15,-r*.3));
 if(ave){const b=mesh(new T.ConeGeometry(r*.2,r*.55,5),mat(det),r*.7,-r*.05,0);b.rotation.z=-Math.PI/2;cab.add(b);if(tipo==='galinha')cab.add(esf(r*.16,0xd9362f,0,r*.6,0));corpo.add(esf(r*.5,cor,-r*1.2,alt+r*1.05,0))}
 else{cab.add(esf(r*.32,det,r*.45,-r*.18,0));for(const s of[-1,1]){const c=mesh(new T.ConeGeometry(r*.1,r*.42,5),mat(0xd8c7a0),-r*.05,r*.62,s*r*.3);c.rotation.x=s*.35;cab.add(c,esf(r*.18,cor,-r*.15,r*.25,s*r*.62,1,.5,1.4))}
  if(tipo==='vaca')corpo.add(esf(r*.5,0x3a302c,-r*.3,alt+r*1.15,r*.5,1.2,.9,.7),esf(r*.42,0x3a302c,r*.35,alt+r*.5,-r*.62,1,1,.7))}
 for(const[px,pz]of ave?[[0,.5],[0,-.5]]:[[.75,.55],[.75,-.55],[-.75,.55],[-.75,-.55]]){const p=new T.Group();p.position.set(px*r,alt+r*.2,pz*r);p.add(cil(r*.11,r*.11,alt+r*.2,ave?det:0x6b5a4a,0,-(alt+r*.2)/2,0,5));pernas.push(p);g.add(p)}
 g.add(corpo,cab);g.userData={cab,pernas};return g}
function cristal(c){const k={verde:0x35d06a,laranja:0xff8a2a,azul:0x39a9ff,amarelo:0xffd633,roxo:0xa45cff,vermelho:0xff4256}[c];const o=mesh(new T.OctahedronGeometry(.32),new T.MeshLambertMaterial({color:k,emissive:k,emissiveIntensity:.45,flatShading:true}),0,1.1,0);o.scale.y=1.6;return grupo(cil(.3,.38,.6,0xdccfb0,0,.3,0),o)}

// ---- modelos ----
const M={},ANIM={};
const PERS=['Rogue','Mage','Barbarian','Knight','Rogue_Hooded'];
const PECAS=['building_home_A_green','building_tavern_green','building_market_green','building_windmill_green','building_well_green','building_lumbermill_green','building_church_red','building_home_B_red','building_destroyed','building_stage_A','tree_single_A','tree_single_B','trees_A_medium','trees_B_small','rock_single_A','rock_single_B','rock_single_C','rock_single_D','waterplant_A','waterplant_B','waterplant_C','resource_lumber','resource_stone','barrel','sack','crate_open','wheelbarrow','flag_green','fence_wood_straight'];
async function carregar(prog){const L=new GLTFLoader(),todos=[...PERS,...PECAS];let n=0;
 const total=todos.length+FAZ.length,passo=()=>prog(++n/total);await carregaFaz(L,passo);
 await Promise.all(todos.map(async nome=>{const g=await L.loadAsync('models/'+nome+'.glb');g.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(o.isSkinnedMesh)o.frustumCulled=false}});M[nome]=g.scene;if(g.animations.length)ANIM[nome]=g.animations;passo()}))}
// põe o modelo no chão, centrado, com a largura pedida (em pontos do mapa)
function peca(nome,larg,rot=0){const o=M[nome].clone(true),b=new T.Box3().setFromObject(o),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),k=larg/U/Math.max(s.x,s.z);o.position.set(-c.x,-b.min.y,-c.z);const g=new T.Group(),h=new T.Group();h.add(o);h.scale.setScalar(k);h.rotation.y=rot;g.add(h);return g}
function por(o,x,y){o.position.set(X(x),0,Z(y));scene.add(o);return o}

function personagem(nome,tinta){const o=clone(M[nome]);if(tinta)o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.set(tinta)}});
 o.traverse(m=>{if(/Hat/.test(m.name))m.visible=false});o.scale.setScalar(1.02);const g=grupo(o),mx=new T.AnimationMixer(o),acts={};for(const a of ANIM[nome])acts[a.name]=mx.clipAction(a);
 let atual=null;g.userData.toca=(n,vel=1)=>{const a=acts[n];if(!a)return;a.timeScale=vel;if(atual===a)return;a.reset().play();if(atual)atual.crossFadeTo(a,.18);atual=a};g.userData.mx=mx;g.userData.toca('Idle');mx.update(rnd()*2);return g}
const girar=(o,ang,dt)=>{let d=ang-o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.rotation.y+=d*Math.min(1,dt*12)};

// ---- grama, flores, água, névoa ----
const vento={value:0};
function balanca(m,f=1){m.onBeforeCompile=s=>{s.uniforms.uT=vento;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec4 wp=instanceMatrix*vec4(position,1.0);float w=sin(uT*1.8+wp.x*.7+wp.z*.5)*.5+sin(uT*3.1+wp.z*1.3)*.25;transformed.x+=w*position.y*${(.32*f).toFixed(2)};transformed.z+=w*position.y*.12;`)};return m}
function tufoGeo(){const l=[];for(let i=0;i<5;i++){const h=.22+rnd()*.2,g=new T.ConeGeometry(.035,h,3,1,true);g.translate(0,h/2,0);g.rotateZ((rnd()-.5)*.8);g.rotateX((rnd()-.5)*.8);g.translate((rnd()-.5)*.28,0,(rnd()-.5)*.28);
 const c=[],p=g.attributes.position;for(let v=0;v<p.count;v++){const k=Math.max(0,p.getY(v)/h);c.push(.24+.30*k,.46+.34*k,.08+.10*k)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));l.push(g)}
 const m=mergeGeometries(l);const n=m.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return m}
function gramado(img){const c=document.createElement('canvas');c.width=600;c.height=350;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,600,350);const d=x.getImageData(0,0,600,350).data;
 const verde=(px,py)=>{const i=((py/8|0)*600+(px/8|0))*4;return d[i+1]>d[i]*1.18&&d[i+1]>d[i+2]*1.25};
 const fraco=navigator.hardwareConcurrency<=4||innerWidth<760,passo=fraco?30:21,pos=[],flor=[];
 for(let y=60;y<HH-30;y+=passo)for(let x_=40;x_<WW-30;x_+=passo){const px=x_+(rnd()-.5)*passo,py=y+(rnd()-.5)*passo;if(!verde(px,py))continue;pos.push([px,py]);if(rnd()<.012)for(let k=0;k<6;k++)flor.push([px+(rnd()-.5)*60,py+(rnd()-.5)*40,rnd()])}
 const m=new T.Object3D();
 const g=new T.InstancedMesh(tufoGeo(),balanca(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})),pos.length);
 pos.forEach(([px,py],i)=>{m.position.set(X(px),0,Z(py));m.rotation.set(0,rnd()*6,0);m.scale.setScalar(.75+rnd()*.6);m.updateMatrix();g.setMatrixAt(i,m.matrix)});g.receiveShadow=true;g.frustumCulled=false;scene.add(g);
 const fg=new T.IcosahedronGeometry(.075,0);fg.translate(0,.3,0);const f=new T.InstancedMesh(fg,balanca(new T.MeshLambertMaterial({color:0xffffff}),.6),flor.length),cor=new T.Color();
 flor.forEach(([px,py,r],i)=>{m.position.set(X(px),0,Z(py));m.scale.setScalar(1);m.updateMatrix();f.setMatrixAt(i,m.matrix);f.setColorAt(i,cor.set(r<.6?0xffffff:r<.8?0xffe14d:0xff8fb8))});f.frustumCulled=false;scene.add(f)}
let aguaTex;
function agua(chao){const t=new T.TextureLoader().load('arte/mascara_agua.png'),n=new T.TextureLoader().load('arte/brilho_agua.png');n.wrapS=n.wrapT=T.RepeatWrapping;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:vento,mask:{value:t},br:{value:n}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float uT;uniform sampler2D mask,br;varying vec2 v;void main(){float a=texture2D(mask,v).r;if(a<.5)discard;vec2 p=v*vec2(16.,11.);
   float s=texture2D(br,p+vec2(uT*.035,uT*.012)).r*texture2D(br,p*1.3-vec2(uT*.028,-uT*.02)).r;gl_FragColor=vec4(.92,1.,1.,smoothstep(.28,.7,s)*.75*a);}`});
 const p=new T.Mesh(chao,m);p.rotation.x=-Math.PI/2;p.position.y=.02;scene.add(p)}
let nevoaTex;
function manchaTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.55,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
const sombraMancha=()=>{const m=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.03;return m};

// ---- muitas cópias da mesma peça num desenho só ----
const PROTO={},liso=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
function fundir(g){g.updateMatrixWorld(true);const por_={};g.traverse(o=>{if(!o.isMesh)return;const tex=o.material.map,k=tex?'t':'c';let geo=o.geometry.clone().applyMatrix4(o.matrixWorld);if(geo.index)geo=geo.toNonIndexed();
  for(const a of Object.keys(geo.attributes))if(a!=='position'&&a!=='normal'&&!(tex&&a==='uv'))geo.deleteAttribute(a);
  if(!tex){const c=o.material.color,n=geo.attributes.position.count,v=new Float32Array(n*3);for(let i=0;i<n;i++)v.set([c.r,c.g,c.b],i*3);geo.setAttribute('color',new T.BufferAttribute(v,3))}
  (por_[k]||={l:[],m:tex?o.material:liso}).l.push(geo)});
 return Object.values(por_).map(({l,m})=>({geo:mergeGeometries(l),m}))}
const lotes={};
function lote(chave,cria,x,y,esc,rot){const l=(lotes[chave]||={cria,itens:[]});l.itens.push({x,y,esc,rot});return{l,i:l.itens.length-1}}
function fechaLotes(){const o=new T.Object3D();for(const k in lotes){const l=lotes[k];l.malhas=fundir(l.cria()).map(({geo,m})=>{const im=new T.InstancedMesh(geo,m,l.itens.length);im.castShadow=im.receiveShadow=!l.plano;
   l.itens.forEach((it,i)=>{o.position.set(X(it.x),0,Z(it.y));o.rotation.set(0,it.rot,0);o.scale.setScalar(it.esc);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.computeBoundingSphere();scene.add(im);return im})}}
const zero=new T.Matrix4().makeScale(0,0,0),posto=new T.Object3D();
function mostra(ref,sim){for(const m of ref.l.malhas){if(sim){const it=ref.l.itens[ref.i];posto.position.set(X(it.x),0,Z(it.y));posto.rotation.set(0,it.rot,0);posto.scale.setScalar(it.esc);posto.updateMatrix();m.setMatrixAt(ref.i,posto.matrix)}else m.setMatrixAt(ref.i,zero);m.instanceMatrix.needsUpdate=true}}

// ---- fazenda 3D: bichos animados, plantas e construções ----
const sombraEm=(x,y,r)=>{const s=sombraMancha();s.scale.setScalar(r);por(s,x,y);s.position.y=.03;return s};
const BICHOS={Cow:130,Horse:135,Donkey:110,Alpaca:88,Pig:88,Sheep:88,ShibaInu:66,Chicken:30,Chick:19}; // comprimento em pontos do mapa
const CROPS=['Corn','Lettuce','Carrot','Pumpkin','Tomato','Wheat','Beet','Watermelon','BushBerries','Flower'];
const FAZ=[...Object.keys(BICHOS),'Stable','Hay','Cart','Orange_4','Apple_4','PalmTree_4',...CROPS.flatMap(c=>[c+'_2',c+'_3',c+'_4'])];
function caixaDe(o){o.updateMatrixWorld(true);const b=new T.Box3(),v=new T.Vector3();o.traverse(m=>{if(!m.isMesh)return;if(m.isSkinnedMesh)m.skeleton.update();const n=m.geometry.attributes.position.count;for(let i=0;i<n;i++){m.getVertexPosition(i,v);b.expandByPoint(v.applyMatrix4(m.matrixWorld))}});return b}
async function carregaFaz(L,passo){await Promise.all(FAZ.map(async nome=>{const g=await L.loadAsync('models/faz/'+nome+(nome==='Pig'||nome==='Sheep'?'.gltf':'.glb'));
 const bicho=nome in BICHOS;g.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,cor=m.color.clone();if(!bicho&&!m.map)cor.multiplyScalar(1.35);o.material=new T.MeshLambertMaterial({color:cor,map:m.map,flatShading:true});o.material.name=m.name;o.castShadow=o.receiveShadow=true;if(o.isSkinnedMesh)o.frustumCulled=false});
 M[nome]=g.scene;if(bicho){const b=caixaDe(g.scene),s=b.getSize(new T.Vector3());M[nome].userData={k:BICHOS[nome]/U/s.z,min:b.min.y};ANIM[nome]=g.animations}passo()}))}
function animal(nome){const o=clone(M[nome]),{k,min}=M[nome].userData;o.scale.multiplyScalar(k);o.position.y=-min*k;const g=grupo(o),mx=new T.AnimationMixer(o),acts={};for(const a of ANIM[nome])acts[a.name.split('|').pop()]=mx.clipAction(a);
 let atual=null;g.userData.toca=(nomes,vel=1)=>{const a=acts[nomes.find(n=>acts[n])];if(!a)return;a.timeScale=vel;if(atual===a)return;a.reset().play();if(atual)atual.crossFadeTo(a,.25);atual=a};g.userData.mx=mx;g.userData.toca(['Idle']);mx.update(rnd()*3);return g}

// pinta as frutas com outra cor para representar outro cultivo
function pintar(o,de,cor){o.traverse(m=>{if(!m.isMesh)return;const c=m.material.color;if(de(c)){m.material=m.material.clone();m.material.color.set(cor)}})}
const vermelho=c=>c.r>c.g*1.4, verde=c=>c.g>=c.r;
const PLANTA={ // modelo, tamanho, se o tamanho é a altura, posições no canteiro
 milho:['Corn',1.25,1,6],alface:['Lettuce',.68,0,4],feijao:['BushBerries',.66,0,4,[vermelho,0xd9b36a]],mandioca:['Beet',.95,1,5],cenoura:['Carrot',.75,1,6],couve:['Lettuce',.8,0,4,[verde,0x3f8f63]],
 flores:['Flower',.75,1,8],tomate:['Tomato',1.05,1,5],abobora:['Pumpkin',.82,0,4],morango:['BushBerries',.55,0,5,[vermelho,0xff2440]],trigo:['Wheat',.85,1,16],maracuja:['Watermelon',.82,0,4,[c=>true,null]],lavanda:['Flower',.8,1,10,[c=>!verde(c),0x8a55d6]]};
const LUGAR={4:[[-.38,-.36],[.4,-.34],[-.4,.38],[.38,.4]],5:[[-.45,-.42],[.45,-.42],[0,0],[-.45,.44],[.45,.44]],6:[[-.5,-.36],[0,-.4],[.5,-.36],[-.5,.38],[0,.34],[.5,.38]],8:[[-.55,-.45],[0,-.5],[.55,-.45],[-.3,-.02],[.3,.02],[-.55,.45],[0,.48],[.55,.45]]};
const grade=n=>Array.from({length:n},(_,i)=>{const c=Math.ceil(Math.sqrt(n));return[((i%c)/(c-1)-.5)*1.2,((i/c|0)/(Math.ceil(n/c)-1)-.5)*1.15]});
const cachePlanta={};
function plantio(cultivo,fase){const chave=cultivo+fase;if(!cachePlanta[chave]){const[mod,tam,alto,n,tinta]=PLANTA[cultivo],base=M[mod+'_'+(fase+2)].clone(true);
   if(tinta){if(cultivo==='maracuja')pintar(base,c=>c.g<c.r*1.6&&c.r>.02,0xf2c230);else pintar(base,...tinta)}
   const adulto=M[mod+'_4'],s=new T.Box3().setFromObject(adulto).getSize(new T.Vector3()),k=tam/(alto?s.y:Math.max(s.x,s.z)),g=new T.Group();
   (LUGAR[n]||grade(n)).forEach(([x,z],i)=>{const p=base.clone(true);p.position.set(x,.2,z);p.scale.multiplyScalar(k*(.9+(i*37%10)/50));p.rotation.y=i*2.4;g.add(p)});cachePlanta[chave]=fundir(g)}
 const g=new T.Group();for(const{geo,m}of cachePlanta[chave]){const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;g.add(o)}return g}
function espantalho(){return grupo(cil(.06,.07,1.3,0x6f4522,0,.65,0),caixa(1.1,.1,.1,0x6f4522,0,1.15,0),caixa(.55,.6,.28,0xc4502f,0,1,0),esf(.23,0xe9c98a,0,1.55,0),cil(.02,.42,.3,0xc99a3d,0,1.82,0,10),esf(.04,0x222222,-.08,1.58,.2),esf(.04,0x222222,.08,1.58,.2))}
function silo(){return grupo(cil(.9,.9,2.6,0xc9d3d8,0,1.3,0,14),mesh(new T.SphereGeometry(.92,14,7,0,Math.PI*2,0,Math.PI/2),mat(0xb4553a),0,2.6,0),...[.5,1.3,2.1].map(y=>cil(.93,.93,.1,0x8a989e,0,y,0,14)))}
function colmeia(){return grupo(...[-.55,.55].flatMap((x,j)=>[caixa(.1,.35,.1,0x6f4522,x-.22,.17,0),caixa(.1,.35,.1,0x6f4522,x+.22,.17,0),...[0,1,2].map(i=>caixa(.7,.26,.6,i%2?0xf2c24a:0xe0a030,x,.48+i*.28,0)),caixa(.84,.12,.74,0x8d5d31,x,1.3,0),caixa(.22,.06,.04,0x3a2a1a,x,.42,.31)]))}
function cercado(x,y,w,h){const lado=(cx,cy,len,rot)=>lote('cercaM',()=>peca('fence_wood_straight',100),cx,cy,len/100,rot);
 const nx=Math.max(1,Math.round(w/95));for(let i=0;i<nx;i++){const cx=x-w/2+w*(i+.5)/nx;lado(cx,y-h/2,w/nx,Math.PI/2);lado(cx,y+h/2,w/nx,Math.PI/2)}
 const hz=h*KZ,ny=Math.max(1,Math.round(hz/95));for(let i=0;i<ny;i++){const cy=y-h/2+h*(i+.5)/ny;lado(x-w/2,cy,hz/ny,0);lado(x+w/2,cy,hz/ny,0)}}

// ---- cena ----
const NATUREZA={tufo:['waterplant_A',70],mato:['waterplant_C',95],arbusto:['trees_B_small',95],tronco:['resource_lumber',90],arvore:['tree_single_A',105],pedra:['rock_single_A',90],rochedo:['rock_single_D',150],mata:['trees_A_medium',220]};
let enfeitesVivos=[],obst=[],obras={},ofis={},plots_=[],animais=[],moradores=[],nevoas={},jogador,quem='',enfeites=0,cristais=0,barcos=[],galo,anel,copas=[];

function monta(){
 // chão
 const tl=new T.TextureLoader();const chaoGeo=new T.PlaneGeometry(WW/U,HH*KZ/U);
 tl.load('arte/terreno.webp',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const p=new T.Mesh(chaoGeo,new T.MeshLambertMaterial({map:t}));p.rotation.x=-Math.PI/2;p.receiveShadow=true;scene.add(p);gramado(t.image);agua(chaoGeo)});
 const fundo=mesh(new T.PlaneGeometry(400,400),new T.MeshBasicMaterial({color:0xdfe8ea}),0,-.2,0);fundo.rotation.x=-Math.PI/2;scene.add(fundo);
 // obstáculos que se limpam e enfeites do mapa
 const simples={mandacaru,carnauba},coq=()=>peca('PalmTree_4',100);
 const modelo=nome=>()=>peca(nome,100);
 for(const o of G.ALL){const n=NATUREZA[o.t];let ref;
  if(o.t==='coqueiro')ref=lote('coqueiro',coq,o.x,o.y,1.45*(.85+rnd()*.3),rnd()*6);
  else if(simples[o.t])ref=lote(o.t,simples[o.t],o.x,o.y,o.t==='mandacaru'?1:.82,rnd()*6);
  else{let nome=n[0];if(o.t==='arvore')nome=o.id%2?'tree_single_B':'tree_single_A';if(o.t==='pedra')nome='rock_single_'+'ABC'[o.id%3];ref=lote(nome,modelo(nome),o.x,o.y,n[1]*(.85+rnd()*.3)/100,rnd()*6)}
  obst.push([o,ref,false])}
 for(const[t,x,y,w]of G.MAPA.dec){
  const m=(nome,larg)=>lote(nome,modelo(nome),x,y,larg/100,rnd()*6);
  if(t==='mata'){const g=rnd()<.6;m(g?'trees_A_medium':'tree_single_'+(rnd()<.5?'A':'B'),w*(g?.85:.45))}
  else if(t==='coqueiro')lote('coqueiro',coq,x,y,w/135,rnd()*6);
  else if(simples[t])lote(t,simples[t],x,y,w/{carnauba:190,coqueiro:200,mandacaru:170}[t],rnd()*6);
  else if(t==='rochedo')m('rock_single_C',w*.7);else if(t==='arbusto'||t==='tufo')m('waterplant_B',w*.6);
  else if(t==='falesia')lote('falesia',falesia,x,y,1.05,0);else if(t==='cerca')lote('cerca',cerca,x,y,1.6,-.45);
  else if(t==='ponte')por(ponte(),x,y-100);else if(t==='casa_taipa')por(peca('building_home_A_green',w*.55,.6),x,y)}
 // cercas brancas e detalhes da vila
 const cr=(x,y,r=0)=>lote('cerca',cerca,x,y,1.25,r);
 for(let x=880;x<1420;x+=112)cr(x,1385);for(let y=1100;y<1380;y+=72)cr(850,y,Math.PI/2);
 for(const[n,x,y,w]of[['barrel',1010,560,34],['sack',800,590,38],['crate_open',1600,560,46],['wheelbarrow',1350,1290,70],['flag_green',1330,880,26],['flag_green',1570,880,26],['resource_stone',1640,2250,70],['resource_lumber',1380,2300,70]])por(peca(n,w,rnd()*6),x,y);
 // obras e oficinas
 const predio=(nome,larg,rot,extra)=>{const g=peca(nome,larg,rot);if(extra)g.add(extra);return g};
 const praca=()=>{const g=predio('building_well_green',120,.3);for(let a=0;a<8;a++){const b=peca(a%2?'flag_green':'waterplant_B',30);b.position.set(Math.cos(a*.785)*2.2,0,Math.sin(a*.785)*1.7);g.add(b)}g.add(mesh(new T.CylinderGeometry(2.6,2.6,.08,24),mat(0xcbbfa6),0,.02,0));return g};
 const bonito={escola:()=>predio('building_church_red',210,-.5),biblioteca:()=>predio('building_home_B_red',190,.5),praca};
 for(const b of G.builds){const ok=por(bonito[b.id](),b.x,b.y-60),ruim=por(predio('building_destroyed',b.id==='praca'?230:200,.4),b.x,b.y-60);obras[b.id]=[ok,ruim]}
 const OF={casa_farinha:['building_windmill_green',160],cozinha:['building_tavern_green',190],atelie:['building_market_green',190],marcenaria:['building_lumbermill_green',190]};
 for(const o of G.OFI){const ok=por(peca(OF[o.id][0],OF[o.id][1],.35),o.x,o.y-50),obra=por(peca('building_stage_A',140,.35),o.x,o.y-50);ofis[o.id]=[ok,obra]}
 por(mural(),G.mural.x,G.mural.y).scale.setScalar(1.35);
 // canteiros
 for(const q of G.plots)plots_.push({k:'',g:null,q});
 // construções da fazenda
 const PREDIO={estabulo:w=>peca('Stable',w,.25),silo:()=>silo(),galinheiro:w=>peca('building_home_B_red',w,.4),espantalho:()=>espantalho(),carroca:w=>peca('Cart',w,.9),arvore:w=>peca('tree_single_A',w),laranjeira:w=>peca('Orange_4',w),cajueiro:w=>peca('Apple_4',w),feno:w=>peca('Hay',w)};
 for(const[n,x,y,w]of G.CENA)por(PREDIO[n](w),x,y);
 for(const c of G.CERC)cercado(c.x,c.y,c.w,c.h);
 // bichos presos nos cercados; o cachorro anda solto
 const cria=(nome,a,x,y,rx,ry)=>{const g=por(animal(nome),x,y),sb=sombraEm(x,y,BICHOS[nome]/U*.36);g.rotation.y=rnd()*6;animais.push({a,g,sb,nome,base:[x,y],rx,ry,alvo:null,t:rnd()*4,modo:0})};
 for(const c of G.CERC){const a=G.ANI.find(v=>v.id===c.a)||{},lista=c.b.flatMap(([n,q])=>Array(q).fill(n));
  lista.forEach((nome,i)=>{const m=BICHOS[nome]*.55,rx=Math.max(10,c.w/2-m),ry=Math.max(8,c.h/2-m*.6),x=c.x+(lista.length>1?(i/(lista.length-1)-.5)*1.6*rx:0),y=c.y+(i%2?.5:-.5)*ry;
   cria(nome,a,x,y,rx,ry);const an=animais[animais.length-1];an.base=[c.x,c.y]})}
 for(const[n,x,y]of G.SOLTOS)cria(n,{},x,y,120,80);
 // árvores e colmeia que produzem
 for(const a of G.ANI)if(a.parado&&!G.CERC.some(c=>c.a===a.id)){const o=a.id==='abelha'?colmeia():peca(a.id==='laranjeira'?'Orange_4':'Apple_4',a.w*.95);enfeitesVivos.push([a,por(o,a.x,a.y)])}
 // moradores
 const PR={agricultor:['Barbarian',0xf0ffd8],cozinheira:['Rogue_Hooded',0xffc4ae],pescador:['Barbarian',0xbfe0ff],artesao:['Knight',0xffe0a0],rendeira:['Rogue_Hooded',0xe8c8ff],marceneiro:['Knight',0xffc8a8]};
 for(const v of G.VIL){const g=por(personagem(...PR[v.id]),v.x,v.y);moradores.push({v,g,t:rnd()*5})}
 {const g=por(personagem('Rogue',0xdce4ff),G.prof.x,G.prof.y);moradores.push({v:G.prof,g,t:2})}
 for(const k in G.BOAT){const j=por(jangada(),G.BOAT[k].x,G.BOAT[k].y);barcos.push(j)}
 // anel de seleção e névoa das áreas fechadas
 fechaLotes();
 anel=new T.Mesh(new T.RingGeometry(.75,.95,32),new T.MeshBasicMaterial({color:0xffe14d,transparent:true,opacity:.9,depthWrite:false}));anel.rotation.x=-Math.PI/2;anel.visible=false;scene.add(anel);
 const mt=manchaTex();
 for(const r in G.REG){if(r==='vila')continue;const g=new T.Group();
  for(const n of G.NUVENS.filter(n=>n.r===r))for(let c=0;c<2;c++){const s=new T.Sprite(new T.SpriteMaterial({map:mt,color:c?0xf4f8f9:0xd8e3e8,transparent:true,opacity:c?.9:.96,depthWrite:false}));s.scale.set(n.w/U*1.15,n.w/U*.62,1);s.position.set(X(n.x)+(c?.6:0),.7+c*.9,Z(n.y)+(c?.5:0));s.userData.f=rnd()*6;s.userData.x=s.position.x;s.renderOrder=c+2;g.add(s)}
  scene.add(g);nevoas[r]=g}
}
function troca(nome){if(jogador)scene.remove(jogador);quem=nome;jogador=personagem(nome==='aluna'?'Rogue':'Mage');
 if(nome!=='aluna')jogador.traverse(o=>{if(/Mage_Hat/.test(o.name))o.visible=false});
 jogador.scale.setScalar(1.06);const s=sombraMancha();s.scale.setScalar(.5);jogador.add(s);scene.add(jogador)}

const VEL={Cow:.42,Horse:.6,Donkey:.5,Alpaca:.45,Pig:.42,Sheep:.4,ShibaInu:.8,Chicken:.35,Chick:.3};
function passeia(an,dt){const{g,base,nome}=an,u=g.userData;
 if(!an.alvo){an.t-=dt;if(an.t<0){an.alvo=[base[0]+(rnd()-.5)*2*an.rx,base[1]+(rnd()-.5)*2*an.ry];an.t=2+rnd()*5;an.modo=rnd()<.6?1:0}}
 if(an.alvo){const dx=X(an.alvo[0])-g.position.x,dz=Z(an.alvo[1])-g.position.z,d=Math.hypot(dx,dz);
  if(d<.08)an.alvo=null;else{girar(g,Math.atan2(dx,dz),dt*.35);const vira=Math.cos(Math.atan2(dx,dz)-g.rotation.y),v=VEL[nome]*Math.max(0,vira)*Math.min(dt,d);g.position.x+=dx/d*v;g.position.z+=dz/d*v;
   u.toca(nome==='Chicken'||nome==='Chick'?['Run']:['WalkSlow','Walk'],nome==='Chicken'||nome==='Chick'?.6:1)}}
 else u.toca(an.modo?['Eating','Idle_Eating','Idle_Peck','Idle']:['Idle']);
 u.mx.update(dt)}

function atualiza(S,P,cam,zm,dt){if(!ready)return;time+=dt;vento.value=time;
 if(quem!==S.av)troca(S.av);
 // jogador
 const u=jogador.userData;jogador.position.set(X(P.x),0,Z(P.y));
 if(P.to){const dx=X(P.to.x)-jogador.position.x,dz=Z(P.to.y)-jogador.position.z;if(Math.hypot(dx,dz)>.05)girar(jogador,Math.atan2(dx,dz),dt);u.toca('Running_A',.95)}
 else if(P.work>0){if(P.olha)girar(jogador,Math.atan2(X(P.olha.x)-jogador.position.x,Z(P.olha.y)-jogador.position.z),dt);u.toca(P.anim||'Interact',P.anim==='1H_Melee_Attack_Chop'?1.4:1.2)}
 else if(P.festa>0){P.festa-=dt;girar(jogador,0,dt);u.toca('Cheer')}else u.toca('Idle');
 u.mx.update(dt);
 // moradores olham para quem chega perto
 for(const m of moradores){const d=Math.hypot(P.x-m.v.x,P.y-m.v.y);if(d<220)girar(m.g,Math.atan2(jogador.position.x-m.g.position.x,jogador.position.z-m.g.position.z),dt);else girar(m.g,0,dt*.2);
  m.t-=dt;if(m.t<0){m.acao=m.acao?0:1;m.t=m.acao?1.8:4+rnd()*6}m.g.userData.toca(m.acao?'Interact':'Idle');m.g.userData.mx.update(dt)}
 for(const an of animais){const vis=!an.a.lv||G.nivel()>=an.a.lv;an.g.visible=an.sb.visible=vis;if(!vis)continue;passeia(an,dt);an.sb.position.x=an.g.position.x;an.sb.position.z=an.g.position.z}
 for(const[a,o]of enfeitesVivos)o.visible=!a.lv||G.nivel()>=a.lv;
 for(const e of obst){const fora=S.gone.includes(e[0].id);if(fora===e[2])continue;mostra(e[1],!fora);e[2]=fora}
 const s=G.sel();anel.visible=!!s;if(s){anel.position.set(X(s.x),.06,Z(s.y));anel.scale.setScalar(G.TAM[s.t]/110*(1+Math.sin(time*6)*.07))}
 for(const id in obras){const ok=S.built.includes(id);obras[id][0].visible=ok;obras[id][1].visible=!ok}
 for(const id in ofis){const ok=S.built.includes(id);ofis[id][0].visible=ok;ofis[id][1].visible=!ok}
 plots_.forEach((p,i)=>{const t=S.plots[i],c=t?(S.seed[i]||'milho'):'',C=c&&G.CULT[c],f=C?Math.min(1,(Date.now()-t)/(C.t*1000)):0,fase=f>=1?2:f>.45?1:0,meu=G.temLote(p.q.lote),k=c+'|'+(c?fase:'')+'|'+meu;
  if(k!==p.k){if(p.g)scene.remove(p.g);p.k=k;const g=grupo(canteiro());
   if(!meu)g.children[0].traverse(o=>{if(o.isMesh){o.material.transparent=true;o.material.opacity=.45;o.castShadow=false}});
   else if(c)g.add(plantio(c,fase));
   g.children[0].scale.set(1.18,.8,1.18);p.g=por(g,p.q.x,p.q.y)}
  if(p.g&&c&&p.g.children[1])p.g.children[1].position.y=fase===2?Math.abs(Math.sin(time*3+i))*.04:0});
 while(cristais<S.cr.length){const c=por(cristal(S.cr[cristais]),1230+cristais*90,790+(cristais%2)*18);cristais++}
 if(cristais>S.cr.length){location.reload()}
 if(enfeites>S.dec.length)location.reload();
 while(enfeites<S.dec.length){const d=S.dec[enfeites++];let g;
  if(d.id==='coqueiro'){g=peca('PalmTree_4',130)}else if(d.id==='flores'){g=grupo(caixa(1.1,.2,.7,0xa06d3c,0,.1,0),...[0xff6b9a,0xffe14d,0xffffff,0xff8a2a,0xc98bff].map((c,i)=>esf(.14,c,-.4+i*.2,.34,(i%2)*.2-.1)))}
  else if(d.id==='banco')g=grupo(caixa(1.2,.1,.4,0xb98a55,0,.4,0),caixa(1.2,.35,.08,0xb98a55,0,.72,-.18),caixa(.1,.4,.35,0x5a3b22,-.45,.2,0),caixa(.1,.4,.35,0x5a3b22,.45,.2,0));
  else if(d.id==='poste')g=grupo(cil(.05,.08,1.8,0x2f5f6b,0,.9,0),esf(.17,0xfff2a8,0,1.9,0),cil(.02,.24,.2,0x2f5f6b,0,2.1,0));
  else{const pas=grupo(...[0xe2433b,0x2f8fe0,0xffcf33,0x49b04f].map((c,i)=>{const m=caixa(.4,.18,.04,c,Math.cos(i*1.57)*.22,Math.sin(i*1.57)*.22,0);m.rotation.z=i*1.57;return m}));pas.position.set(0,1.2,.08);g=grupo(cil(.04,.05,1.2,0x8a5c34,0,.6,0),pas);g.userData.gira=pas;copas.push(pas)}
  por(g,d.x,d.y)}
 for(const c of copas)if(c.parent?.userData.gira===c)c.rotation.z=time*3;;
 barcos.forEach((b,i)=>{b.position.y=Math.sin(time*1.6+i)*.07;b.rotation.z=Math.sin(time*1.1+i)*.04;b.rotation.y=.4});
 for(const r in nevoas){nevoas[r].visible=G.locked(r);if(nevoas[r].visible)for(const s of nevoas[r].children)s.position.x=s.userData.x+Math.sin(time*.25+s.userData.f)*.5}
 // câmera
 const alvo=cam||P;camera.userData.a={x:alvo.x,y:alvo.y};poeCamera(alvo.x,alvo.y,zm);
 sun.target.position.set(X(alvo.x),0,Z(alvo.y));sun.position.set(X(alvo.x)-9,18,Z(alvo.y)+8);
 const meia=Math.min(40,Math.max(14,camera.userData.d*.55));if(sun.shadow.camera.right!==meia){const c=sun.shadow.camera;c.left=c.bottom=-meia;c.right=c.top=meia;c.updateProjectionMatrix()}
 ren.render(scene,camera)}
const INC=.86; // inclinação da câmera (radianos a partir do chão)
function poeCamera(x,y,zm){if(!camera)return;const w=innerWidth,h=innerHeight;if(ren.domElement.width!==Math.round(w*ren.getPixelRatio())||ren.domElement.height!==Math.round(h*ren.getPixelRatio())){ren.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}
 // distância para caber ~19 unidades na largura (ou ~11 na altura) com zoom 1
 const t=Math.tan(camera.fov*Math.PI/360),d=Math.max(12/(2*t),Math.min(24,19)/(2*t*camera.aspect))/zm;camera.userData.d=d;
 camera.position.set(X(x),Math.sin(INC)*d,Z(y)+Math.cos(INC)*d);camera.lookAt(X(x),0,Z(y));camera.updateMatrixWorld()}
function chao(px,py){ray.setFromCamera(new T.Vector2(px/innerWidth*2-1,-py/innerHeight*2+1),camera);const p=ray.ray.intersectPlane(plano,tmp);return p?{x:p.x*U+WW/2,y:p.z*U/KZ+HH/2}:{x:0,y:0}}
function tela(x,y,alt=0){tmp.set(X(x),alt,Z(y)).project(camera);return{x:(tmp.x+1)/2*innerWidth,y:(1-tmp.y)/2*innerHeight,v:tmp.z<1&&Math.abs(tmp.x)<1.1&&Math.abs(tmp.y)<1.1}}
// objeto em cima do qual a pessoa tocou (considera a altura, não só o chão)
function sobre(px,py,itens){let m=null,md=1;for(const it of itens){const a=tela(it.x,it.y,0),b=tela(it.x,it.y,it.alt);if(!a.v&&!b.v)continue;const r=Math.max(18,Math.abs(tela(it.x+it.r,it.y).x-a.x));
  const dy=b.y-a.y,dx=b.x-a.x,l2=dx*dx+dy*dy||1,k=Math.max(0,Math.min(1,((px-a.x)*dx+(py-a.y)*dy)/l2)),d=Math.hypot(px-a.x-dx*k,py-a.y-dy*k)/r;if(d<md){md=d;m=it}}return m}

async function inicia(canvas,jogo,prog){G=jogo;ren=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio||1,1.6));ren.setSize(innerWidth,innerHeight);
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 scene=new T.Scene();scene.background=new T.Color(0xdfe8ea);camera=new T.PerspectiveCamera(30,innerWidth/innerHeight,1,500);
 scene.add(new T.HemisphereLight(0xf2f7ff,0x6f8a45,1.7));sun=new T.DirectionalLight(0xfff1d0,2.1);sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<760?1024:2048,innerWidth<760?1024:2048);sun.shadow.camera.near=1;sun.shadow.camera.far=60;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
 await carregar(prog);monta();ready=true;poeCamera(1250,900,1)}
window.R3={inicia,atualiza,chao,tela,sobre,poeCamera,get pronto(){return ready},get info(){return ren?.info.render}};
