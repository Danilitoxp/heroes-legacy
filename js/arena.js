// ARENAS DE BATALHA: estrada larga de pedra em diagonal, mata baixa nas bordas e câmera do alto.
// Tudo é geometria 3D própria; os pisos são pintados em canvas (sem imagem externa).
import * as THREE from 'three';
import {Build,toon,sph,cap,cyl,cone,box,tor,oct,ico,ext,shade,prop,pedraE,copaE} from './models.js?v=20261227zm';
import {THEMES,PR,rng,noise,sky,lights,liquid,finish} from './world.js?v=20261227zm';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// paleta por mundo: chão [base, claro, escuro, detalhe], pedra [tons], rejunte, terra da borda, luz
const A=[
 {g:['#3f8350','#5a9f56','#2b6650','#93c259'],s:['#6f9296','#7fa3a3','#64868f','#8badA6','#5d7d88'],j:'#3d5a62',e:'#6b5a3c',hemi:['#d6f0ff','#3a6a66',1.7],dl:['#fff0d2',2.5],fog:'#2b5e66',fl:['#e8c04a','#8f9cf0','#f0f0e0']},
 {g:['#c98f4e','#dfae68','#a86f3c','#f0cf8c'],s:['#d9b98a','#e6cba0','#c9a677','#eed7b0','#bd9768'],j:'#8f6640',e:'#a3683a',hemi:['#fff0d8','#a8683c',1.6],dl:['#fff0cc',2.6],fog:'#c98f5c',fl:['#f6dfae','#8a5a34']},
 {g:['#a9cbe0','#d4e8f4','#7ea9c9','#f4fbff'],s:['#7f9fc0','#93b2cf','#7090b3','#a6c2da','#6884a8'],j:'#4d6a90',e:'#c4dcec',hemi:['#eaf6ff','#6f94c0',1.6],dl:['#fdf6ff',2.2],fog:'#7fa8cc',fl:['#ffffff','#cfeaff']},
 {g:['#4a333a','#5f4246','#33232b','#7a4a40'],s:['#75636a','#85727a','#66555d','#93807f','#5a4a53'],j:'#2c1d24',e:'#8a4526',hemi:['#ffdcc0','#6a2f2a',1.7],dl:['#ffd4a6',2.5],fog:'#4a2428',fl:['#ff8a3a','#ffc25a']},
 {g:['#454466','#5a587c','#33324f','#7a78a6'],s:['#8a86b0','#9a96c0','#7a769f','#aba7cc','#6c6892'],j:'#3a3560',e:'#4c4868',hemi:['#e6e0ff','#48466a',1.7],dl:['#efe8ff',2.2],fog:'#38325f',fl:['#d9ccff','#a99cf0']}];
const tex=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t};
const canvas=n=>{const c=document.createElement('canvas');c.width=c.height=n;return[c,c.getContext('2d')]};
const wrapd=(x,n,px,py,f)=>{for(const i of[-n,0,n])for(const j of[-n,0,n]){if(px+i<-90||px+i>n+90||py+j<-90||py+j>n+90)continue;x.save();x.translate(px+i,py+j);f();x.restore()}};
// relva pintada: manchas largas e suaves + tufos discretos (contraste baixo para não brigar com as unidades)
function relva(p,r){const n=1024,[c,x]=canvas(n);x.fillStyle=p.g[0];x.fillRect(0,0,n,n);
 for(let i=0;i<170;i++){const w=30+r()*85,q=r();x.globalAlpha=.07+r()*.1;x.fillStyle=q<.5?p.g[1]:p.g[2];const a=r()*6,h=w*(.35+r()*.3);wrapd(x,n,r()*n,r()*n,()=>{x.rotate(a);x.beginPath();x.ellipse(0,0,w,h,0,0,7);x.fill()})}
 x.lineCap='round';for(let i=0;i<420;i++){const q=r(),l=9+r()*13,s=r();x.globalAlpha=.22+r()*.25;x.strokeStyle=q<.55?p.g[1]:q<.85?p.g[2]:p.g[3];x.lineWidth=2.4;wrapd(x,n,r()*n,r()*n,()=>{for(const k of[-.5,0,.5]){x.beginPath();x.moveTo(k*5,0);x.quadraticCurveTo(k*8,-l*.6,k*16+s*4,-l);x.stroke()}})}
 for(let i=0;i<70;i++){const f=p.fl[i%p.fl.length],q=2+r()*2;x.globalAlpha=.85;x.fillStyle=f;wrapd(x,n,r()*n,r()*n,()=>{for(let k=0;k<4;k++){x.beginPath();x.arc(cos(k*1.57)*q,sin(k*1.57)*q,q*.8,0,7);x.fill()}})}return tex(c)}
