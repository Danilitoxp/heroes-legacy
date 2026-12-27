// VISÕES 3D: hub, herói, invocação e batalha. Cada uma expõe scene, camera, update(dt).
import * as THREE from 'three';
import {Char,hasMesh,PROPS,toon,texHD} from './models.js?v=20261227zm';
import {HM} from './moves.js?v=20261227zm';
import {conjura,especial,aquece,enxame,voa,chao,col,choque,astro,peca} from './especiais.js?v=20261227zm';
import {tecnica,toque} from './tecnicas.js?v=20261227zm';
import {tecnica2,passiva} from './tecnicas2.js?v=20261227zm';
import * as SOM from './sons.js?v=20261227zm';
import {FALAS} from './vozes.js?v=20261227zm';
import {toca,fala,carregaVoz} from './audio.js?v=20261227zm';
import {FX,castFX,TEX} from './fx.js?v=20261227zm';
import {Build,box,cyl,sph} from './models.js?v=20261227zm';
import {finish} from './world.js?v=20261227zm';
import PEDESTAL from './m/pedestal.js?v=20261227zm';
import {geo} from './portal.js?v=20261227zm';
import {battleWorld} from './arena.js?v=20261227zm';
import {hubWorld,stageWorld,lights,HUBPOI} from './world.js?v=20261227zm';
import {E,ptH,show} from './engine.js?v=20261227zm';
import {HERO,ELEMS,RARC,defOf} from './heroes.js?v=20261227zm';
import {S} from './progress.js?v=20261227zm';
import {sfx,somCena} from './audio.js?v=20261227zm';
const V=THREE.Vector3,tmp=new V();const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const free=s=>s.traverse(o=>{if(o.isLight)o.dispose?.();if((o.isMesh||o.isPoints)&&!o.isSkinnedMesh){if(o.isInstancedMesh)o.dispose();if(!o.userData.keep)o.geometry.dispose();[].concat(o.material).forEach(m=>m.dispose())}});
// ---------------- HUB
export class HubView{
 constructor(){const w=hubWorld();this.w=w;this.scene=w.scene;this.alvos=w.alvos;this.camera=new THREE.PerspectiveCamera(46,.5,1,220);this.yaw=0;this.ty=0;this.fx=new FX(this.scene);this.fx.ambient('#ffe9a0',[7,5,18],1);this.poi=HUBPOI.map(([id,n,p])=>({id,n,v:new V(...p)}));this.labels=new Map();this.ray=new THREE.Raycaster();this.efeito=null;this.pressionado=null;
  const ringGeo=new THREE.RingGeometry(.9,1,48).rotateX(-Math.PI/2);
  this.aneis=[0,1].map(()=>{const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:'#ffd35a',transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));m.visible=false;m.renderOrder=5;this.scene.add(m);return m})}
 enter(){}
 sync(){}
 resize(w,h){this.camera.aspect=w/h;const a=w/h;this.camera.fov=30;this.camera.setViewOffset(w,h,0,h*.075,w,h);this.dist=Math.max(26,29*Math.pow(1.9/a,.55));this.camera.updateProjectionMatrix()} // camera mais longe: predios espalhados com respiro, centralizado/de frente
 drag(dx){this.ty=Math.max(-.6,Math.min(.6,this.ty-dx*.003))}
 // toque no predio: raycast em proxies invisiveis alinhados aos props (+ perto do rotulo como reserva)
 alvoEm(px,py){this.camera.updateMatrixWorld();this.ray.setFromCamera(new THREE.Vector2(px/E.w*2-1,-(py/E.h)*2+1),this.camera);
  const hits=this.ray.intersectObjects(Object.values(this.alvos).map(a=>a.proxy),false);
  if(hits.length)return hits[0].object.userData.poi;
  let best=null,bd=72;for(const q of this.poi){tmp.copy(q.v).project(this.camera);const x=(tmp.x*.5+.5)*E.w,y=(-tmp.y*.5+.5)*E.h,d=Math.hypot(x-px,y-py);if(d<bd){bd=d;best=q.id}}
  return best}
 // delineado branco: copia da malha expandida ao longo das normais, material branco BackSide
 contorno(a){if(a.contornoPronto||!a.obj)return;a.contornoPronto=true;a.obj.updateWorldMatrix(true,true);
  const ws=new THREE.Vector3();a.obj.getWorldScale(ws);const esp=.06/Math.max(.2,ws.x);
  const mat=new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.BackSide,transparent:true,opacity:0,depthWrite:false});
  mat.onBeforeCompile=sh=>{sh.uniforms.uEsp={value:esp};sh.vertexShader='uniform float uEsp;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*uEsp;')};
  mat.customProgramCacheKey=()=>'contorno-branco';a.contornoMat=mat;a.contornos=[];
  const meshes=[];a.obj.traverse(o=>{if(o.isMesh&&!o.userData.contorno)meshes.push(o)});
  for(const m of meshes){const c=new THREE.Mesh(m.geometry,mat);c.userData.contorno=1;c.visible=false;c.renderOrder=4;c.frustumCulled=false;m.add(c);a.contornos.push(c)}}
 mostrar(id){const a=this.alvos[id];if(!a)return;this.contorno(a);
  if(a.contornoMat)a.contornoMat.opacity=1;a.contornos?.forEach(c=>c.visible=true);
  this.labels.get(id)?.classList.add('tocado');
  const p=a.seguir?a.seguir():null;
  this.aneis.forEach((m,i)=>{m.visible=true;m.position.set(p?p.x:a.x,p?p.y:a.ringY,p?p.z:a.z);m.rotation.set(0,0,0);if(p){m.lookAt(this.camera.position);m.rotateX(Math.PI/2)}});this.anelAlvo=a}
 esconder(id){const a=this.alvos[id];if(!a)return;
  if(a.contornoMat)a.contornoMat.opacity=0;a.contornos?.forEach(c=>c.visible=false);
  this.labels.get(id)?.classList.remove('tocado');
  if(a.obj&&a.baseScale)a.obj.scale.copy(a.baseScale);
  a.obj?.traverse(o=>{const u=o.material?.userData?.u;if(u)u.uFlash.value=0});
  if(this.anelAlvo==a){this.aneis.forEach(m=>m.visible=false);this.anelAlvo=null}}
 pressionar(id){if(this.efeito)return;if(this.pressionado&&this.pressionado!=id)this.esconder(this.pressionado);this.pressionado=id;this.mostrar(id)}
 soltar(){if(this.pressionado&&!this.efeito)this.esconder(this.pressionado);this.pressionado=null}
 feedback(id,done){if(this.efeito){done?.();return}this.pressionado=null;this.mostrar(id);this.efeito={id,t0:performance.now(),done}}
 update(dt){const t=E.time;this.w.tick(t);this.yaw+=(this.ty-this.yaw)*Math.min(1,dt*5);const d=this.dist,p=.19+Math.sin(t*.3)*.005,y=this.yaw*.1+Math.sin(t*.17)*.014,X=this.yaw*2.4;this.camera.position.set(X+Math.sin(y)*Math.cos(p)*d,Math.sin(p)*d+2.2,Math.cos(y)*Math.cos(p)*d-1.6);this.camera.lookAt(X,3.0,-1.6);
  // feedback do toque: delineado branco + anel dourado expandindo + leve bounce/brilho (~420ms)
  const ativo=this.efeito?.id||this.pressionado;
  if(ativo){const a=this.alvos[ativo],k=this.efeito?Math.min(1,(performance.now()-this.efeito.t0)/420):.35+Math.sin(t*9)*.08;
   if(a){const p=a.seguir?a.seguir():null;
    this.aneis.forEach((m,i)=>{const kk=Math.max(0,Math.min(1,k*1.25-i*.22));m.visible=kk<1;m.position.set(p?p.x:a.x,p?p.y:a.ringY,p?p.z:a.z);if(p){m.lookAt(this.camera.position);m.rotateX(Math.PI/2)}const rr=a.raio*(.55+1.25*kk);m.scale.set(rr,1,rr);m.material.opacity=.95*(1-kk)});
    if(this.efeito&&a.obj&&a.baseScale){const b=Math.sin(Math.PI*k);a.obj.scale.copy(a.baseScale).multiplyScalar(1+.05*b);
     a.obj.traverse(o=>{const u=o.material?.userData?.u;if(u&&!o.userData.contorno)u.uFlash.value=.32*b});
     if(a.contornoMat)a.contornoMat.opacity=k<.72?1:1-(k-.72)/.28}}
   if(this.efeito&&k>=1){const {id,done}=this.efeito;this.efeito=null;this.esconder(id);done?.()}}
  this.fx.update(dt,ptH());this.camera.updateMatrixWorld();for(const q of this.poi){const el=this.labels.get(q.id);if(!el)continue;tmp.copy(q.v).project(this.camera);const hw=(el._w||=el.offsetWidth/2),x=Math.max(hw+4,Math.min(E.w-hw-4,(tmp.x*.5+.5)*E.w)),yy=Math.max(56,Math.min(E.h-64,(-tmp.y*.5+.5)*E.h));el.style.transform=`translate(${x-hw}px,${yy}px)`}}
}
// ---------------- HERÓI
// Ficha do herói: a cena é desenhada só dentro da janela do painel (.fJan); em volta fica o fundo escurecido.
export class HeroView{
 constructor(){const s=this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(30,1,.5,60);
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,8,128,128,165);r.addColorStop(0,'#d9782a');r.addColorStop(.42,'#7a3c18');r.addColorStop(1,'#23110a');g.fillStyle=r;g.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;s.background=t;
  lights(s,{hemi:['#fff0e0','#6a4a5a',1.75],dl:['#fff0d6',2.7]},{r:4,pos:[-3,6,5]});const k=new THREE.DirectionalLight('#ffa050',1.5);k.position.set(2,3,-5);s.add(k);
  const uB={value:.95},m=o=>{const x=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,...o});x.onBeforeCompile=q=>{q.uniforms.uB=uB;q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=outgoingLight*.45+vColor.rgb*uB;\n#include <opaque_fragment>').replace('void main() {','uniform float uB;\nvoid main() {')};return x};
  this.ped=new THREE.Group();this.ped.scale.set(.8,.8,.8);this.ped.position.y=-.01;for(const[k,o]of[['pedra',{}],['ouro',{roughness:.35,metalness:.5}]]){const x=new THREE.Mesh(geo(PEDESTAL[k]),m(o));x.receiveShadow=true;this.ped.add(x)}this.joia=new THREE.MeshBasicMaterial({color:'#7fe0ff'});this.ped.add(new THREE.Mesh(geo(PEDESTAL.joia),this.joia));s.add(this.ped);
  this.bg=new THREE.Scene();new THREE.TextureLoader().load('ui/fundo-escuro.webp?v=20261227zm',x=>{x.colorSpace=THREE.SRGBColorSpace;this.bg.background=this.tx=x;this.cobre()});this.bg.background=new THREE.Color('#1a1220');
  // feixe do avanço: cilindro de luz e dois anéis que sobem
  const lz=(g,f)=>{const x=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{a:{value:0},t:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float a,t;void main(){'+f+'}'}));x.renderOrder=5;x.visible=false;s.add(x);return x};
  this.fei=lz(new THREE.CylinderGeometry(1.25,1.05,7,36,1,true).translate(0,3.5,0),'float r=.62+.38*sin(v.x*38.+t*2.)*sin(v.x*17.-t*3.);float f=pow(1.-v.y,1.3)*r;gl_FragColor=vec4(mix(vec3(1.,.72,.2),vec3(1.,.97,.8),f)*f*1.25,f*a);');
  this.cha=lz(new THREE.CircleGeometry(1.75,48).rotateX(-Math.PI/2).translate(0,.05,0),'float d=length(v-.5)*2.;float f=pow(max(0.,1.-d),.9);gl_FragColor=vec4(vec3(1.,.93,.7)*f*1.5,f*a);');
  this.an=[0,1].map(()=>lz(new THREE.TorusGeometry(1.25,.07,8,56).rotateX(Math.PI/2),'gl_FragColor=vec4(1.,.82,.3,a);'));this.av=9;
  this.fx=new FX(s);this.fx.cam=this.camera;this.rot=-.3;this.vr=0;this.n=0}
 set(id,skin){if(this.c)this.c.dispose();this.id=id;const d=defOf(id),cor=ELEMS[d.e]?.c||'#fff';this.c=new Char(d,{skin});this.c.trilha=1;this.scene.add(this.c.root);this.rot=-.3;this.fx.clear();this.fx.ambient(cor,[2.4,3.5,4],1.2);this.fx.ring(0,0,1.5,cor,.7);this.joia.color.set(cor);this.nx=5;fala(id,0,{espera:1});texHD(id).catch(()=>{})}
 cobre(){const x=this.tx;if(!x||!this.w)return;const a=this.w/this.h,b=16/9;x.repeat.set(Math.min(1,a/b),Math.min(1,b/a));x.offset.set((1-x.repeat.x)/2,(1-x.repeat.y)/2)}
 resize(w,h){this.w=w;this.h=h;this.n=0;this.cobre()}
 // posição da janela em fração da tela: não depende do giro nem da escala
 leave(){this.demo?.fim();this.demo=null}
 medir(){const u=document.querySelector('#ui'),e=document.querySelector('.dJan.gr')||document.querySelector('.dJan,.fJan');if(!e)return;this.dm=e.classList.contains('dJan')&&!!this.demo;let x=0,y=0;for(let n=e;n&&n!=u&&n.id!='modal';n=n.offsetParent){x+=n.offsetLeft+(n!=e?n.clientLeft:0);y+=n.offsetTop+(n!=e?n.clientTop:0)}const W=u.clientWidth,H=u.clientHeight;this.j=[x/W,y/H,e.offsetWidth/W,e.offsetHeight/H]}
 drag(dx){if(this.dm)return;this.rot+=dx*.012;this.vr=dx*.012}
 avanca(){this.av=0;this.c.play('win');this.fx.burst(0,.4,0,['#ffd35a','#fff7d0','#8ef07a'],40,5,{up:1})}
 act(){if(this.dm)return;const c=this.c;if(c.st=='win')c.st='idle';if(c.st!='idle')return;const k=(this.k=((this.k||0)+1)%3);if(k==1){c.play('ult',1.25);SOM.conjura({el:c.def.e});fala(this.id,1);conjura(this.fx,{def:c.def,x:0,z:0,side:1,face:0},ELEMS[c.def.e].c)}else if(k==2){c.play('win');fala(this.id,2)}else{c.play('attack',.7);const u={def:c.def,el:c.def.e,cls:c.def.c,s:{rng:['mago','arqueiro','suporte','curandeiro'].includes(c.def.c)?6:1.5}};u.s.rng>3?SOM.dispara(u):SOM.golpe(u,c.mv);fala(this.id,3)}this.nx=6}
 update(dt){if(this.dm&&this.demo?.v){this.demo.update(dt);return}if(this.av<2.1){const t=this.av+=dt,a=Math.min(1,t*6)*Math.max(0,Math.min(1,(2-t)*1.6));for(const m of[this.fei,this.cha]){m.visible=a>0;m.material.uniforms.a.value=a;m.material.uniforms.t.value=t*2}this.an.forEach((m,i)=>{const k=(t-.25-i*.45)/1.1;m.visible=k>0&&k<1;if(m.visible){m.position.y=.1+k*k*2.9;m.scale.setScalar(1.15-k*.35);m.material.uniforms.a.value=(1-k)*.95}})}this.rot+=this.vr*.9;this.vr*=.88;const c=this.c;if(c){c.root.rotation.y=this.rot;if(c.st=='win'&&c.at>2.2)c.st='idle';this.nx-=dt;if(this.nx<0){this.nx=7;c.play('attack',.8)}c.update(dt);const h=Math.max(1.7,c.height),D=Math.max(5.7,h*2.75);const sb=Math.max(0,c.yo);this.sb=(this.sb||0)+(sb-(this.sb||0))*Math.min(1,dt*9);const k=1+this.sb*.16;this.camera.position.set(0,h*.5+D*.3*k+this.sb*.5,D*.95*k);this.camera.lookAt(0,h*.5-.13+this.sb*.62,0);this.camera.updateMatrixWorld()}this.fx.update(dt,ptH())}
 render(R){if(this.n--<=0){this.n=12;this.medir()}const z=R.getSize(this.z||=new THREE.Vector2()),W=z.x,H=z.y;R.setScissorTest(false);R.setViewport(0,0,W,H);R.render(this.bg,this.camera);const j=this.j;if(j){const x=j[0]*W,w=j[2]*W,h=j[3]*H,y=H-j[1]*H-h;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();R.setScissorTest(true);R.setScissor(x,y,w,h);R.setViewport(x,y,w,h);if(this.dm&&this.demo?.v)this.demo.render(R,w/h);else R.render(this.scene,this.camera)}R.setScissorTest(false);R.setViewport(0,0,W,H)}
}
// ---------------- INVOCAÇÃO
export {SummonView} from './portal.js?v=20261227zm';
// ---------------- FONTE DOS DESEJOS (baús 3D Meshy sobre a câmara do tesouro)
// Fundo tesouro.webp como plano da cena (cover calculado no resize); HTML (placas/painel)
// fica por cima. Baú x_bau: peça única do Meshy dividida em base+tampa pelo plano da
// emenda (y=0.835 no modelo normalizado: largura 2, altura 1.439, prof 1.449) — a tampa
// gira na dobradiça traseira. Triângulos que cruzam a emenda vão p/ o lado do centróide;
// o brilho interno + flash escondem o serrilhado. Sem x_bau carregado: ok=false e a tela
// volta aos baús em imagem (fallback no main).
const BAU_TAMPA=.835;
export class FonteView{
 constructor(){this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(34,.5,.5,80);this.fx=new FX(this.scene);this.fx.ambient('#ffd35a',[7,3.4,3],.8);this.ok=false;this.built=false;this.t=0;this.ab=null;this.modo='diamantes';this.bauS=.8;this.bauY=.82;this.centroY=1.45;
  this.scene.add(new THREE.HemisphereLight('#fff3d6','#4a2c50',1.9));
  const dl=new THREE.DirectionalLight('#ffe9b8',2.4);dl.position.set(-3,6,7);this.scene.add(dl);
  this.luz=new THREE.PointLight('#ffd35a',0,9,1.6);this.luz.position.set(0,2,2.2);this.scene.add(this.luz);
  // fundo: plano com tesouro.webp em cover (mesma imagem do CSS, cache do navegador)
  this.bgTex=null;this.bg=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#2a1608',fog:false,depthWrite:false}));
  this.bg.position.z=-7;this.bg.renderOrder=-9;this.bg.frustumCulled=false;this.scene.add(this.bg);
  const im=new Image();im.src=new URL('../tesouro.webp?v=20261227zm',import.meta.url).href;
  im.decode().then(()=>{const tx=new THREE.Texture(im);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=16;tx.needsUpdate=true;this.bgTex=tx;this.bg.material.map=tx;this.bg.material.color.set('#ffffff');this.bg.material.needsUpdate=true;this.resize(this.vw||844,this.vh||390)}).catch(()=>{});
  this.baus=[]}
 garantir(){if(this.built)return this.ok;const p=PROPS.get('x_bau');if(!p)return false;
  // divide a malha em base/tampa pelo centróide do triângulo (atributos compartilhados)
  const pos=p.g.attributes.position,idx=p.g.index.array,base=[],tampa=[];
  for(let i=0;i<idx.length;i+=3){const cy=(pos.getY(idx[i])+pos.getY(idx[i+1])+pos.getY(idx[i+2]))/3;(cy>BAU_TAMPA?tampa:base).push(idx[i],idx[i+1],idx[i+2])}
  const geoDe=l=>{const g=p.g.clone();g.setIndex(l);return g},gBase=geoDe(base),gTampa=geoDe(tampa);
  for(let i=0;i<4;i++){const raro=i==3,g=new THREE.Group();
   const mat=toon({map:p.t,vertexColors:false,rim:.35});mat.side=THREE.DoubleSide;
   if(raro){mat.userData.u.uTint.value.set('#e0b8ff');mat.userData.u.uHue.value=4.2}
   const mb=new THREE.Mesh(gBase,mat);mb.userData.keep=1;g.add(mb);
   const piv=new THREE.Group();piv.position.set(0,BAU_TAMPA,-.66);
   const mt=new THREE.Mesh(gTampa,mat);mt.userData.keep=1;mt.position.set(0,-BAU_TAMPA,.66);piv.add(mt);g.add(piv);
   // brilho interno (aparece quando a tampa abre) + sombra/glow no chão
   const glow=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.15).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:raro?'#e6b8ff':'#ffe9a8',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
   glow.position.y=BAU_TAMPA+.02;glow.renderOrder=3;g.add(glow);
   const sombra=new THREE.Mesh(new THREE.CircleGeometry(1.05,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#000000',transparent:true,opacity:.34,depthWrite:false}));
   sombra.position.y=-.14;sombra.scale.set(1.15,1,.62);g.add(sombra);
   const anel=new THREE.Mesh(new THREE.RingGeometry(.92,1.04,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:raro?'#c86aff':'#ffd35a',transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
   anel.position.y=-.12;anel.scale.set(1.15,1,.62);g.add(anel);
   g.scale.setScalar(this.bauS);this.scene.add(g);
   this.baus.push({g,piv,mat,glow,sombra,anel,raro,x:0,fase:i*1.37})}
  this.built=true;this.ok=true;this.reset();if(this.vw)this.resize(this.vw,this.vh);return true}
 enter(){this.garantir();this.reset()}
 leave(){if(this.ab)this.pular()}
 reset(){this.ab=null;this.luz.intensity=0;for(const b of this.baus){b.g.visible=true;b.piv.rotation.x=0;b.glow.material.opacity=0;b.mat.userData.u.uFlash.value=0;b.g.scale.setScalar(this.bauS);b.g.position.set(b.x,this.bauY,0);b.g.rotation.set(0,0,0)}}
 resize(w,h){this.vw=w;this.vh=h;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();
  const dist=7.5,tanV=Math.tan(this.camera.fov*Math.PI/360),tanH=tanV*w/h;
  // Grid .baus (CSS espelha estas contas): largura min(1180px,92%), gap 18;
  // topo clamp(104,21% da altura,200) e espaço do baú clamp(108,23%,230);
  // telas baixas (<=360): topo 88, espaço 78.
  const gw=Math.min(1180,w*.92),col=(gw-54)/4,x0=(w-gw)/2;
  const baixo=h<=360,top=baixo?88:Math.min(200,Math.max(104,h*.21)),esp=baixo?78:Math.min(230,Math.max(108,h*.23)),cy=top+esp/2;
  // Escala do baú proporcional à coluna E à altura disponível: a largura projetada
  // (modelo 2 + profundidade ao girar + pulso da abertura ≈ 2,68×escala) nunca passa
  // do passo entre colunas; a altura (1,439 + bob ≈ 1,72×escala) cabe no espaço.
  // Sem isso, em janela larga/alta o baú fixo .88 estourava a coluna e sobrepunha o vizinho.
  const px=h/(2*dist*tanV);
  this.bauS=Math.min(.88,(col+6)/(2.68*px),esp*1.08/(1.72*px));
  this.centroY=1.45;this.bauY=this.centroY-this.bauS*1.439/2;
  this.baus.forEach((b,i)=>{const fx=(x0+col*(i+.5)+18*i)/w;b.x=(fx*2-1)*tanH*dist;b.g.position.x=b.x;
   if(!this.ab){b.g.scale.setScalar(this.bauS);b.g.position.y=this.bauY}});
  const ndcY=1-2*cy/h;
  this.camY=this.centroY-ndcY*tanV*dist;this.dist=dist;
  // fundo cover: plano em z=-7 cobre a tela; textura recortada como background-size:cover
  const bd=dist+7,bh=2*tanV*bd*1.07,bw=bh*w/h;this.bg.scale.set(bw,bh,1);this.bg.position.y=this.camY;
  if(this.bgTex){const ia=1920/1080,sa=w/h,tx=this.bgTex;tx.wrapS=tx.wrapT=THREE.ClampToEdgeWrapping;
   if(sa>ia){tx.repeat.set(1,ia/sa);tx.offset.set(0,(1-ia/sa)/2)}else{tx.repeat.set(sa/ia,1);tx.offset.set((1-sa/ia)/2,0)}tx.needsUpdate=true}}
 // abertura: treme -> tampa abre com flash/partículas -> baú some em luz. Pulável.
 abrir(indices,cor='#ffd35a'){if(!this.ok)return Promise.resolve();this.reset();
  return new Promise(done=>{this.ab={t:0,dur:indices.length>1?2.74:2.2,indices,cor,done,pop:new Set()};somCena(['bau1'])})}
 pular(){if(!this.ab)return;const{done}=this.ab;this.ab=null;this.luz.intensity=0;for(const b of this.baus){b.g.visible=false}done?.()}
 update(dt){this.t+=dt;const t=this.t,ab=this.ab,bs=this.bauS,by=this.bauY,cy=this.centroY;
  if(ab){ab.t+=dt;const k=ab.t/ab.dur;
   ab.indices.forEach((bi,j)=>{const b=this.baus[bi];if(!b)return;const lt=Math.max(0,ab.t-j*.18); // tempo local (10x escalonado)
    // timeline 1x ≈2,2s: treme 0–.75 -> tampa abre .75–1,30 -> luz/partículas -> some 1,75–2,20
    const treme=Math.min(1,lt/.75),abre=Math.max(0,Math.min(1,(lt-.75)/.55)),some=Math.max(0,Math.min(1,(lt-1.75)/.45));
    if(lt<.75){const a=(.04+.17*treme)*bs;b.g.position.x=b.x+(Math.random()-.5)*a;b.g.position.y=by+Math.abs(Math.sin(lt*24))*.1*bs*treme;b.g.rotation.z=(Math.random()-.5)*.17*treme;b.g.rotation.y=Math.sin(lt*18)*.15*treme;
     if(Math.random()<dt*30)this.fx.part(b.x+(Math.random()-.5)*1.8*bs,cy+bs*(.3+Math.random()*.7),.6,{c:ab.cor,vy:1.3,l:.7,s:.22})}
    else{b.g.position.x=b.x;b.g.rotation.z=0;
     const e=1-Math.pow(1-abre,3),back=e+Math.sin(Math.min(1,abre)*Math.PI)*.12;
     b.piv.rotation.x=-1.85*back;b.glow.material.opacity=.95*abre*(1-some);
     b.g.position.y=by+Math.sin(Math.min(1,abre)*Math.PI)*.42*bs-some*.55*bs;
     b.g.rotation.y=Math.sin(Math.min(1,abre)*Math.PI)*.24;
     b.g.scale.setScalar(bs*(1+.14*Math.sin(Math.min(1,abre)*Math.PI))*(1-some*.92));
     b.mat.userData.u.uFlash.value=Math.max(0,Math.sin(Math.min(1,abre)*Math.PI))*.55+some*.6;
     if(abre>0&&!ab.pop.has(bi)){ab.pop.add(bi);if(ab.pop.size==1)somCena(['bau2']);
      this.luz.position.set(b.x,cy+bs*.8,2.2);this.luz.color.set(ab.cor);
      this.fx.burst(b.x,cy+bs*.45,.5,[ab.cor,'#ffd35a','#fff6d8'],52,4.8,{up:3.6,g:6,s:.32});
      this.fx.pillar(b.x,0,.85*bs,5.5*bs+1.2,ab.cor,.9);this.fx.ring(b.x,0,1.9*bs,ab.cor,.7,by-.1*bs);
      this.fx.orb(b.x,cy+bs*.5,.5,1.6*bs,ab.cor,.55)}
     if(abre>0&&some<1&&Math.random()<dt*55)this.fx.part(b.x+(Math.random()-.5)*1.5*bs,cy+bs*.4,.45,{c:Math.random()<.5?ab.cor:'#ffd35a',vy:2.4+Math.random()*1.9,vx:(Math.random()-.5)*1.7,g:4.5,l:.9,s:.28});
     if(some>=1)b.g.visible=false}});
   this.luz.intensity=ab.pop.size?26*(1-k)+6:0;
   if(k>=1){const{done}=ab;this.ab=null;this.luz.intensity=0;done?.()}}
  // idle bem visível: bob de ±16% da escala, balanço de ±0,5 rad, pulso e partículas subindo
  const idle=b=>{const bob=Math.sin(t*2.3+b.fase)*.16*bs;
   b.g.position.set(b.x,by+bob,0);b.g.rotation.y=Math.sin(t*1.25+b.fase)*.5;b.g.rotation.z=Math.sin(t*1.7+b.fase)*.045;
   b.g.scale.setScalar(bs*(1+Math.sin(t*2.3+b.fase+1.1)*.028));
   b.sombra.material.opacity=.34-bob/bs*.55;b.sombra.scale.set(1.15-bob/bs*.35,1,.62-bob/bs*.2);
   b.anel.material.opacity=(b.raro?.7:.5)+Math.sin(t*3.1+b.fase)*.24;
   b.glow.material.opacity=.1+Math.max(0,Math.sin(t*2.3+b.fase))*.1;
   if(Math.random()<dt*(b.raro?15:8))this.fx.part(b.x+(Math.random()-.5)*1.9*bs,by+bs*(.25+Math.random()*1.15),.55,{c:b.raro?'#e6b8ff':'#ffd35a',vy:.85,l:1.35,s:.22,a:.95})};
  if(ab)for(const b of this.baus)if(!ab.indices.includes(this.baus.indexOf(b)))idle(b);
  else for(const b of this.baus)idle(b);
  this.camera.position.set(Math.sin(t*.24)*.08,(this.camY??1.1)+Math.sin(t*.4)*.03,this.dist||7.5);
  this.camera.lookAt(0,this.camY??1.1,0);this.fx.update(dt,ptH())}
}

// ---------------- BATALHA
// sombra redonda sob os pés: separa a unidade do piso
let som;const sombra=()=>{if(som)return som;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,6,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.55,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return som=new THREE.CanvasTexture(c)};
const RESTO={terra:'folha',agua:'floco',fogo:'lasca',vento:'folha',trevas:'petala',luz:'pena'};
export class BattleView{
 constructor(sim,world,hud){this.sim=sim;this.hud=hud;const w=battleWorld(world);this.w=w;this.scene=w.scene;this.camera=new THREE.PerspectiveCamera(30,2,1,140);this.fx=new FX(this.scene);this.fx.cam=this.camera;this.cine=[];this.loot=[];this.hs=0;this.hold=0;this.dk=0;
  // véu escuro: apaga o cenário enquanto alguém conjura
  this.dark=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{a:{value:0}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform float a;varying vec2 v;void main(){gl_FragColor=vec4(.02,.015,.07,a*(.8+.2*dot(v,v)));}'}));this.dark.frustumCulled=false;this.dark.renderOrder=3;this.dark.visible=false;this.scene.add(this.dark);
  this.ret=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:TEX.mira,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));this.ret.renderOrder=6;this.ret.visible=false;this.scene.add(this.ret);
  this.fx.ambient(w.T.pcol,[9,5,20],world==2?3:1.4);this.m=new Map();this.acc=0;this.shake=0;this.slow=0;this.zoom=0;this.fc=new V();this.look=new V(.7,.4,-.1);this.spd=1;this.paused=false;this.intro=1.1;this.bz=0;carregaVoz(sim.units.filter(u=>u.def.r).map(u=>u.def.id));setTimeout(()=>{if(!this.dead)aquece(E.R,this.scene,this.camera)},60);for(const u of sim.units)if(!u.side)this.add(u)}
 resize(w,h){this.camera.aspect=w/h;const f=Math.tan(15*Math.PI/180);
  // câmera do alto (~43°) com a estrada em diagonal; afasta só em telas menos largas
  this.dist=Math.max(18.6,Math.min(25,10/(f*(w/h))));this.camera.updateProjectionMatrix()}
 leave(){this.dead=true;this.m.forEach(o=>o.c.dispose());free(this.scene);this.hud.clear()}
 add(u){const c=new Char(u.def,{skin:u.spec.skin});c.trilha=c.luta=1;const g=c.root;if(u.boss&&u.boss<1)g.scale.multiplyScalar(1.5),c.height*=1.5;else if(u.spec.elite)g.scale.multiplyScalar(1.22),c.height*=1.22;const s=1.04;g.scale.multiplyScalar(s);c.height*=s;g.position.set(u.x,0,u.z);g.rotation.y=u.face;this.scene.add(g);const col=ELEMS[u.el].c;
  const b=new THREE.Mesh(new THREE.PlaneGeometry(u.rad*3.1,u.rad*3.1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:sombra(),color:'#06101c',transparent:true,opacity:.62,depthWrite:false}));b.position.set(u.x,.07,u.z);this.scene.add(b);const o={u,c,b,col};this.m.set(u.id,o);this.hud.add(o);return o}
 P(u,k=.6){const o=this.m.get(u.id);return new V(o.c.root.position.x,o.c.height*k,o.c.root.position.z)}
 // posição estéreo de uma unidade na tela
 pan(u){const p=this.camera?tmp.set(u.x,.8,u.z).project(this.camera).x:0;return p*.6}
 ev(e){const f=this.fx,o=e.u&&(this.m.get(e.u.id)||(e.t=='spawn'?this.add(e.u):null)),c=o?.col;if(e.u&&!o)return;
  switch(e.t){
  case'spawn':f.pillar(e.u.x,e.u.z,.6,3,c,.5);f.ring(e.u.x,e.u.z,1.2,c,.5);break;
  case'wave':{if(!this.demo){if(e.i==0)toca('inicio',{v:.8,f:1});const L=this.sim.units.filter(u=>!u.side&&!u.dead);if(e.i==0&&L.length){const u=L[Math.random()*L.length|0];setTimeout(()=>{if(!this.dead&&!u.dead)this.diz(u,0)},900)}}const B=this.sim.units.find(u=>u.boss&&!u.dead);if(B&&B.boss>=1&&!this.demo){this.hold=3.1;const o=this.m.get(B.id);if(o){B.z=B.hz;B.x=B.hx;o.c.root.position.set(B.x,0,B.z);this.ent={o,t:0,f:0,k:B.def.id};this.hud.bossIntro(B,e.i,e.n,1);this.ent.o.c.root.visible=false;o.b.visible=false}}else if(B){this.hold=1.9;toca('chefe',{f:1});this.hud.bossIntro(B,e.i,e.n)}else this.hud.wave(e.i,e.n);if(e.i)for(const q of this.m.values())if(!q.u.side&&!q.u.dead)q.c.root.position.set(q.u.x,0,q.u.z);break}
  case'loot':this.drop(e);break;
  case'killEn':this.hud.num(this.P(e.u,1.15),'Energia +'+e.e,'ke');break;
  case'knock':toca('so2',{v:.4,pan:this.pan(e.u),min:.2});if(e.heavy)this.shake=Math.max(this.shake,.12);else{o.kt=.62;this.hud.num(this.P(e.u,1.1),'Derrubado','tx')}break;
  case'pas':{const x=e.u;passiva(f,x,o.c.height);toca('forte',{v:.4,pan:this.pan(x),min:.1});if(!x.side)this.hud.num(this.P(x,1.35),x.def.pas[0].n,'tn');break}
  case'tec':{const x=e.u,n=e.n;o.c.tn=n;o.c.play('tec',x.act.d);x.mv=o.c.mv;SOM.grita(x,n==2?3:4,.85);f.rune(x.x,x.z,n==2?1.35:1.05,c,.6,.8);if(!x.side){this.hud.num(this.P(x,1.2),x.def[n==2?'tec2':'tec'].n,'tn');this.hud.usou?.(x,n)}break}
  case'tecHit':{const u=e.u,q=e.n==2?u.def.tec2:u.def.tec,T=[];for(const z of q.fxs)for(const x of this.sim.pick(u,z))if(!T.includes(x))T.push(x);if(!T.length)break;const z=q.fxs[0];if(!(e.n==2?tecnica2:tecnica)(f,u,T,c))castFX(f,q.fx,u,T,c,{sm:1,r:z.r,line:z.a=='line'});SOM.tecnica(u,this.pan(u),e.n);if(e.n==2&&T.some(x=>x.side!=u.side)||['quake','fissure','geyser','beam'].includes(q.fx))this.shake=Math.max(this.shake,.08);break}
  case'atk':o.c.play('attack',e.d);e.u.mv=o.c.mv;{const u=e.u,p=this.pan(u);setTimeout(()=>{if(!this.dead&&!u.dead)SOM.golpe(u,o.c.mv,p)},e.d*250/this.spd)}SOM.grita(e.u,3,.22);if(e.u.s.rng<=3)setTimeout(()=>{if(this.dead||e.u.dead)return;const t=e.u.tg;if(t&&o.c.M.bl&&o.c.M.kind!='human'){const y=e.u.face+Math.PI/2,k=e.u.boss?1.7:1;for(const s of[1,-1])f.cres(t.x,.75,t.z,.95*k,s>0?'#fff4e0':c,y,{d:.2,s0:s*1.5,s1:-s*.3,tilt:-.1*s,gr:.8})}else if(t&&o.c.M.kind=='human')f.melee(o.c.mv,e.u.x,e.u.z,e.u.face,HM[e.u.def.id]?.c||c,e.u.boss?1.6:1)},e.d*380/this.spd);break;
  case'proj':{const a=this.P(e.a,.62),b=this.P(e.b,.5),q=ELEMS[e.a.el].c;const pj=HM[e.a.def.id]?.pj;if(pj&&!e.heal)f.own(a,b,HM[e.a.def.id].c,Math.max(.14,e.d),pj);else f.shot(a,b,e.heal?'#a8ffb0':q,Math.max(.12,e.d),{arrow:e.a.cls=='arqueiro',cres:!e.heal&&e.a.cls!='arqueiro'&&(e.a.el=='vento'||e.a.el=='trevas'),big:e.a.el=='agua'||e.a.el=='fogo'?.2:.15,h:e.a.cls=='arqueiro'?.3:.7});SOM.dispara(e.a,e.heal,this.pan(e.a));break}
  case'splash':f.ring(e.x,e.z,e.r,ELEMS[e.a.el].c,.35);break;
  case'dmg':{const t=this.m.get(e.b.id);if(!t)break;t.c.flash=Math.max(t.c.flash,e.dot?.2:.58);if(!e.dot)t.c.tranco((e.cr?1.35:.75)*(e.b.boss?.4:1));if(!e.dot){if(t.c.st=='idle'&&!e.b.boss)t.c.play('hit',.25);const p=this.P(e.b,.5);f.burst(p.x,p.y,p.z,ELEMS[e.a.el].c,e.cr?12:5,e.cr?4.4:2.6,{s:.2});f.flash(p,e.cr?1.5:.7,e.cr?'#ffe08a':ELEMS[e.a.el].c,.15);if(e.cr&&!e.a.side)this.hs=.045;SOM.acerta(e.a,e.cr,this.pan(e.b));if(!e.ult&&!e.a.side&&e.a.def.r)toque(f,e.a,p,e.cr);if(!e.b.side&&e.b.def.r){const h=e.b.hp/e.b.max;if(h<(e.b.gh??.62)){e.b.gh=h-.28;SOM.grita(e.b,5)}}}if(e.ult&&e.cr)this.shake=Math.max(this.shake,.07);this.hud.num(this.P(e.b,1),Math.round(e.d),e.cr?'cr':e.dot?'dt':e.b.side?'en':'al',e.em>1?1:0);break}
  case'heal':toca('lu1',{v:.3,pan:this.pan(e.u),min:.3});this.hud.num(this.P(e.u,1),'+'+Math.round(e.v),'he');for(let i=0;i<4;i++)f.part(e.u.x+(Math.random()-.5)*.6,.3,e.u.z+(Math.random()-.5)*.6,{c:'#8aff9a',vy:1.5,l:.7,s:.2});break;
  case'st':SOM.estado(e.k,this.pan(e.u));if(e.k=='freeze'){f.burst(e.u.x,.8,e.u.z,['#fff','#8fe6ff'],12,3);this.hud.num(this.P(e.u,1),'Congelado','tx')}else if(e.k=='stun')this.hud.num(this.P(e.u,1),'Atordoado','tx');else if(e.k=='silence')this.hud.num(this.P(e.u,1),'Silenciado','tx');else if(e.k=='shield'){f.orb(e.u.x,.8,e.u.z,1,'#9fd8ff',.4)}break;
  case'ult':o.c.play('ult',1.25);o.c.root.rotation.y=e.u.face;SOM.conjura(e.u);if(!e.u.side||e.u.def.r)this.diz(e.u,1);if(!conjura(f,e.u,c)){f.ring(e.u.x,e.u.z,1.6,c,.6);for(let i=0;i<16;i++){const a=Math.random()*6.28;f.part(e.u.x+Math.cos(a)*1.4,.2+Math.random(),e.u.z+Math.sin(a)*1.4,{c,vx:-Math.cos(a)*2.4,vz:-Math.sin(a)*2.4,vy:1,l:.6,s:.3})}f.rune(e.u.x,e.u.z,1.9,c,1,.95)}if(!e.u.side||e.u.boss>=1){this.cine.push({o,t:0,d:.74});this.zoom=1;this.fc.set(e.u.x,.9,e.u.z);this.hud.cut(e.u)}break;
  case'ultHit':{const u=e.u,fxs=u.def.ult.fxs,T=[];for(const q of fxs)if(!['allies','ally','me'].includes(q.a)||fxs.every(z=>['allies','ally','me'].includes(z.a)))for(const x of this.sim.pick(u,q))if(!T.includes(x))T.push(x);if(!especial(f,u,T,c))castFX(f,u.def.ult.fx,u,T,c);SOM.especial(u);if(!['heal','buff','shield'].includes(u.def.ult.fx))this.shake=Math.max(this.shake,.16);break}
  case'die':o.c.play('death',e.u.boss>=1?1.25:o.c.M.bl?.85:.7);if(o.c.M.bl&&e.u.side){const q=RESTO[e.u.el]||'lasca',n=e.u.boss?26:9;enxame(f,q,n,1.1,voa(e.u.x,.6,e.u.z,e.u.boss?4.5:2.4,{up:e.u.boss?5:3.2,g:q=='folha'||q=='petala'||q=='pena'?3:10,s:e.u.boss?.36:.22,cada:i=>({c:i%3?c:'#fff6e0'})}),{c})}toca('some',{v:e.u.side?.7:.5,pan:this.pan(e.u)});if(!e.u.side)SOM.grita(e.u,6);o.dt=0;f.burst(e.u.x,.6,e.u.z,[c,'#fff'],e.u.boss?50:16,e.u.boss?7:3.5);if(e.u.boss){this.shake=.3;this.slow=.7;sfx('boom')}this.hud.die(o);break;
  case'revive':o.c.play('revive');f.pillar(e.u.x,e.u.z,.9,6,'#ffe27a',1);this.hud.num(this.P(e.u,1),'Renasceu!','he');break;
  case'charge':sfx('charge');this.hud.charge(e.u);break;
  case'break':sfx('brk');this.shake=.2;f.orb(e.u.x,1.2,e.u.z,2.4,'#fff',.4);f.burst(e.u.x,1.4,e.u.z,['#fff','#ffe27a'],34,7);this.hud.broke(e.u);break;
  case'mech':{const F=this.sim.foes(e.u);f.rune(e.u.x,e.u.z,3.4,'#ff4a5a',1.4);const k={summon:'thorns',shell:'nova',freeze:'ice',meteor:'meteorstorm',void:'eclipse'}[e.m];castFX(f,k,e.u,F,c);this.shake=.28;sfx('boom');this.hud.charge(null);break}
  case'clear':this.wiped=0;this.collect();this.hud.clearWave();break;
  case'end':if(e.win)this.collect();for(const q of this.m.values())if(!q.u.dead)q.c.play('win');this.endT=e.win?2:1.4;sfx(e.win?'win':'lose');if(e.win){const L=this.sim.units.filter(u=>!u.side&&!u.dead).sort((a,b)=>b.dealt-a.dealt);if(L[0])setTimeout(()=>this.diz(L[0],2),700)}break}}
 // fala com balão sobre o herói
 diz(u,i){const o=this.m.get(u.id),d=SOM.grita(u,i);if(o&&!this.demo){const t=FALAS[u.def.id]?.t[i];if(t&&i!=1)this.hud.balao?.(o,t,(d||1.3)+.5)}}
 // entrada em cena dos chefes de mundo: cada um chega de um jeito, com a câmera nele
 entra(dt){const E1=this.ent,{o,k}=E1,f=this.fx,r=o.c.root,x=o.u.x,z=o.u.z,c=o.col,t=E1.t+=dt,em=(q,g)=>{if(E1.f<q&&t>=q){E1.f=q;g()}},cl=v=>Math.max(0,Math.min(1,v));this.zoom=t<2.75?.27:Math.min(this.zoom,.27);this.fc.set(x,k=='ysgrim'?2.5:2.3,z);r.position.x=x;r.position.z=z;const treme=v=>{this.shake=Math.max(this.shake,v)},ruge=()=>{o.c.play(k=='ysgrim'?'win':'ult',1.7);if(k=='magnar')o.c.mv='grito';if(k=='semnome')o.c.mv='erguer';toca(k=='semnome'?'eclipse':'rugido',{v:1,r:k=='ysgrim'?1.25:k=='khepur'?1.1:.75,f:1});treme(.3)};
  if(k=='raizgor'){em(.05,()=>{toca('te1',{f:1});chao(f,x,z,3.6,'#7fb23a',2,3,{n:13,d:'#ffd76a'});treme(.18)});if(t<1.25&&Math.random()<dt*26){const a=Math.random()*6.28;enxame(f,'lasca',3,.9,voa(x+Math.cos(a)*1.3,.1,z+Math.sin(a)*1.3,2,{up:5,g:12,s:.34,cada:()=>({c:'#6a4a2c'})}))}em(.35,()=>{for(let i=0;i<7;i++){const a=i*.9;peca(f,'espinho',{x:x+Math.cos(a)*1.9,z:z+Math.sin(a)*1.9,s:2,ry:a*2,atraso:i*.05,t:2,ent:.3,c:'#b6ff7a'})}});r.visible=t>.3;const q=cl((t-.3)/1.0);r.position.y=-3.4*(1-q)**2;r.rotation.y=o.u.face+Math.sin(t*34)*.03*(1-q);em(1.35,()=>{ruge();enxame(f,'folha',40,1.8,voa(x,2.6,z,5,{up:3,g:2.4,s:.32,cada:i=>({c:['#8fd63f','#e8a83a','#4f8a2c'][i%3]})}))})}
  else if(k=='khepur'){em(.05,()=>{toca('tornado',{f:1});col(f,x,z,1,{r0:2.2,r1:1.3,h:5.5,c:'#e0b060',d:'#fff0c0',t:1.6,gira:9});chao(f,x,z,3.4,'#e8b85a',3,2.2,{n:8});treme(.14)});r.visible=t>.45;const q=cl((t-.45)/.9);r.position.y=1.6*Math.sin(q*Math.PI)*(1-q*.2);r.rotation.y=o.u.face+(1-q)**2*Math.PI*5;em(1.4,()=>{treme(.22);choque(f,x,z,3,'#ffd35a',.6,2,1.4);astro(f,x,4.4,z,2.2,0,'#ffb52a',1.4,{d:'#fff6c8',ent:3});ruge()})}
  else if(k=='ysgrim'){r.visible=true;const q=cl(t/1.25),e=q*q*(3-2*q);if(t<1.25){if(o.c.st!='run'){o.c.st='idle';o.c.mode('run')}}r.position.y=7.5*(1-e);r.position.x=x+5*(1-e);r.position.z=z-3.5*(1-e);em(.05,()=>toca('ve2',{f:1,r:.7}));em(.6,()=>toca('ve2',{f:1,r:.75}));if(Math.random()<dt*40)f.part(r.position.x+(Math.random()-.5)*3,r.position.y+1,r.position.z,{c:'#d8f6ff',vy:-1.5,l:1.1,s:.3});em(1.25,()=>{toca('gelo',{f:1});treme(.3);chao(f,x,z,3.8,'#8fdcff',6,2.6);for(let i=0;i<9;i++){const a=i*.698;peca(f,'gelo',{x:x+Math.cos(a)*2.4,z:z+Math.sin(a)*2.4,s:.8+.4*(i%2),ry:a,atraso:i*.025,t:1.8,ent:.12,c:'#8fe6ff'})}o.c.st='idle';ruge()})}
  else if(k=='magnar'){r.visible=t>.35;const q=cl((t-.35)/.5);r.position.y=10*(1-q*q);if(t<.86){r.rotation.x=(1-q)*4;for(let i=0;i<4;i++)f.part(x+(Math.random()-.5),r.position.y+1.5,z+(Math.random()-.5),{c:i%2?'#ff7a1a':'#ffe27a',vy:4,l:.7,s:.7})}em(.05,()=>{toca('fo2',{f:1});chao(f,x,z,2.6,'#ff4a10',4,.9,{n:8})});em(.86,()=>{toca('explode',{f:1});treme(.42);f.decal(x,z,3.4,'#ff5a1a',5);chao(f,x,z,4,'#ff4a10',7,3,{d:'#ffe27a'});choque(f,x,z,3.6,'#ff9a3a',.7,0,1.6);enxame(f,'lasca',34,1.4,voa(x,.4,z,5.5,{up:7,g:13,s:.42,cada:()=>({c:'#5a3a34'})}),{c:'#ff7a1a',g:1.3})});em(1.4,ruge)}
  else{em(.05,()=>{toca('sombra',{f:1});astro(f,x,2.4,z,2.6,1,'#c9b4ff',2.1,{d:'#fff',ent:2});chao(f,x,z,3.8,'#7a5ae0',5,3,{n:9})});r.visible=t>.8;const q=cl((t-.8)/.8);r.position.y=1.9*(1-q);r.scale.setScalar(o.c.base*1.04*Math.max(.02,1-(1-q)**3));if(t<1.6&&Math.random()<dt*30){const a=Math.random()*6.28;f.part(x+Math.cos(a)*3,.3+Math.random()*3,z+Math.sin(a)*3,{c:'#c9b4ff',vx:-Math.cos(a)*3.4,vz:-Math.sin(a)*3.4,l:.8,s:.4})}em(1.6,()=>{ruge();enxame(f,'pena',26,1.8,voa(x,2,z,4,{up:2,g:1.4,s:.4,cada:i=>({c:i%2?'#fff':'#8a6aff'})}))})}
  if(t>=1&&!E1.b){E1.b=1;o.b.visible=true;toca('chefe',{f:1})}if(t>=3){document.querySelector('.emCena')?.classList.remove('emCena');r.visible=true;r.rotation.x=0;r.position.y=0;r.scale.setScalar(o.c.base*1.04);this.ent=null}}
 pronto(){toca('pronto',{v:.55,min:.4})}
 chest(){const g=new THREE.Group(),b=new Build(),l=new Build();b.add(0,box(.74,.4,.5,.05),'#9a5426',[0,.2,0]);for(const x of[-.3,.3])b.add(0,box(.09,.43,.54,.02),'#f2b83e',[x,.21,0]);b.add(0,box(.76,.07,.52,.02),'#f2b83e',[0,.38,0]);l.add(0,cyl(.25,.25,.72,14),'#b5662e',[0,0,.25],[0,0,Math.PI/2],[1,1,1]);for(const x of[-.3,.3])l.add(0,cyl(.27,.27,.09,14),'#f2b83e',[x,0,.25],[0,0,Math.PI/2]);l.add(0,box(.16,.2,.07,.02),'#ffe08a',[0,0,.52]);finish(g,b);const h=new THREE.Group();h.position.set(0,.4,-.25);finish(h,l);g.add(h);g.lid=h;return g}
 drop(e){const u=e.u,x=u.x,z=u.z,f=this.fx;this.hud.gold(e.g);f.burst(x,.7,z,['#ffd35a','#fff0a8'],e.c?16:9,3,{up:3,g:9,s:.2});sfx('coin');for(let i=0;i<e.c;i++){const g=this.chest(),a=Math.random()*6.28,q=e.c>1?.9:.25;g.position.set(x,0,z);g.rotation.y=Math.PI/2-.5+Math.random()*.8;this.scene.add(g);this.loot.push({g,t:-i*.12,x:Math.max(-4.6,Math.min(4.6,x+Math.cos(a)*q)),z:z+Math.sin(a)*q})}}
 collect(){this.loot.forEach((l,i)=>l.go??=.25+i*.12)}
 aimStart(id){const o=this.m.get(id);if(!o||!this.sim.ready(o.u)||this.sim.state!='fight'||this.cine.length)return false;const q=o.u.def.ult.fxs,z=q.find(z=>z.a=='aoe')||q.find(z=>z.a=='one'),ar=q.find(z=>z.a=='around'&&z.r<8);this.aim={o,free:!!z,r:z?.a=='aoe'?z.r:z?1.1:ar?ar.r:4.6,x:0,z:0};if(z){const t=this.sim.target(o.u);this.aim.x=t?.x||0;this.aim.z=t?.z||-3}else if(ar){this.aim.x=o.u.x;this.aim.z=o.u.z}else{const al=q.every(z=>['allies','ally','me'].includes(z.a)),L=al?this.sim.mates(o.u):this.sim.foes(o.u);this.aim.x=L.reduce((a,u)=>a+u.x,0)/Math.max(1,L.length);this.aim.z=L.reduce((a,u)=>a+u.z,0)/Math.max(1,L.length)}this.ret.material.color.set(o.col);return true}
 aimMove(px,py){const a=this.aim;if(!a||!a.free)return;tmp.set(px/E.w*2-1,-(py/E.h)*2+1,.5).unproject(this.camera).sub(this.camera.position);const k=-this.camera.position.y/tmp.y;if(k<0)return;a.x=Math.max(-5,Math.min(5,this.camera.position.x+tmp.x*k));a.z=Math.max(-7.4,Math.min(7.4,this.camera.position.z+tmp.z*k))}
 // quem será atingido se soltar agora (mesma regra do combate)
 alvos(){const a=this.aim;if(!a)return[];const u=a.o.u,q=u.def.ult.fxs,am=['allies','ally','me','low'],G=u.aim;u.aim=a.free?{x:a.x,z:a.z}:null;const at=q.filter(z=>!am.includes(z.a)),L=new Set();for(const z of at.length?at:q)for(const x of this.sim.pick(u,z))L.add(x);u.aim=G;return[...L]}
 marcar(dt){const L=this.aim?this.alvos():[];const S1=new Set(L.map(u=>this.m.get(u.id)).filter(Boolean));this.alv=S1;this.mk??=[];const t=E.time;let i=0;for(const o of S1){let k=this.mk[i];if(!k){const an=new THREE.Mesh(new THREE.RingGeometry(.8,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false}));const se=new THREE.Mesh(new THREE.ConeGeometry(.2,.42,4),new THREE.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false}));an.renderOrder=3.4;se.renderOrder=7;se.rotation.x=Math.PI;this.scene.add(an,se);k=this.mk[i]={an,se}}
   const p=o.c.root.position,al=!o.u.side,c=al?'#6aff8a':'#ff3d2e',b=.5+.5*Math.sin(t*9);k.an.visible=k.se.visible=true;k.an.material.color.set(c);k.se.material.color.set(al?'#a8ffb8':'#ffd23a');k.an.position.set(p.x,.13,p.z);k.an.scale.setScalar(o.u.rad*(1.75+.16*b));k.an.material.opacity=.8+.2*b;k.se.position.set(p.x,o.c.height+.62+.13*b,p.z);k.se.rotation.y=t*3;o.c.flash=Math.max(o.c.flash,.1+.26*b);i++}
  for(;i<this.mk.length;i++)this.mk[i].an.visible=this.mk[i].se.visible=false;this.hud.alvos(this.aim?S1:null)}
 aimEnd(ok){const a=this.aim;this.aim=null;if(a&&ok)this.sim.order(a.o.u.id,a.free?{x:a.x,z:a.z}:null)}
 update(dt){const S0=this.sim;this.w.tick(E.time);if(this.paused){return}
  let k=1;if(this.slow>0){this.slow-=dt;k=.22}if(this.hs>0){this.hs-=dt;k=.05}if(this.hold>0)this.hold-=dt;
  const C0=this.cine[0],frozen=!!(this.aim||C0||this.hold>0),fo=this.aim?this.aim.o:C0?.o;if(C0){C0.t+=dt*this.spd;if(C0.t>=C0.d){this.cine.shift();if(C0.o.u.act)C0.o.u.act.t=Math.max(C0.o.u.act.t,.58)}}
  this.dk+=((this.aim||C0?1:0)-this.dk)*Math.min(1,dt*(this.aim||C0?13:9));this.dark.visible=this.dk>.02;this.dark.material.uniforms.a.value=this.dk*.74;for(const q of this.m.values())q.c.focus(q==fo||this.alv?.has(q)||(this.dk>.3&&q==this.lf));if(fo)this.lf=fo;
  this.marcar(dt);if(this.aim){const a=this.aim,r=this.ret;r.visible=true;r.position.set(a.x,.12,a.z);r.scale.setScalar(a.r*(1+Math.sin(E.time*7)*.03));r.rotation.y=E.time*.8;r.material.opacity=.95;a.o.c.root.rotation.y+=wrap(Math.atan2(a.x-a.o.u.x,a.z-a.o.u.z||-.1)-a.o.c.root.rotation.y)*Math.min(1,dt*12)}else this.ret.visible=false;
  const g=frozen?0:dt*this.spd*k;
  if(this.intro>0)this.intro-=dt;else if(S0.state!='end'&&!frozen){this.acc+=g;let n=0;if(S0.state=='walk'&&S0.phase==1&&S0.wT<.34&&!this.wiped){this.wiped=1;this.hud.wipe()}while(this.acc>=1/30&&n++<8&&!this.cine.length){S0.tick(1/30);this.acc-=1/30;const L=S0.ev;S0.ev=[];for(const e of L)this.ev(e)}if(this.cine.length)this.acc=0}
  if(S0.ev.length){const L=S0.ev;S0.ev=[];for(const e of L)this.ev(e)}
  for(const [id,o] of this.m){const u=o.u,r=o.c.root;if(u.dead){o.dt+=g;o.b.visible=false;o.c.update(g);if(u.side&&o.dt>(u.boss>=1?1.9:1.25)){r.position.y-=dt*1.6;if(o.dt>(u.boss>=1?2.9:2.1)){this.scene.remove(o.b);o.c.dispose();this.hud.rm(o);this.m.delete(id)}}continue}
   const a=Math.min(1,dt*14);r.position.x+=(u.x-r.position.x)*a;r.position.z+=(u.z-r.position.z)*a;r.rotation.y+=wrap((S0.state=='end'?Math.atan2(this.camera.position.x-u.x,this.camera.position.z-u.z):u.face)-r.rotation.y)*Math.min(1,dt*10);o.b.position.set(r.position.x,.07,r.position.z);
   if(o.kt>0){o.kt-=g;const q=1-Math.max(0,o.kt)/.62;r.position.y=Math.sin(q*Math.PI)*1.15;r.rotation.x=-Math.sin(q*Math.PI)*.9}else{r.position.y=0;r.rotation.x=0}
   if(S0.state!='end'){const st=u.st.stun||u.st.freeze||u.ch?'stun':u.mov?'run':'idle';if(o.c.st=='stun'&&st!='stun'){o.c.st='idle'}if(st!='idle'||['run','stun'].includes(o.c.st))o.c.mode(st)}
   if(u.st.freeze){o.c.tint('#8fd8ff')}else if(u.st.poison)o.c.tint('#c8ff9a');else if(u.st.burn){o.c.tint('#ffc09a');if(Math.random()<dt*7)this.fx.part(r.position.x,.5,r.position.z,{c:'#ff8a2a',vy:1.6,l:.5,s:.3})}else o.c.tint('#fff');
   if(u.ch&&Math.random()<dt*30){const q=Math.random()*6.28;this.fx.part(r.position.x+Math.cos(q)*2,.2+Math.random()*2,r.position.z+Math.sin(q)*2,{c:o.col,vx:-Math.cos(q)*3,vz:-Math.sin(q)*3,vy:.6,l:.6,s:.34})}
   o.c.update(frozen?(C0?.o==o?dt*this.spd:this.aim?dt*.25*(this.aim.o==o):this.hold>0?dt:0):u.st.freeze?g*.05:g)}
  for(let i=0;i<this.loot.length;i++){const l=this.loot[i],p=l.g.position;l.t+=dt;if(l.t<0)continue;const q=Math.min(1,l.t/.5);if(l.go===undefined||l.go>0){p.x+=(l.x-p.x)*Math.min(1,dt*9);p.z+=(l.z-p.z)*Math.min(1,dt*9);p.y=q<1?Math.sin(q*Math.PI)*1.5:Math.abs(Math.sin(Math.min(1,(l.t-.5)/.22)*Math.PI))*.22*(l.t<.72);l.g.scale.setScalar(.35+.65*q)}if(l.go!==undefined){l.go-=dt;if(l.go<=0){if(!l.op){l.op=1;l.ot=0;sfx('coin');this.fx.burst(p.x,.7,p.z,['#ffd35a','#fff','#8affea'],20,3.4,{up:4,g:7});this.fx.flash({x:p.x,y:.8,z:p.z},1.6,'#ffe08a',.3);tmp.set(p.x,.8,p.z).project(this.camera);this.hud.chest((tmp.x*.5+.5)*E.w,(-tmp.y*.5+.5)*E.h)}l.ot+=dt;l.g.lid.rotation.x=-1.9*Math.min(1,l.ot*7);if(l.ot>.45)l.g.scale.setScalar(Math.max(.01,1-(l.ot-.45)*4));if(l.ot>.7){free(l.g);this.scene.remove(l.g);this.loot.splice(i--,1)}}}}
  if(this.ent)this.entra(dt);
  this.fx.update(C0||this.ent?dt*this.spd:frozen?dt*.35:g||.0001,ptH());
  // câmera isométrica com foco nas habilidades
  this.zoom=Math.max(0,this.zoom-dt*1.5);const z=this.zoom>.4?1:this.zoom/.4,ee=z*z*(3-2*z);this.shake=Math.max(0,this.shake-dt*.55);this.bz+=((S0.units.some(u=>u.boss>=1&&!u.dead)?1:0)-this.bz)*dt*2;const it=Math.max(0,this.intro)/1.1;
  // do alto, em diagonal: aliados embaixo à esquerda, inimigos em cima à direita
  const D=this.dist*(1-.40*ee+it*.16+this.bz*.09),l=tmp.set(.7,.4,-.1-this.bz*1.5).lerp(this.fc,ee*.68),s=this.shake;this.look.lerp(l,Math.min(1,dt*7));
  const yaw=.86-it*.12,an=.75-.12*ee;this.camera.position.set(this.look.x+Math.sin(yaw)*D*Math.cos(an)+(Math.random()-.5)*s*2,this.look.y+D*Math.sin(an)+(Math.random()-.5)*s*2,this.look.z+Math.cos(yaw)*D*Math.cos(an));this.camera.lookAt(this.look);this.camera.updateMatrixWorld();this.hud.frame(this,dt);
  if(this.endT>0){this.endT-=dt;if(this.endT<=0)this.onEnd?.(S0)}}
}
