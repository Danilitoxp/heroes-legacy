// MAPA DA CAMPANHA (trilha 3D com as 50 fases do mundo) e PRÉVIA DA FASE (inimigos em pedestais).
import * as THREE from 'three';
import {Char,Build,box,cyl,sph,cone,ico,tor,toon,shade} from './models.js?v=20261227zh';
import {THEMES,terrain,sky,lights,finish,liquid,grass,noise,rng,PR} from './world.js?v=20261227zh';
import {FX} from './fx.js?v=20261227zh';
import {E,ptH} from './engine.js?v=20261227zh';
import {HERO,ELEMS,defOf} from './heroes.js?v=20261227zh';
import {stage} from './campaign.js?v=20261227zh';
import {S} from './progress.js?v=20261227zh';
const V=THREE.Vector3,tmp=new V(),PI=Math.PI,sin=Math.sin,cos=Math.cos,GAP=2.75;
export const px=k=>k*GAP,pz=x=>sin(x*.36)*1.05+sin(x*.15+1)*.55;
const wipe=s=>s.traverse(o=>{if(o.isLight)o.dispose?.();if((o.isMesh||o.isPoints)&&!o.isSkinnedMesh){if(o.isInstancedMesh)o.dispose();if(!o.userData.keep)o.geometry.dispose();[].concat(o.material).forEach(m=>m.dispose())}});
const inst=(s,bd,list)=>{const g=bd.merge(),M=new THREE.Matrix4();for(const k of['main','glow'])if(g[k]&&list.length){const m=new THREE.InstancedMesh(g[k],k=='main'?toon({rim:.25}):new THREE.MeshBasicMaterial({vertexColors:true}),list.length);list.forEach(([x,y,z,q=1],i)=>m.setMatrixAt(i,M.makeScale(q,q,q).setPosition(x,y,z)));m.castShadow=k=='main';m.receiveShadow=true;m.frustumCulled=false;s.add(m)}};
export class MapView{
 constructor(w){this.w=w;this.world=w;const T=THEMES[w],s=this.scene=new THREE.Scene(),r=rng(400+w);this.T=T;this.ticks=[];const L=px(49);this.L=L;s.fog=new THREE.Fog(T.fog,22,44);const k=sky(...T.sky,{sun:T.sun,dir:[.3,.3,-1],stars:T.stars});s.add(k);this.sky=k;this.ticks.push(k.tick);this.li=lights(s,T,{r:10,pos:[-5,11,7]});this.camera=new THREE.PerspectiveCamera(30,2,1,140);this.fx=new FX(s);this.fx.ambient(T.pcol,[14,5,10],1.4);
  const H=(x,z)=>{const d=Math.abs(z-pz(x));if(d<1.5)return noise(x*1.4,z*1.4)*.04;const b=z<0?Math.max(0,-z-3.2):Math.max(0,z-4.4)*.25;return noise(x*.9,z*.9)*.16+Math.pow(b,1.25)*(.3+noise(x*.24+7,z*.2)*.75)};this.H=H;
  const t=terrain({w:L+34,d:26,sx:300,sz:44,cols:T.cols,h:(x,z)=>H(x+L/2,z-5),path:(x,z)=>{const d=Math.abs(z-5-pz(x+L/2));return d<1.35?.95:d<1.9?(1.9-d)*1.6:0}});t.position.set(L/2,0,-5);s.add(t);
  // vegetação, pedras e ruínas do mundo dos dois lados da trilha
  const B=new Build();{const q=rng(77+w);for(let x=-13;x<L+13;x+=.98){const z=pz(x)-2.7-q()*6.2;T.prop({add:(o,g,c,p=[0,0,0],...a)=>B.add(o,g,c,[p[0]+x+2,p[1],p[2]],...a)},q,-2,z,H(x,z)-.05,2)}for(let x=-12;x<L+12;x+=2.3){const z=pz(x)+2.5+q()*1.5;PR[w==4||w==3?'rock':q()<.6?'bush':'rock'](B,x+q(),H(x,z)-.05,z,.45+q()*.35,q,w==1?'#c98a52':w==2?'#a9c4da':shade(T.cols[1],.02),w==0?'#ffd0e0':undefined)}
   for(let x=-10;x<L+10;x+=.62)for(let j=-1;j<=1;j++){const a=.25+q()*.12;B.add(0,cyl(a,a*1.08,.09,6),shade(T.cols[2],-.05-q()*.09),[x+(q()-.5)*.25,.035,pz(x)+j*.62+(q()-.5)*.2],[0,q()*3,0],[1.15,1,.95],{flat:1,g:.1})}}
  for(let i=0;i<50;i++){const bs=i%5==4,q=bs?1.4:1,x=px(i),z=pz(x);B.add(0,cyl(.62*q,.78*q,.34,6),'#6f7f90',[x,.17,z],[0,.5,0],1,{flat:1,g:.5});B.add(0,cyl(.5*q,.56*q,.08,6),'#a9b8c6',[x,.37,z],[0,.5,0],1,{flat:1});if(bs)for(let j=0;j<6;j++){const a=j*PI/3;B.add(0,cone(.1,.42,5),'#c0463a',[x+cos(a)*1.0,.3,z+sin(a)*1.0],[0,0,-cos(a)*.6],1,{flat:1})}}
  finish(s,B);
  if(w==0||w==2){const l=[];const q=rng(9);for(let j=0;j<900;j++){const x=-9+q()*(L+18),z=pz(x)+(q()-.5)*9;if(Math.abs(z-pz(x))<1.6)continue;l.push([x,H(x,z),z,.8+q()*.8])}this.ticks.push(grass(s,l,w?'#9fc9dc':'#5fa83a').tick)}
  // lampiões do Farol: acesos nas fases vencidas, apagados nas trancadas
  const on=[],off=[];for(let i=0;i<50;i++){const g=w*50+i,x=px(i);if(g<S.prog)on.push([x,.4,pz(x)-.12,i%5==4?1.25:1]);else if(i%5!=4)off.push([x,.4,pz(x)])}
  const lamp=new Build();lamp.add(0,cyl(.2,.26,.12,8),'#9a6a2c',[0,.06,0]);lamp.add(0,cyl(.17,.17,.44,8),'#ffe27a',[0,.36,0],[0,0,0],1,{glow:1});for(let i=0;i<4;i++){const a=i*PI/2+.78;lamp.add(0,cyl(.025,.025,.5,5),'#c98d2e',[cos(a)*.2,.36,sin(a)*.2])}lamp.add(0,cone(.32,.26,8),'#d9501a',[0,.72,0],[0,0,0],1,{flat:1});lamp.add(0,sph(.07,8,6),'#ffd35a',[0,.9,0]);inst(s,lamp,on);
  const lk=new Build();lk.add(0,cyl(.3,.34,.1,8),'#55606e',[0,.05,0],[0,0,0],1,{flat:1});lk.add(0,box(.26,.2,.12,.03),'#3a424e',[0,.2,0]);lk.add(0,tor(.08,.025,PI),'#8a97a6',[0,.3,0]);inst(s,lk,off);
  this.ch=[];for(let c=0;c<10;c++){const i=c*5+4,g=w*50+i;if(g<S.prog)continue;const st=stage(g),bo=st.waves.at(-1).find(e=>e.boss),ch=new Char(defOf(bo.id)),x=px(i);ch.root.scale.multiplyScalar((c==9?2.5:1.75)/ch.height);ch.root.position.set(x,.4,pz(x));ch.root.rotation.y=.15;s.add(ch.root);this.ch.push({c:ch,x})}
  const me=S.team.find(Boolean)||'kaena',ci=Math.max(0,Math.min(49,S.prog-w*50-1)),nw=S.prog-w*50;this.me=new Char(HERO[me],{skin:S.skin[me]?.on});this.me.root.scale.multiplyScalar(1.05);const mx=nw>0?px(ci)+.62:px(0)-1.5;this.me.root.position.set(mx,.06,pz(mx)+.75);this.me.root.rotation.y=.5;s.add(this.me.root);
  this.x=this.tx=Math.max(4,Math.min(L-4,px(Math.max(0,Math.min(49,nw)))));this.v=0;this.pts=new Map()}
 resize(w,h){this.camera.aspect=w/h;this.camera.updateProjectionMatrix()}
 drag(dx){const k=.0215*340/Math.max(200,E.h);this.tx-=dx*k;this.v=-dx*k*60;this.held=.1;this.cl()}
 cl(){this.tx=Math.max(3,Math.min(this.L-2,this.tx))}
 leave(){this.dead=1;this.ch.forEach(o=>o.c.dispose());this.me.dispose();wipe(this.scene)}
 update(dt){const t=E.time;this.ticks.forEach(f=>f(t));this.held=(this.held||0)-dt;if(this.held<0&&Math.abs(this.v)>.05){this.tx+=this.v*dt;this.v*=Math.exp(-dt*3.6);this.cl()}this.x+=(this.tx-this.x)*Math.min(1,dt*12);const x=this.x;this.sky.position.x=x;this.camera.position.set(x,7.1,14.2);this.camera.lookAt(x,1.0,-.75);const d=this.li.d;d.position.set(x-5,11,7);d.target.position.set(x,0,0);this.fx.amb.x=x;
  for(const o of this.ch)if(Math.abs(o.x-x)<13){o.c.root.visible=true;if(o.c.st=='idle'&&Math.random()<dt*.12)o.c.play('attack',1);o.c.update(dt)}else o.c.root.visible=false;
  if(this.me.st=='win'&&this.me.at>2)this.me.st='idle';if(this.me.st=='idle'&&Math.random()<dt*.16)this.me.play(Math.random()<.5?'attack':'win',1);this.me.update(dt);this.fx.update(dt,ptH());
  this.camera.updateMatrixWorld();for(const[el,p]of this.pts){if(Math.abs(p.x-x)>13){if(el._v!==0){el.style.display='none';el._v=0}continue}if(el._v!==1){el.style.display='';el._v=1}tmp.copy(p).project(this.camera);const Y=(-tmp.y*.5+.5)*E.h;el.style.transform=`translate(${((tmp.x*.5+.5)*E.w).toFixed(1)}px,${(p.placa?Math.max(Y,86):Y).toFixed(1)}px)`}}
}
// Prévia: até cinco inimigos em pedestais
export class LineupView{
 constructor(foes,w){const T=THEMES[w]||THEMES[0],s=this.scene=new THREE.Scene(),b=new Build();this.fx=new FX(s);this.fx.ambient('#ffb46a',[5,3,3],1.2);const k=sky('#140a08','#3a170c','#7a2f12',{sun:'#ff9a4a',dir:[0,-.1,-1]});s.add(k);this.li=lights(s,{hemi:['#ffe6cc','#7a4a3a',2],dl:['#fff0d8',2.8]},{r:7,pos:[-3,8,8]});this.camera=new THREE.PerspectiveCamera(24,2,1,120);
  b.add(0,box(60,.4,9,.02),'#4a2114',[0,-.55,-1],[0,0,0],1,{g:0});b.add(0,box(60,.18,.3,.02),'#8a4a22',[0,-.3,2.6]);b.add(0,box(60,6,.4,.02),'#35160d',[0,1.5,-5],[0,0,0],1,{g:.6});for(let i=-7;i<8;i++)b.add(0,box(.5,7,.7,.06),'#4c2415',[i*2.7,1.5,-4.8],[0,0,0],1,{g:.4});
  const n=foes.length,gp=n>4?1.9:2.1;this.sl=foes.map((f,i)=>{const x=(i-(n-1)/2)*gp,q=f.boss?1.3:1;b.add(0,cyl(.72*q,.86*q,.32,6),f.boss?'#a8762c':'#6c7c90',[x,-.2,0],[0,.52,0],1,{flat:1,g:.5});b.add(0,cyl(.6*q,.66*q,.1,6),f.boss?'#e9b95a':'#a4b3c4',[x,-.02,0],[0,.52,0],1,{flat:1});const c=new Char(f.def),h=(f.boss?(f.boss>=1?1.72:1.6):f.elite?1.42:1.25);c.root.scale.multiplyScalar(h/c.height*(c.M.kind=='beast'?.86:1));c.root.position.set(x,.03,0);c.root.rotation.y=-x*.05;s.add(c.root);c.nx=1+i*1.3;return{c,x,f}});finish(s,b);this.pts=new Map()}
 resize(w,h){this.camera.aspect=w/h;this.camera.setViewOffset(w,h,0,-h*.05,w,h);this.camera.updateProjectionMatrix()}
 leave(){this.sl.forEach(o=>o.c.dispose());wipe(this.scene)}
 update(dt){for(const o of this.sl){const c=o.c;c.nx-=dt;if(c.nx<0&&c.st=='idle'){c.play('attack',1);c.nx=3.5+Math.random()*5}c.update(dt)}this.camera.position.set(sin(E.time*.3)*.25,2.3,14.2);this.camera.lookAt(0,.62,0);this.fx.update(dt,ptH());this.camera.updateMatrixWorld();for(const[el,p]of this.pts){tmp.copy(p).project(this.camera);el.style.transform=`translate(${((tmp.x*.5+.5)*E.w).toFixed(1)}px,${((-tmp.y*.5+.5)*E.h).toFixed(1)}px)`}}
}