// calçamento: pedras irregulares com luz em cima e sombra embaixo
function calcada(p,r){const n=1024,[c,x]=canvas(n);x.fillStyle=p.j;x.fillRect(0,0,n,n);const rows=17,h=n/rows;
 for(let j=0;j<rows;j++){let px=(j%2)*20+r()*24,end=px+n;while(px<end-8){let w=34+r()*50;if(end-px-w<30)w=end-px;const g=3,q=(i)=>(r()-.5)*15,P=[[g+q(),g+q()],[w-g+q(),g+q()],[w-g+q(),h-g+q()],[g+q(),h-g+q()]],col=p.s[r()*p.s.length|0],miss=r()<.025,cx=px,cy=j*h;
  wrapd(x,n,cx,cy,()=>{if(miss){x.globalAlpha=.32;x.fillStyle=p.e;x.fillRect(0,0,w,h);return}const path=()=>{x.beginPath();x.moveTo((P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2);x.arcTo(...P[1],...P[2],9);x.arcTo(...P[2],...P[3],9);x.arcTo(...P[3],...P[0],9);x.arcTo(...P[0],...P[1],9);x.closePath()};
   x.globalAlpha=1;x.fillStyle=col;path();x.fill();x.save();x.clip();x.globalAlpha=.22;x.fillStyle='#fff';x.fillRect(0,0,w,8);x.fillRect(0,0,6,h);x.globalAlpha=.24;x.fillStyle='#0a1424';x.fillRect(0,h-10,w,10);x.fillRect(w-8,0,8,h);x.restore()});
  if(!miss)for(let k=0;k<2;k++){const ax=cx+8+r()*(w-16),ay=cy+10+r()*(h-20),l=6+r()*12;x.globalAlpha=.16;x.strokeStyle=r()<.5?'#fff':'#0a1424';x.lineWidth=2;wrapd(x,n,ax,ay,()=>{x.beginPath();x.moveTo(0,0);x.lineTo(l,(j%3-1)*4);x.stroke()})}
  px+=w}}
 for(let i=0;i<46;i++){const w=30+r()*80,a=r()*3;x.globalAlpha=.1;x.fillStyle=r()<.5?p.g[0]:'#0a1a2a';wrapd(x,n,r()*n,r()*n,()=>{x.rotate(a);x.beginPath();x.ellipse(0,0,w,w*.45,0,0,7);x.fill()})}return tex(c)}
export const ROAD=3.75,eixo=z=>sin(z*.2+.4)*.6;
// ---- peças de cenário (coordenadas locais, giram em y)
const loc=(x,y,z,ry,s)=>(dx,dy,dz)=>[x+(dx*cos(ry)+dz*sin(ry))*s,y+dy*s,z+(-dx*sin(ry)+dz*cos(ry))*s];
const D={
 // árvore de copa em camadas: escura embaixo, clara em cima
 copa(b,x,y,z,s,r,c=['#1f5a48','#2f7a50','#5a9a4c','#8fbf52']){const a0=r()*6;b.add(0,cyl(.13,.27,1.5,7),'#5b4030',[x,y+.7*s,z],[(r()-.5)*.2,a0,(r()-.5)*.2],s,{flat:1,g:.5});for(let i=0;i<4;i++){const a=a0+i*1.6;b.add(0,cyl(.03,.1,.55,5),'#5b4030',[x+sin(a)*.24*s,y+.05*s,z+cos(a)*.24*s],[cos(a)*1.1,0,-sin(a)*1.1],s,{flat:1})}
  const L=[[5,.82,1.45,.62,0],[5,.6,1.85,.56,1],[4,.36,2.2,.48,2],[2,.14,2.5,.38,3]];for(const[n,rad,h,q,k]of L)for(let i=0;i<n;i++){const a=a0+i/n*PI*2+k*.6;b.add(0,copaE(q*(.9+r()*.25)),shade(c[k],(r()-.5)*.05),[x+sin(a)*rad*s,y+(h+(r()-.5)*.14)*s,z+cos(a)*rad*s],[r()*3,r()*3,0],[s,s*.78,s],{flat:1,g:.45})}},
 pinho(b,x,y,z,s,r,c=['#1c4f4a','#2a6e58','#3f8f5e'],sn){b.add(0,cyl(.1,.2,.8,6),'#5b4030',[x,y+.3*s,z],[0,0,0],s,{flat:1});for(let i=0;i<5;i++){const w=.95-i*.17;b.add(0,cone(w,.78,8),c[Math.min(2,i>>1)],[x+(r()-.5)*.06*s,y+(.8+i*.42)*s,z],[(r()-.5)*.1,r()*3,(r()-.5)*.1],s,{flat:1,g:.5});if(sn)b.add(0,cone(w*.72,.4,8),'#f2f9ff',[x,y+(1.02+i*.42)*s,z],[0,r()*3,0],s,{flat:1})}},
 // tronco retorcido sem folhas
 seca(b,x,y,z,s,r,c='#6e5a48'){let p=[0,0],a=(r()-.5)*.5;const ry=r()*6,T=loc(x,y,z,ry,s);for(let i=0;i<4;i++){const h=.62-i*.05;b.add(0,cyl(.2-i*.045,.27-i*.05,h+.12,7),shade(c,(i%2)*.04),T(p[0]+sin(-a)*h/2,p[1]+cos(a)*h/2,0),[0,ry,a],s,{flat:1,g:.3});p=[p[0]+sin(-a)*h,p[1]+cos(a)*h];a+=(i%2?-.75:.7)*(.6+r()*.5);const g=(i%2?1:-1)*(.9+r()*.4);if(i>0)for(const[l,k]of[[.75,1],[.4,1.6]])b.add(0,cone(.07,l,5),c,T(p[0]+sin(g*k)*l*.45,p[1]+cos(g*k)*l*.35,(r()-.5)*.2),[(r()-.5)*.6,ry,-g*k],s,{flat:1})}for(let i=0;i<5;i++){const q=i*1.3;b.add(0,cone(.1,.6,5),shade(c,-.04),[x+sin(q)*.3*s,y+.06*s,z+cos(q)*.3*s],[cos(q)*1.25,0,-sin(q)*1.25],s,{flat:1})}},
 // rochedo facetado com topo iluminado
 rocha(b,x,y,z,s,r,c,top){for(let i=0;i<3;i++){const a=r()*6,d=i?.55:0,q=i?.45+r()*.25:.8;b.add(0,pedraE(q),shade(c,(i-1)*.05),[x+sin(a)*d*s,y+(i?.12:.4)*s,z+cos(a)*d*s],[r()*3,r()*3,r()*3],[s,s*(i?.9:1.35),s],{flat:1,g:.55})}if(top)b.add(0,pedraE(.42),top,[x-.12*s,y+1.05*s,z],[r()*3,r()*3,0],[s,s*.42,s],{flat:1})},
 cerca(b,x,y,z,ry,n,s,c='#7d5a3a'){const T=loc(x,y,z,ry,s);for(let i=0;i<=n;i++){b.add(0,cyl(.08,.1,.95,6),shade(c,-.05),T(i*.95,.42,0),[0,ry,(i%2-.5)*.12],s,{flat:1});b.add(0,cone(.1,.16,6),c,T(i*.95,.95,0),[0,0,0],s,{flat:1})}for(let i=0;i<n;i++)for(const h of[.35,.68])b.add(0,box(1.0,.1,.07,.02),shade(c,h*.06),T(i*.95+.475,h+(i%2)*.04,.02),[0,ry,(i%2-.5)*.09],s)},
 placa(b,x,y,z,ry,s){const T=loc(x,y,z,ry,s);b.add(0,cyl(.08,.1,1.5,6),'#6a4a30',T(0,.7,0),[0,ry,.06],s,{flat:1});b.add(0,ext([[-.6,-.17],[.45,-.17],[.68,0],[.45,.17],[-.6,.17]],.08,.02),'#a87b4a',T(.1,1.2,.06),[0,ry,.07],s);b.add(0,ext([[.5,-.15],[-.35,-.15],[-.55,0],[-.35,.15],[.5,.15]],.08,.02),'#8f6438',T(-.05,.82,.06),[0,ry,-.08],s)},
 carroca(b,x,y,z,ry,s,c='#2f7f8a'){const T=loc(x,y,z,ry,s),R=[0,ry,0];b.add(0,box(2.1,.16,1.15,.03),'#8a5f3a',T(0,.62,0),R,s);for(const k of[-1,1]){b.add(0,box(2.1,.32,.09,.02),'#a5764a',T(0,.82,k*.55),R,s);for(const e of[-.65,.7]){b.add(0,tor(.38,.065,PI*2,18),'#5a3a24',T(e,.4,k*.7),R,s);b.add(0,cyl(.09,.09,.14,8),'#c9973f',T(e,.4,k*.7),[PI/2,0,0],s);for(let q=0;q<3;q++)b.add(0,box(.05,.7,.04),'#7a5232',T(e,.4,k*.7),[0,ry,q*1.05],s)}}
  for(let i=0;i<5;i++)b.add(0,cyl(.6,.6,.36,14),i%2?shade(c,.12):c,T(-.67+i*.36,.98,0),[0,ry,PI/2],s,{g:.25});for(const e of[-.84,.94])b.add(0,tor(.62,.045,PI,16),'#d9a54a',T(e,.95,0),[0,ry+PI/2,0],s);b.add(0,box(1.2,.08,.08),'#6a4a30',T(-1.55,.5,.3),[0,ry,.18],s);b.add(0,box(1.2,.08,.08),'#6a4a30',T(-1.55,.5,-.3),[0,ry,.18],s);b.add(0,sph(.13,8,6),'#ffd98a',T(-1.0,1.05,.5),R,s,{glow:1})},
 caixa(b,x,y,z,ry,s){const T=loc(x,y,z,ry,s);b.add(0,box(.6,.56,.6,.03),'#96693e',T(0,.28,0),[0,ry,0],s);for(const k of[-1,1])b.add(0,box(.66,.09,.66,.02),'#6d4a2b',T(0,.28+k*.23,0),[0,ry,0],s)},
 barril(b,x,y,z,s,c='#9a6a40'){b.add(0,cyl(.27,.27,.66,12),c,[x,y+.33*s,z],[0,0,0],s);b.add(0,cyl(.31,.31,.24,12),shade(c,.03),[x,y+.33*s,z],[0,0,0],s);for(const h of[.14,.52])b.add(0,tor(.295,.025,PI*2,14),'#54606c',[x,y+h*s,z],[PI/2,0,0],s);b.add(0,cyl(.22,.22,.03,12),'#6d4a2b',[x,y+.67*s,z],[0,0,0],s)},
 folha(b,x,y,z,s,r,c){const n=7,a0=r()*6;for(let i=0;i<n;i++){const a=a0+i/n*PI*2;b.add(0,cone(.09,.85,4),shade(c,(i%2)*.06),[x+sin(a)*.25*s,y+.26*s,z+cos(a)*.25*s],[cos(a)*.8,0,-sin(a)*.8],[s,s,s*.6],{flat:1,g:.6})}},
 moita(b,x,y,z,s,r,c,f){for(let i=0;i<6;i++){const a=i*1.05;b.add(0,copaE(.34+r()*.1),shade(c,i%2*.05),[x+sin(a)*.36*s,y+(.2+(i>3?.2:0))*s,z+cos(a)*.3*s],[r()*3,0,r()*3],[s,s*.85,s],{flat:1,g:.6})}if(f)for(let i=0;i<5;i++)b.add(0,sph(.06,6,5),f,[x+(r()-.5)*.9*s,y+.55*s,z+(r()-.5)*.7*s],[0,0,0],s)}
};
// vegetação e destroços típicos de cada mundo; alto=true só longe da câmera
const MATO=[
 (b,r,x,y,z,alto)=>{const q=r();if(alto){if(q<.42)D.copa(b,x,y,z,1.1+r()*.5,r);else if(q<.68)D.pinho(b,x,y,z,1+r()*.5,r);else if(q<.82)D.seca(b,x,y,z,1.2+r()*.4,r);else D.rocha(b,x,y,z,1.2+r()*.9,r,'#5a7a92','#7fa88a')}else if(q<.35)D.moita(b,x,y,z,.9,r,'#2f7a50',r()<.5?'#e8c04a':0);else if(q<.65)D.folha(b,x,y,z,1,r,'#3f8f5e');else D.rocha(b,x,y,z,.45+r()*.35,r,'#6a8a9c','#8ab08a')},
 (b,r,x,y,z,alto)=>{const q=r();if(alto){if(q<.3)PR.cactus(b,x,y,z,1.1+r()*.6,r);else if(q<.62)D.rocha(b,x,y,z,1.3+r(),r,'#b0693c','#dca468');else if(q<.85)PR.pillar(b,x,y,z,.9+r()*.3,r,'#d6b07a',r()<.6);else D.seca(b,x,y,z,1.2,r,'#8f6a48')}else if(q<.5)D.rocha(b,x,y,z,.4+r()*.4,r,'#b8774a','#e0b078');else if(q<.75)D.folha(b,x,y,z,.8,r,'#a8a04a');else PR.bones(b,x,y,z,.6,r)},
 (b,r,x,y,z,alto)=>{const q=r();if(alto){if(q<.55)D.pinho(b,x,y,z,1.1+r()*.6,r,['#1f5468','#2c6a7c','#3f8590'],1);else if(q<.78)D.rocha(b,x,y,z,1.2+r()*.8,r,'#6d8fb4','#f2f9ff');else PR.crystal(b,x,y,z,1+r()*.8,r,'#7fd0f5',5)}else if(q<.6)D.rocha(b,x,y,z,.45+r()*.4,r,'#7f9fc0','#f2f9ff');else PR.crystal(b,x,y,z,.45,r,'#9fe3ff',3)},
 (b,r,x,y,z,alto)=>{const q=r();if(alto){if(q<.55)D.rocha(b,x,y,z,1.4+r()*1.2,r,'#4f3a42','#7a5248');else if(q<.75)D.seca(b,x,y,z,1.3,r,'#3f2c30');else if(q<.9)PR.crystal(b,x,y,z,1+r()*.6,r,'#ff7a2a',4);else PR.pillar(b,x,y,z,1,r,'#5a464c',true)}else if(q<.75)D.rocha(b,x,y,z,.45+r()*.4,r,'#573f47','#8a4a36');else PR.crystal(b,x,y,z,.4,r,'#ff8a3a',3)},
 (b,r,x,y,z,alto)=>{const q=r();if(alto){if(q<.3)PR.door(b,x,y,z,1.1+r()*.3,r);else if(q<.6)PR.pillar(b,x,y,z,1+r()*.3,r,'#8c86b4',r()<.5);else if(q<.82)D.rocha(b,x,y,z,1.2+r()*.8,r,'#5a5488','#a99cf0');else D.seca(b,x,y,z,1.3,r,'#4a4270')}else if(q<.65)D.rocha(b,x,y,z,.4+r()*.4,r,'#6a648f','#a9a3d4');else PR.crystal(b,x,y,z,.45,r,'#b9a5ff',3)}];
export function battleWorld(i,seed=1){const T={...THEMES[i]},p=A[i],s=new THREE.Scene(),r=rng(i*97+seed),ticks=[];T.hemi=p.hemi;T.dl=p.dl;s.fog=new THREE.Fog(p.fog,24,46);const k=sky(p.fog,p.fog,p.fog,{sun:p.fog});s.add(k);lights(s,T,{r:14,pos:[-7,13,-2],far:40});
 const H=(x,z)=>{const d=x-eixo(z),e=Math.abs(d)-ROAD;return noise(x*.9,z*.9)*.05+(d<0?sm(.6,9,e)*(2.2+noise(x*.3+9,z*.3)*1.4):-sm(1.6,8,e)*.9+noise(x*.4,z*.4)*sm(.6,3,e)*.3)};
 // relva
 const g=new THREE.PlaneGeometry(110,110,100,100).rotateX(-PI/2),P=g.attributes.position,uv=g.attributes.uv,n=P.count,col=new Float32Array(n*3),c=new THREE.Color(),dk=new THREE.Color('#5f7f98');
 for(let q=0;q<n;q++){const x=P.getX(q),z=P.getZ(q),e=Math.abs(x-eixo(z))-ROAD;P.setY(q,H(x,z));uv.setXY(q,x*.105,z*.105);c.set('#fff').lerp(dk,sm(3,11,e)*.8).multiplyScalar(.94+noise(x*.6,z*.6)*.12);c.toArray(col,q*3)}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();const mg=toon({rim:0,map:relva(p,rng(31+i))}),gm=new THREE.Mesh(g,mg);gm.receiveShadow=true;s.add(gm);
 // estrada: borda irregular de terra e, por cima, o calçamento
 const faixa=(w,y,map,cor,k,f)=>{const nx=36,nz=190,G=new THREE.PlaneGeometry(1,1,nx,nz).rotateX(-PI/2),Q=G.attributes.position,U=G.attributes.uv,C=new Float32Array(Q.count*4);for(let q=0;q<Q.count;q++){const u=Q.getX(q)*2,z=Q.getZ(q)*62,x=eixo(z)+u*(w+1.2);Q.setXYZ(q,x,H(x,z)+y,z);U.setXY(q,x*k,z*k);const e=(1-Math.abs(u))*(w+1.2),ed=sm(.05,f,e-noise(x*1.1+k*50,z*1.1)*1.15),v=.92+noise(x*.35+5,z*.35)*.16;C[q*4]=C[q*4+1]=C[q*4+2]=v;C[q*4+3]=ed}
  G.setAttribute('color',new THREE.BufferAttribute(C,4));G.computeVertexNormals();const m=toon({rim:0,...(map?{map}:{color:cor}),transparent:true,depthWrite:false}),M=new THREE.Mesh(G,m);M.receiveShadow=true;M.renderOrder=-2+y*10;s.add(M)};
 faixa(ROAD+.55,.02,null,p.e,.1,.9);faixa(ROAD,.045,calcada(p,rng(51+i)),0,.118,.28);
 if(T.lava){const l=liquid('#ff7a22','#ffe27a',60,{fog:p.fog,fd:.03});l.position.set(36.5,-.55,0);s.add(l);ticks.push(l.tick)}
 const b=new Build();
 // lado de cima da tela (x negativo): mata alta em fileiras
 for(let q=0;q<46;q++){const z=-19+q*.8+r()*.6,x=eixo(z)-ROAD-2.6-r()*r()*9;MATO[i](b,r,x,H(x,z)-.06,z,1)}
 for(let q=0;q<26;q++){const z=-14+q*1.05+r()*.6,x=eixo(z)-ROAD-.85-r()*1.1;MATO[i](b,r,x,H(x,z)-.03,z,0)}
 // lado de baixo (x positivo, perto da câmera): baixo junto à estrada, alto só nos cantos
 for(let q=0;q<22;q++){const z=-15+q*1.05+r()*.6,x=eixo(z)+ROAD+.9+r()*1.4;MATO[i](b,r,x,H(x,z)-.03,z,0)}
 for(let q=0;q<13;q++){const z=-19+q*1.15+r(),x=eixo(z)+ROAD+3.6+r()*4;MATO[i](b,r,x,H(x,z)-.1,z,1)}
 // marcos: cerca e placa em cima, acampamento embaixo
 const Y=(x,z)=>H(x,z)-.02,cx=ROAD+2.7,cz=-3.1;
 if(i<2){D.cerca(b,-ROAD-1.15,Y(-ROAD-1.15,4.6),4.6,PI/2+.1,5,.95,i?'#a87b4a':'#7d5a3a');D.placa(b,-ROAD-1.1,Y(-ROAD-1.1,-1.6),-1.6,.75,1.15);D.carroca(b,cx,Y(cx,cz),cz,.35,1.05,i?'#c2503a':'#b8506a')}
 else if(i==2){D.placa(b,-ROAD-1.1,Y(-ROAD-1.1,-1.6),-1.6,.75,1.15);D.carroca(b,cx,Y(cx,cz),cz,.35,1.05,'#3a6ab0')}
 else for(const z of[-6,1,7])PR.lantern(b,-ROAD-1,Y(-ROAD-1,z),z,1.1,i==3?'#ff9a3a':'#d9ccff');
 if(i<3){D.barril(b,cx-1.5,Y(cx-1.5,cz+1.3),cz+1.3,1);D.caixa(b,cx-.6,Y(cx-.6,cz+1.75),cz+1.75,.4,1);D.caixa(b,cx+.15,Y(cx+.1,cz+1.6),cz+1.6,.1,.85);PR.lantern(b,cx-1.7,Y(cx-1.7,cz-1.4),cz-1.4,.8,'#ffd98a')}
 {const L=[['x_arvore',-10.5,-6.5,5,.9],['x_arena',-13,-7,4,.9],['x_torre',-12,-7,6,.9],null,['x_torre',-12,-7,6,.9]][i],m=L&&prop(L[0],L[1],H(L[1],L[2])-.3,L[2],L[3],L[4]);if(m)s.add(m)}
 finish(s,b);return{scene:s,T,tick:t=>ticks.forEach(f=>f(t)),i}}
