// ENGINE: renderizador único, troca de cenas, retratos 3D e qualidade adaptativa.
import * as THREE from 'three';
import {Char} from './models.js?v=20261227r';
import {defOf} from './heroes.js?v=20261227r';
export const E={cur:null,time:0,fps:60,pause:false};
let R,cv,host,pr=1,acc=0,cnt=0;
export function init(canvas,parent){cv=canvas;host=parent;R=E.R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.autoClear=true;pr=Math.min(devicePixelRatio||1,2);resize();new ResizeObserver(resize).observe(parent);
 let last=performance.now();R.setAnimationLoop(t=>{let dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(document.hidden||E.manual)return;frame(dt)});
 cv.addEventListener('webglcontextlost',e=>e.preventDefault())}
export function frame(dt){E.time+=dt;thumbs();if(E.cur&&!E.pause){E.cur.update(dt);R.render(E.cur.scene,E.cur.camera);acc+=dt;cnt++;if(cnt>=90){E.fps=cnt/acc;if(E.fps<40&&pr>1.1&&!E.manual){pr=Math.max(1,pr-.3);resize()}acc=cnt=0}}}
export function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setPixelRatio(pr);R.setSize(w,h,false);E.w=w;E.h=h;E.cur?.resize?.(w,h)}
export function quality(hq){pr=hq?Math.min(devicePixelRatio||1,2):1;R.shadowMap.enabled=!!hq;resize();E.cur?.scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}
export function show(v){E.cur?.leave?.();E.cur=v;v.resize?.(E.w,E.h);v.enter?.()}
export const ptH=()=>E.h*pr*.9;
// retratos
const TH=new Map(),Q=[];let ts;
export const thumb=(id,big=0)=>TH.get(id+(big?'!':''))||'';
export function want(id,big=0){const k=id+(big?'!':'');if(!TH.has(k)&&!Q.includes(k))big?Q.unshift(k):Q.push(k)}
export function redo(id){for(const k of[id,id+'!'])if(TH.delete(k)||document.querySelector(`img[data-th="${k}"]`))want(id,k.endsWith('!'))}
function thumbs(){if(!Q.length||!R)return;const k=Q.shift();if(TH.has(k))return;const big=k.endsWith('!'),id=big?k.slice(0,-1):k,def=defOf(id);if(!def)return;
 if(!ts){ts=new THREE.Scene();ts.add(new THREE.HemisphereLight('#fff6e8','#6a7aa0',2.1));const d=new THREE.DirectionalLight('#fff1d8',2.6);d.position.set(-3,5,6);ts.add(d);ts.cam=new THREE.PerspectiveCamera(22,1,.1,50)}
 const c=new Char(def,{shadow:false});
 // foto = o PRÓPRIO modelo 3D em POSE DE ATAQUE, fundo transparente (clearColor alfa 0).
 // Congela no FIM DO PREPARO (p≈0,38: arma erguida/puxada, prestes a golpear) — no impacto
 // (p≈0,55) o braço já desceu e a foto lia como pose parada. Depois segura o p e roda
 // updates extras p/ a suavização dos ossos (rate 22) alcançar a pose-alvo sem avançar o golpe.
 // Golpes de giro/mortal (de costas) e sutis (acorde/leitura/sopro): pula p/ o próximo.
 for(let i=0;i<16;i++)c.update(.05);
 c.play('attack',1);for(let i=0;i<4&&['giro','rasteira','mortal','rodopio','solo','tiroGiro','acorde','leitura','sopro'].includes(c.mv);i++)c.play('attack',1);
 for(let i=0;i<23;i++)c.update(1/60);
 for(let i=0;i<14;i++){c.at=.35;c.update(1/30)}
 const g=c.root;g.rotation.y=big?-.3:-.38;ts.add(g);const kd=c.M.kind,s=def.look.s||1;
 // enquadramento corpo/tronco inteiro: altura do modelo + margem p/ arma erguida
 const H=Math.max(c.height,1.1*s),y=H*.52,d=H*3.05*(kd=='beast'?1.18:def.look.b=='big'?1.1:1);if(kd=='beast')g.rotation.y=-.55;
 const px=big?Math.min(512,R.domElement.width,R.domElement.height):Math.min(256,R.domElement.width,R.domElement.height),v=px/pr,cam=ts.cam;cam.position.set(0,y+.25*s,d);cam.lookAt(0,y,0);
 R.setScissorTest(true);R.setScissor(0,0,v,v);R.setViewport(0,0,v,v);R.setClearColor(0,0);R.clear();R.render(ts,cam);const o=document.createElement('canvas');o.width=o.height=px;o.getContext('2d').drawImage(R.domElement,0,R.domElement.height-px,px,px,0,0,px,px);R.setScissorTest(false);R.setViewport(0,0,E.w,E.h);
 const u=o.toDataURL('image/webp',.9);TH.set(k,u);ts.remove(g);c.dispose();document.querySelectorAll(`img[data-th="${k}"]`).forEach(i=>i.src=u)}
export {THREE};
