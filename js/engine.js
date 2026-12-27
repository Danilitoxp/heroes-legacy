// ENGINE: renderizador único, troca de cenas, retratos 3D e qualidade adaptativa.
import * as THREE from 'three';
import {Char} from './models.js?v=20261227zm';
import {ENEMIES,defOf} from './heroes.js?v=20261227zm';
export const E={cur:null,time:0,fps:60,pause:false};
let R,cv,host,pr=1,acc=0,cnt=0;
export function init(canvas,parent){cv=canvas;host=parent;R=E.R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.autoClear=true;pr=topo();resize();new ResizeObserver(resize).observe(parent);
 let last=performance.now();R.setAnimationLoop(t=>{let dt=Math.min(.1,Math.max(0,(t-last)/1000));last=t;if(document.hidden||E.manual)return;frame(dt)});
 cv.addEventListener('webglcontextlost',e=>e.preventDefault())}
// Full HD garantido: o lado menor da tela nunca é desenhado com menos de 1080 linhas. Começa na resolução nativa do aparelho;
// se faltar fôlego, primeiro desce até exatos 1080, depois atualiza a sombra em quadros alternados. Nunca borra a imagem.
E.fhd=()=>1080/Math.max(200,Math.min(host.clientWidth||393,host.clientHeight||393));
let eco=0,leve=0;const topo=()=>eco?Math.max(1,E.fhd()*2/3):Math.max(E.fhd(),Math.min(devicePixelRatio||1,3,Math.sqrt(4.2e6/Math.max(1,host.clientWidth*host.clientHeight))));
export function frame(dt){E.time+=dt;for(let i=0,n=E.pause?4:1;i<n&&Q.length;i++)thumbs();if(E.cur&&!E.pause){if(leve){R.shadowMap.autoUpdate=false;if(++leve%2)R.shadowMap.needsUpdate=true}E.cur.update(dt);if(E.cur.render)E.cur.render(R);else R.render(E.cur.scene,E.cur.camera);acc+=dt;cnt++;if(cnt>=90){E.fps=cnt/acc;if(E.fps<40&&!E.manual&&!eco){if(pr>E.fhd()+.01){pr=E.fhd();resize()}else if(!leve)leve=1}acc=cnt=0}}}
export function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;if(!eco)pr=Math.max(pr,E.fhd());R.setPixelRatio(pr);R.setSize(w,h,false);E.w=w;E.h=h;E.cur?.resize?.(w,h)}
export function quality(hq){eco=hq?0:1;pr=topo();R.shadowMap.enabled=!!hq;resize();E.cur?.scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}
export function show(v){E.cur?.leave?.();E.cur=v;v.resize?.(E.w,E.h);v.enter?.()}
export const ptH=()=>E.h*pr*.9;
// retratos
const TH=new Map(),Q=[];let ts;
export const thumb=(id,big=0)=>TH.get(id+(big?'!':''))||'';
export function want(id,big=0){const k=id+(big?'!':'');if(!TH.has(k)&&!Q.includes(k))big?Q.unshift(k):Q.push(k)}
export function redo(id){for(const k of[id,id+'!'])if(TH.delete(k)||document.querySelector(`img[data-th="${k}"]`))want(id,k.endsWith('!'))}
function thumbs(){if(!Q.length||!R)return;const k=Q.shift();if(TH.has(k))return;const big=k.endsWith('!'),id=big?k.slice(0,-1):k,def=defOf(id);if(!def)return;try{thumbRender(k,big,id,def)}catch(e){console.warn('thumb',id,e);TH.set(k,'');try{R.setScissorTest(false);R.setViewport(0,0,E.w,E.h)}catch{}}}
function thumbRender(k,big,id,def){
 if(!ts){ts=new THREE.Scene();ts.add(new THREE.HemisphereLight('#fff6e8','#6a7aa0',2.1));const d=new THREE.DirectionalLight('#fff1d8',2.6);d.position.set(-3,5,6);ts.add(d);ts.cam=new THREE.PerspectiveCamera(22,1,.1,50)}
 const c=new Char(def,{shadow:false});
 // foto = o PRÓPRIO modelo 3D em POSE DE ATAQUE, fundo transparente (clearColor alfa 0).
 // Congela no FIM DO PREPARO (p≈0,38: arma erguida/puxada, prestes a golpear) — no impacto
 // (p≈0,55) o braço já desceu e a foto lia como pose parada. Depois segura o p e roda
 // updates extras p/ a suavização dos ossos (rate 22) alcançar a pose-alvo sem avançar o golpe.
 // Golpes de giro/mortal (de costas) e sutis (acorde/leitura/sopro): pula p/ o próximo.
 for(let i=0;i<16;i++)c.update(.05);
 const bl=c.M.bl;if(bl){c.luta=1;c.t=1.2;for(let i=0;i<30;i++)c.update(1/30)}else c.play('attack',1);for(let i=0;i<4&&['giro','rasteira','mortal','rodopio','solo','tiroGiro','acorde','leitura','sopro'].includes(c.mv);i++)c.play('attack',1);
 for(let i=0;i<23;i++)c.update(1/60);
 for(let i=0;i<14&&!bl;i++){c.at=.35;c.update(1/30)}
 const g=c.root;g.rotation.y=big?-.3:-.38;ts.add(g);const kd=c.M.kind,s=def.look.s||1;
 // enquadramento BUSTO/ROSTO grande (referencia): camera perto, mirando cabeca/tronco,
 // arma/braco de ataque entrando no quadro; fundo transparente, cor por estado no CSS.
 // Mira a partir do osso da cabeca na pose congelada (vale p/ Meshy e procedural).
 g.updateMatrixWorld(true);
 const H=Math.max(c.height,1.1*s),hb=c.bones.head?c.bones.head.getWorldPosition(new THREE.Vector3()).y:null;
 let y,V; // y=mira, V=altura visivel no plano do personagem
 if(kd=='beast'){g.rotation.y=-.55;y=H*.62;V=H*.95}
 else if(kd=='blob'){y=H*.44;V=H*.86}
 else if(kd=='float'){y=H*.61;V=H*.68}
 else if(bl&&kd!='human'){g.rotation.y=kd=='quad'||kd=='dragao'?-.62:-.42;y=H*({broto:.56,gelatina:.52,quad:.68,dragao:1.0,escorpiao:.5,djinn:.76}[kd]??.62);V=H*({broto:1.2,gelatina:1.35,quad:1.12,dragao:.95,escorpiao:1.35,djinn:.62}[kd]??.78)}
 else if(c.M.bl){g.rotation.y=-.3;y=(hb??H*.7)+H*.03;V=H*(def.look.b=='big'?.6:def.look.b=='small'?.78:.6)}
 else if(c.M.mesh){y=(hb??H*.58)+H*.10;V=H*(def.look.b=='big'?.66:def.look.b=='small'?.70:.60)}
 else{y=(hb??H*.72)-H*.08;V=H*(def.look.b=='big'?.66:def.look.b=='small'?.80:.72)}
 // inimigos em foto grande (apresentação de chefe): corpo inteiro
 if(big&&ENEMIES[id]&&c.M.bl){y=H*(kd=='dragao'?.85:.56);V=H*({quad:1.35,dragao:1.75,escorpiao:1.7,gelatina:1.5}[kd]??1.32)}else if(big&&ENEMIES[id]){y=H*(kd=='beast'?.78:.54);V=H*(kd=='beast'?2.2:1.4)}
 const px=big?Math.min(1024,R.domElement.width,R.domElement.height):Math.min(384,R.domElement.width,R.domElement.height),v=px/pr,cam=ts.cam;
 // captura com validacao: quadro vazio ou preto opaco (camera dentro do modelo) tenta de
 // novo mais longe; nunca entrega dataURL preto p/ o cartao
 const captura=(yy,VV)=>{const d=VV/(2*Math.tan(ts.cam.fov*Math.PI/360));cam.position.set(0,yy+H*.05,d);cam.lookAt(0,yy,0);
  R.setScissorTest(true);R.setScissor(0,0,v,v);R.setViewport(0,0,v,v);R.setClearColor(0,0);R.clear();R.render(ts,cam);
  const o=document.createElement('canvas');o.width=o.height=px;const cx=o.getContext('2d');cx.drawImage(R.domElement,0,R.domElement.height-px,px,px,0,0,px,px);
  R.setScissorTest(false);R.setViewport(0,0,E.w,E.h);
  try{const pxd=cx.getImageData(0,0,px,px).data;let op=0,lum=0;for(let i=0;i<pxd.length;i+=16){if(pxd[i+3]>10){op++;lum+=(pxd[i]+pxd[i+1]+pxd[i+2])/765}}const tot=pxd.length/16,frac=op/tot;return{o,ok:frac>.02&&!(frac>.95&&lum/Math.max(1,op)<.05)}}catch{return{o,ok:true}}};
 let cap=captura(y,V);if(!cap.ok)cap=captura(H*.5,V*1.9);
 const u=cap.ok?cap.o.toDataURL('image/webp',.9):'';TH.set(k,u);ts.remove(g);c.dispose();
 if(u)document.querySelectorAll(`img[data-th="${k}"]`).forEach(i=>i.src=u)}
export {THREE};
