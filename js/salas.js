// CENAS DAS SALAS: torre que se sobe andar por andar, arena com pódio e o titã do dia. Tudo 3D, com peças do Blender (m/c_*.js).
import * as THREE from 'three';
import {E} from './engine.js?v=20261227zm';
import {Char,loadCena,cena} from './models.js?v=20261227zm';
import {FX} from './fx.js?v=20261227zm';
import {sky,lights} from './world.js?v=20261227zm';
import {battleWorld} from './arena.js?v=20261227zm';
import {ELEMS} from './heroes.js?v=20261227zm';
import {chao,choque,enxame,roda,conjura} from './especiais.js?v=20261227zm';
import {toca} from './audio.js?v=20261227zm';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,V3=THREE.Vector3,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},tv=new V3();
const PECAS={torre:['c_torre_base','c_torre_andar','c_torre_chefe'],arena:['c_coliseu','c_podio'],tita:[]};
export const pecasDe=k=>Promise.all(PECAS[k].map(loadCena));
// base: câmera deslocada para a esquerda, porque o painel ocupa a direita; arrastar gira a cena
class Sala{
 constructor(bg){this.scene=bg||new THREE.Scene();this.camera=new THREE.PerspectiveCamera(32,2,.3,160);this.fx=new FX(this.scene);this.fx.cam=this.camera;this.rot=0;this.vr=0;this.t=0;this.cs=[];this.px=.23}
 resize(w,h){this.w=w;this.h=h;this.camera.aspect=w/h;this.camera.setViewOffset(w,h,w*this.px,0,w,h);this.camera.updateProjectionMatrix()}
 drag(dx){this.vr=dx*.006}
 gira(dt){this.rot+=this.vr;this.vr*=.88;this.rot=Math.max(-.75,Math.min(.75,this.rot));if(Math.abs(this.vr)<.0004)this.rot*=1-Math.min(1,dt*.5)}
 poe(def,x,y,z,ry,k=1,pai){const c=new Char(def);c.trilha=1;c.root.position.set(x,y,z);c.root.rotation.y=ry;c.root.scale.multiplyScalar(k);(pai||this.scene).add(c.root);this.cs.push(c);c.nx=1+Math.random()*4;return c}
 limpa(){this.cs.forEach(c=>c.dispose());this.cs=[]}
 vive(dt,f=1){for(const c of this.cs){if(c.st=='win'&&c.at>2)c.st='idle';c.nx-=dt;if(c.nx<0){c.nx=(5+Math.random()*4)*f;c.play('attack',.85)}c.update(dt)}}
 // toque na cena: devolve o personagem mais perto do dedo
 perto(px,py,raio=.16){let b=-1,m=raio;this.cs.forEach((c,i)=>{c.root.getWorldPosition(tv);tv.y+=c.height*.5;tv.project(this.camera);const d=Math.hypot((tv.x*.5+.5)*this.w-px,(-tv.y*.5+.5)*this.h-py)/this.h;if(d<m){m=d;b=i}});return b}
}
export class TorreView extends Sala{
 constructor(){super();const s=this.scene;this.ceu=sky('#1b1450','#5a4ac0','#ffb0a0',{sun:'#ffe0b0'});s.add(this.ceu);lights(s,{hemi:['#e8e4ff','#7a5a9a',1.6],dl:['#fff0d8',2.5]},{r:6,pos:[-4,14,9],far:34});this.sol=s.children.find(x=>x.isDirectionalLight);this.g=new THREE.Group();s.add(this.g);this.cam=null;
  // nuvens e estrelas em volta
  const n=70,g=new THREE.BufferGeometry(),P=new Float32Array(n*3);for(let i=0;i<n;i++){const a=PI+(Math.random()-.5)*2.6,r=26+Math.random()*8;P.set([sin(a)*r,(Math.random()-.3)*22,cos(a)*r],i*3)}g.setAttribute('position',new THREE.BufferAttribute(P,3));this.est=new THREE.Points(g,new THREE.PointsMaterial({color:'#fff4d8',size:.16,transparent:true,opacity:.85,depthWrite:false}));s.add(this.est);
  this.nu=[];const m=new THREE.MeshBasicMaterial({color:'#e8dcff',transparent:true,opacity:.2,depthWrite:false}),e=new THREE.SphereGeometry(1,14,9);for(let i=0;i<9;i++){const q=new THREE.Group();for(let j=0;j<5;j++){const x=new THREE.Mesh(e,m);x.position.set((j-2)*.9,Math.random()*.35,Math.random()*.5);x.scale.setScalar(.55+Math.random()*.6);x.scale.y*=.55;q.add(x)}const a=PI+(i-4)*.42;q.position.set(sin(a)*(9+i%3*3),(i%5-2)*2.1,cos(a)*(9+i%3*3));q.v=.05+Math.random()*.08;s.add(q);this.nu.push(q)}}
 // n = andar a enfrentar; inimigos na sacada; se subiu desde a última visita, a câmera sobe junto
 set(n,foes){const de=this.n;this.n=n;const S0=this.g;this.limpa();while(S0.children.length)S0.remove(S0.children[0]);for(let i=Math.max(0,n-3);i<=n+3;i++){const p=cena(i==0?'c_torre_base':i%5==0?'c_torre_chefe':'c_torre_andar');p.position.y=i*2.6;p.rotation.y=i==0?0:0;S0.add(p)}
  foes.slice(0,3).forEach((d,i)=>{const a=[0,.52,-.52][i],ch=d.boss;this.poe(d.def,sin(a)*(ch&&!i?2.05:2.15),n*2.6+.18,cos(a)*(ch&&!i?2.05:2.15),a*.6,(ch?.72:.68)/(d.def.look.s||1)*(ch&&d.def.look.s>1.2?1.25:1),S0)});
  const y=n*2.6+1.05;if(this.y0===undefined||!de||n<=de)this.y0=y;this.y1=y;if(de&&n>de){this.sub=0;this.yi=this.y0}else{this.sub=9;this.y0=y}}
 update(dt){this.t+=dt;this.gira(dt);if(this.sub<1){const a=this.sub;this.sub+=dt/1.5;this.y0=this.yi+(this.y1-this.yi)*sm(this.sub);if(a<.02)toca('ve2',{v:.6,f:1});if(a<1&&this.sub>=1){choque(this.fx,0,2.2,2.2,'#ffd35a',.6,2,1.2);toca('forte',{v:.7,f:1})}}
  this.g.rotation.y=this.rot+.14+sin(this.t*.25)*.05;const y=this.y0,c=this.camera;c.position.set(0,y+1.15+sin(this.t*.6)*.06,9.6);c.lookAt(0,y+.05,0);this.ceu.position.y=y;this.est.position.y=y+3;if(this.sol){this.sol.position.y=y+12;this.sol.target.position.y=y;this.sol.target.updateMatrixWorld()}
  for(const q of this.nu){q.position.x+=q.v*dt;if(q.position.x>13)q.position.x=-13;q.base??=q.position.y;q.position.y=y+q.base}
  this.vive(dt);this.fx.update(dt)}
}
export class ArenaView extends Sala{
 constructor(){super();const s=this.scene;s.add(sky('#2a7fc8','#8fd0f0','#ffe8b8',{sun:'#fff4d0'}));lights(s,{hemi:['#fff4e0','#b08a5a',1.55],dl:['#fff0d0',2.7]},{r:7,pos:[-5,11,8],far:34});this.g=new THREE.Group();s.add(this.g);this.g.add(cena('c_coliseu'));const p=cena('c_podio');p.position.z=1.2;this.g.add(p);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'varying vec2 v;varying float n;void main(){v=uv;n=abs((normalMatrix*normal).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;varying float n;uniform float t;void main(){float r=.7+.3*sin(v.x*50.+t*2.)*sin(v.x*22.-t);float f=pow(1.-v.y,1.6)*r*.6*smoothstep(0.,.75,n);gl_FragColor=vec4(vec3(1.,.86,.45)*f,f);}'});this.luz=new THREE.Mesh(new THREE.CylinderGeometry(.95,.9,3.4,40,1,true).translate(0,1.7,0),m);this.g.add(this.luz);this.LUG=[[2.05,.4],[-2.05,.64],[0,1.07]]}
 set(l,k){const id=l.map(d=>d.id).join();if(id!=this.id){this.id=id;this.limpa();l.forEach((d,i)=>this.poe(d,this.LUG[i][0],this.LUG[i][1],1.2,this.LUG[i][0]*-.1,.98,this.g))}if(k!=this.k){this.k=k;const c=this.cs[k];if(this.ini){c.st='idle';c.play('ult',1.2);c.nx=6;toca('forte',{v:.5,f:1})}this.ini=1}const[x,y]=this.LUG[k];this.luz.position.set(x,y,1.2)}
 update(dt){this.t+=dt;this.gira(dt);this.g.rotation.y=this.rot*.7;this.luz.material.uniforms.t.value=this.t;const c=this.camera;c.position.set(0,3.1,11.4);c.lookAt(0,1.75,0);this.vive(dt,1.3);this.fx.update(dt)}
}
export class TitaView extends Sala{
 constructor(w,def){const b=battleWorld(w);super(b.scene);this.b=b;this.def=def;this.px=.24;this.cor=ELEMS[def.e].c;this.poe(def,0,0,-1.2,.12);this.cs[0].nx=1.6;this.fx.ambient(this.cor,[5,4,6],1.4);this.k=0}
 update(dt){this.t+=dt;this.gira(dt);this.b.tick?.(E.time);const c=this.cs[0],h=c.height;c.root.rotation.y=.12+this.rot*1.6;if(c.st=='win'&&c.at>1.8)c.st='idle';c.nx-=dt;if(c.nx<0){c.nx=6;const u=(this.k++)%2;c.play(u?'attack':c.M.kind=='dragao'?'win':'ult',u?1:1.6);if(!u){toca('rugido',{v:.45,f:1,r:.8});chao(this.fx,0,-1.2,3,this.cor,c.def.e=='terra'?2:c.def.e=='agua'?6:c.def.e=='trevas'?5:7,2,{n:9})}}c.update(dt);
  const m=this.camera;m.position.set(0,h*.62,h*2.75+1.3);m.lookAt(0,h*.5,-1.2);this.fx.update(dt)}
}
