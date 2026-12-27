// INIMIGOS E CHEFES modelados no Blender (m/<id>.js): leitura da malha com ossos e animação própria de cada um.
import * as THREE from 'three';
import {MOVES} from './moves.js?v=20261227zl';
const dec=(T,b)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)};
const LIN=Float32Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
function malha(D){const n=D.n,g=new THREE.BufferGeometry(),q=dec(Int16Array,D.p),P=new Float32Array(n*3),m=dec(Int8Array,D.N),N=new Float32Array(n*3),c=dec(Uint8Array,D.c),C=new Float32Array(n*3),bi=dec(Uint8Array,D.i),bw=dec(Uint8Array,D.w),si=new Uint16Array(n*4),sw=new Float32Array(n*4),on=new Float32Array(n*3),mp=new Map();
 for(let i=0;i<n*3;i++){P[i]=q[i]*D.e;C[i]=LIN[c[i]]}
 for(let i=0;i<n;i++){for(let k=0;k<3;k++)N[i*3+k]=m[i*4+k]/127;const s=bw[i*2]+bw[i*2+1]||1;si[i*4]=bi[i*2];si[i*4+1]=bi[i*2+1];sw[i*4]=bw[i*2]/s;sw[i*4+1]=bw[i*2+1]/s;const k=q[i*3]+'_'+q[i*3+1]+'_'+q[i*3+2],a=mp.get(k)||[0,0,0];for(let j=0;j<3;j++)a[j]+=N[i*3+j];mp.set(k,a)}
 for(let i=0;i<n;i++){const a=mp.get(q[i*3]+'_'+q[i*3+1]+'_'+q[i*3+2]),l=Math.hypot(...a)||1,t=m[i*4+3]/127;for(let j=0;j<3;j++)on[i*3+j]=a[j]/l*t}
 const S=(k,a,z)=>g.setAttribute(k,new THREE.BufferAttribute(a,z));S('position',P,3);S('normal',N,3);S('color',C,3);S('skinIndex',si,4);S('skinWeight',sw,4);S('onorm',on,3);g.setIndex(new THREE.BufferAttribute(dec(Uint16Array,D.t),1));g.computeBoundingSphere();return g}
export const lerBicho=D=>({main:malha(D.m),glow:D.g&&malha(D.g),b:D.b,kind:D.k,h:D.h});
const sin=Math.sin,cos=Math.cos,PI=Math.PI,mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export const BPOSE={};
export const ANIMA={};
// w = preparo, h = golpe, e = volta. T desloca ossos, E estica ossos (além da rotação em P)
const fases=(p,big)=>({w:sm(0,big?.4:.34,p),h:sm(big?.43:.37,big?.54:.5,p),e:1-sm(big?.82:.7,1,p)});
const patas=(P,t,v,a,o=[0,PI,PI,0])=>{for(const[i,k]of['fl','fr','bl','br'].entries()){const f=t*v+o[i],s=sin(f);P[k]=[s*a,0,0];P[k+'2']=[k[0]=='f'?Math.max(0,cos(f))*a*1.3:-Math.max(0,cos(f))*a*1.1,0,0]}};
// ---- quatro patas: lobos, cão e salamandra
BPOSE.quad=(c,P,s,p,t)=>{const id=c.def.id,b=sin(t*2.4),lag=id=='salamandra';P.hips=[.015*b,0,0];P.neck=[.04*b,sin(t*.9)*.14,0];P.head=[-.05*b,sin(t*.9)*.14,sin(t*.7)*.06];P.jaw=[.08+.05*b,0,0];for(let i=1;i<4;i++)P['tail'+i]=[.05,sin(t*3-i*.8)*(lag?.4:.26),0];c.y=-.012+.012*b;
 for(const k of['fl','fr','bl','br'])P[k]=[(k[0]=='f'?-.06:.04)+.03*b,0,0];
 if(c.luta&&s=='idle'){P.hips[0]+=.09;P.neck[0]-=.12;P.fl=[-.28,0,.06];P.fr=[-.12,0,-.06];P.fl2=[.4,0,0];P.fr2=[.25,0,0];P.jaw[0]+=.12}
 if(s=='run'){const f=t*13;if(lag){patas(P,t,14,.55,[0,PI,PI,0]);P.hips=[0,sin(f)*.24,0];P.neck=[0,-sin(f)*.3,0];P.tail1=[0,-sin(f)*.5,0];P.tail2=[0,-sin(f-.9)*.6,0]}else{patas(P,t,13,.85,[0,.5,PI,PI+.5]);P.hips=[sin(f)*.13,0,0];P.neck=[-sin(f)*.14,0,0];c.y=Math.abs(cos(f*.5+.6))*.13;P.tail1=[.3+sin(f)*.2,0,0]}P.jaw=[.25,0,0]}
 if(s=='attack'){const{w,h,e}=fases(p),v=c.vez=(c.at<.03?(c.vez||0)+1:c.vez)||0;
  if(id=='salamandra'&&v%2){// chicotada de cauda
   c.rY=(-.5*w+(.5+PI*2)*h)*(p<.98?1:0);if(p>.98)c.rY=PI*2;P.tail1=[0,(1.0*w-2.2*h)*e,0];P.tail2=[0,(.8*w-2*h)*e,0];P.tail3=[0,(.6*w-1.8*h)*e,0]}
  else if(id=='cao'&&v%2){// ergue-se e desce com as duas patas
   P.hips=[(-.85*w+1.0*h)*e,0,0];P.fl=[(-1.5*w+1.1*h)*e,0,0];P.fr=[(-1.3*w+1.0*h)*e,0,0];P.bl=P.br=[(.75*w-.8*h)*e,0,0];P.neck=[(.3*w+.1*h)*e,0,0];P.jaw=[.8*w*e,0,0];c.y=.12*w*(1-h);c.pz=.35*h*e}
  else{// bote com mordida
   P.hips=[(.22*w*(1-h)-.2*h)*e,0,0];P.neck=[(-.55*w+.8*h)*e,0,0];P.head=[(-.35*w+.45*h)*e,0,(v%3-1)*.35*h*e];P.jaw=[(1.0*w-.95*h)*e,0,0];c.pz=(-.24*w*(1-h)+.62*h)*e;c.y=.3*sin(sm(.3,.75,p)*PI);P.fl=P.fr=[(.4*w-1.3*h)*e,0,0];P.bl=P.br=[(-.45*w+1.1*h)*e,0,0]}}
 if(s=='ult'){const{w,h,e}=fases(p,1);if(id=='loboglacial'||id=='lobomusgo'){// uivo e salto
   const u=w*(1-sm(.36,.46,p));P.neck=[-.75*u+.5*h*e,0,0];P.head=[-.7*u+.3*h*e,0,0];P.jaw=[.7*u+.9*w*(1-h),0,0];P.bl=P.br=[-.4*u+.9*h*e,0,0];P.hips=[-.25*u-.1*h*e,0,0];P.fl=P.fr=[-1.1*h*e,0,0];c.y=.75*sin(sm(.38,.72,p)*PI);c.pz=.7*h*e}
  else if(lag){P.neck=[(-.6*w+.5*h)*e,0,0];P.head=[(-.6*w+.5*h)*e,0,0];P.jaw=[1.1*h*e,0,0];P.hips=[-.12*w*e,sin(t*40)*.04*h*e,0];P.tail1=[-.7*w*e,0,0]}
  else{c.rY=0;P.hips=[(-.5*w+.6*h)*e,0,0];P.fl=[-1*w*(1-h),0,0];P.fr=[-.9*w*(1-h),0,0];P.neck=[-.4*w*(1-h),0,0];P.jaw=[1.1*e*w,0,0];c.y=1.0*sin(sm(.2,.6,p)*PI);c.pz=.6*h*e}}
 if(s=='hit'){const h=sin(p*PI);P.neck=[-.4*h,.4*h,0];P.hips=[.1*h,0,.12*h];P.jaw=[.5*h,0,0]}if(s=='stun'){P.neck=[.45,0,sin(t*4)*.2];P.head=[.2,0,sin(t*4+1)*.3];P.jaw=[.35,0,0]}
 if(s=='win'){P.neck=[-.7,0,0];P.head=[-.6,0,0];P.jaw=[.5+.2*sin(t*9),0,0];c.y=.02}
 if(s=='death'){const a=sm(0,.3,p),k=sm(.25,.85,p);c.rZ=1.45*k;c.y=(.12*a*(1-k)-.12*k);P.neck=[-.6*a*(1-k)+.25*k,0,.3*k];P.head=[.3*k,0,.2*k];P.jaw=[.7*a,0,0];P.fl=[-.9*a+.35*k,0,0];P.fr=[-.6*a+.2*k,0,0];P.bl=[.6*a-.2*k,0,0];P.br=[.7*a-.4*k,0,0];P.fl2=P.fr2=[.7*k,0,0];P.bl2=P.br2=[-.6*k,0,0];for(let i=1;i<4;i++)P['tail'+i]=[-.25*k,.1,0]}};
// ---- Ysgrim: quadrúpede com pescoço longo e asas
BPOSE.dragao=(c,P,s,p,t)=>{const b=sin(t*1.7);let as=.05+.12*b,a2=-.1+.1*sin(t*1.7-.7);P.hips=[.015*b,0,0];P.neck=[.05*b,sin(t*.8)*.12,0];P.neck2=[-.06*b,sin(t*.8-.5)*.16,0];P.head=[.05-.04*b,sin(t*.8-1)*.14,0];P.jaw=[.07+.05*b,0,0];for(let i=1;i<4;i++)P['tail'+i]=[.03,sin(t*1.6-i*.7)*.25,0];
 if(s=='run'){patas(P,t,8,.5);as=.45*sin(t*8);a2=.4*sin(t*8-.8);c.y=.05*Math.abs(sin(t*8))}
 if(s=='attack'){const{w,h,e}=fases(p),v=c.vez=(c.at<.03?(c.vez||0)+1:c.vez)||0;if(v%2){P.neck=[(-.55*w+.95*h)*e,0,0];P.neck2=[(-.6*w+.85*h)*e,0,0];P.head=[(.3*w-.3*h)*e,0,0];P.jaw=[(1.0*w-.95*h)*e,0,0];c.pz=.45*h*e;as=.5*w*(1-h)}else{P.fl=[(-1.7*w+1.3*h)*e,0,-.2*w*e];P.fl2=[(.9*w-.7*h)*e,0,0];P.hips=[(-.3*w+.25*h)*e,(.3*w-.6*h)*e,0];P.neck=[-.2*w*e,0,0];as=.7*w*e}}
 if(s=='ult'){const{w,h,e}=fases(p,1);P.hips=[(-.6*w+.45*h)*e,0,0];P.bl=P.br=[(.55*w-.4*h)*e,0,0];P.fl=P.fr=[(-.8*w+.5*h)*e,0,0];P.neck=[(-.5*w+.7*h)*e,.3*sin(t*5)*h*e,0];P.neck2=[(-.4*w+.5*h)*e,0,0];P.jaw=[(.3*w+.9*h)*e,0,0];as=(1.0*w-1.5*h)*e;a2=(.7*w-1.1*h)*e;c.y=.55*w*(1-h)*e}
 if(s=='hit')P.neck=[-.25*sin(p*PI),0,0];if(s=='stun'){P.neck=[.55,0,.1*sin(t*3)];P.neck2=[.35,0,0];P.head=[.2,0,.3*sin(t*3)];as=-.5}
 if(s=='win'||s=='grito'){P.neck=[-.35,0,0];P.neck2=[-.4,0,0];P.head=[-.2,0,.1*sin(t*22)];P.jaw=[1.0,0,0];as=.9+.2*sin(t*9);a2=.5+.2*sin(t*9);P.hips=[-.22,0,0];P.fl=P.fr=[.2,0,0]}
 if(s=='death'){const a=sm(0,.35,p),k=sm(.35,1,p);P.neck=[-.6*a*(1-k)+.9*k,0,.3*k];P.neck2=[-.5*a*(1-k)+.55*k,0,0];P.head=[.1*k,0,.4*k];P.jaw=[.9*a,0,0];as=.9*a-1.5*k;a2=.6*a-1.2*k;c.y=-.5*k;c.rZ=.28*k;P.fl=[-1.1*k,0,.3*k];P.fr=[-1.1*k,0,-.3*k];P.bl=[1*k,0,.3*k];P.br=[1*k,0,-.3*k];P.fl2=P.fr2=[1.2*k,0,0];P.bl2=P.br2=[-1.1*k,0,0]}
 P.wingL=[0,0,as];P.wingR=[0,0,-as];P.wingL2=[0,.12*as,a2];P.wingR2=[0,-.12*as,-a2]};
BPOSE.escorpiao=(c,P,s,p,t)=>{const b=sin(t*2.6);P.head=[.04*b,0,0];P.jaw=[.1+.15*Math.abs(sin(t*5)),0,0];const g=(x,y,z,d=0)=>{for(const[k,m]of[['L',1],['R',-1]]){P['pi'+k]=[x,m*(y+.06*b),0];P['pi'+k+'2']=[0,m*z,0];P['ga'+k]=[0,m*(d+.08*sin(t*3)),0]}};let T=[.0,.05*b,.1*sin(t*2.6-.5),.12*sin(t*2.6-1)];g(-.05*b,0,0);
 const an=s=='run'?.5:s=='idle'?.05:0;for(let i=0;i<3;i++)for(const[k,m]of[['L',1],['R',-1]]){const f=t*(s=='run'?17:3)+i*2.1+(m>0?0:PI);P['p'+i+k]=[0,sin(f)*an,m*Math.max(0,cos(f))*an*.7]}c.y=s=='run'?.02*Math.abs(sin(t*17)):.015*b;
 if(s=='attack'){const{w,h,e}=fases(p),v=c.vez=(c.at<.03?(c.vez||0)+1:c.vez)||0;if(v%2){T=[(-.35*w+.7*h)*e,(-.3*w+.75*h)*e,(-.25*w+.7*h)*e,(-.3*w+.6*h)*e];P.hips=[(.12*h-.05*w)*e,0,0];c.pz=.3*h*e;g(0,-.5*w*e,0)}else{g(-.2*w*e,(-.75*w+1.0*h)*e,(-.4*w+.5*h)*e,(.4*w-.5*h)*e);c.pz=(.5*h-.15*w*(1-h))*e;P.head=[-.15*w*e,0,0]}}
 if(s=='ult'){const{w,h,e}=fases(p,1);T=[(-.5*w+.9*h)*e,(-.4*w+.9*h)*e,(-.3*w+.8*h)*e,(-.4*w+.7*h)*e];P.hips=[-.25*w*(1-h)*e+.15*h*e,0,0];c.y=.25*w*(1-h);g(-.7*w*e,-.8*w*e,0,.3);c.pz=.35*h*e;P.hips[1]=.05*sin(t*35)*w*(1-h)}
 if(s=='hit'){P.hips=[-.18*sin(p*PI),0,0]}if(s=='stun'){T=[.1,.3,.5,.5*sin(t*4)];P.head=[.25,0,0]}if(s=='win'){g(-.5,-.4,.3*sin(t*9),.3);T=[0,.15*sin(t*7),.15*sin(t*7-.6),.2*sin(t*7-1)]}
 if(s=='death'){const a=sm(0,.35,p),k=sm(.2,.8,p);c.rZ=PI*k;c.y=.55*sin(k*PI)+.42*k;for(let i=0;i<3;i++)for(const[q,m]of[['L',1],['R',-1]]){P['p'+i+q]=[0,0,m*(.9*k+.12*sin(t*20+i)*(1-sm(.8,1,p)))];P['p'+i+q+'2']=[0,0,-m*1.3*k]}T=[.5*k,.6*k,.6*k,.4*k];g(0,.5*k,.8*k)}
 for(let i=0;i<4;i++)P['t'+(i+1)]=[T[i],0,.05*sin(t*1.8-i*.6)]};
// ---- mundo 1
BPOSE.broto=(c,P,s,p,t)=>{const b=sin(t*3);let bo=.03+.03*b,fo=.12*b;c.SQ=[1-.03*b,1+.04*b];P.hips=[0,sin(t*1.1)*.12,0];
 if(s=='run'){const f=t*8,j=Math.abs(sin(f));c.y=j*.24;c.SQ=[1.1-j*.18,.88+j*.24];bo=.1+.25*j;fo=-.6*cos(f*2)*.5;P.peL=[-.6*sin(f),0,0];P.peR=[.6*sin(f),0,0]}
 if(s=='attack'||s=='ult'){const u=s=='ult',{w,h,e}=fases(p,u);bo=(u?1.35:1.05)*w*(1-h)*e+.02;c.SQ=[1+(.16*w*(1-h)-.1*h)*e,1+(-.2*w*(1-h)+.12*h)*e];c.pz=(-.2*w*(1-h)+.62*h)*e;c.y=(u?.75:.35)*sin(sm(.3,.72,p)*PI);P.hips=[(-.25*w+.5*h)*e,0,0];fo=(-.7*w+1.1*h)*e;if(u&&h>0)bo+=.35*Math.abs(sin(t*26))*e}
 if(s=='hit'){c.SQ=[1.18,.82];bo=.3}if(s=='stun'){P.hips=[0,0,.18*sin(t*4)];bo=.25;fo=.8}if(s=='win'){c.y=Math.abs(sin(t*6))*.3;bo=.3*Math.abs(sin(t*12))}
 if(s=='death'){const a=sm(0,.3,p),k=sm(.25,.9,p);bo=.9*a+.7*k;c.SQ=[1+.28*k,1-.62*k];fo=1.2*k;P.hips=[-.15*a,0,.2*k]}
 P.head=[-bo,0,.05*sin(t*2)];P.jaw=[0,0,0];P.fL1=[0,0,-fo*.5-.05*b];P.fL2=[0,0,-fo*.7+.1*sin(t*3-.8)];P.fR1=[0,0,fo*.5+.05*b];P.fR2=[0,0,fo*.7-.1*sin(t*3-.8)]};
BPOSE.fatuo=(c,P,s,p,t)=>{c.y=sin(t*2)*.09;P.hips=[.04*sin(t*1.3),.1*sin(t*.9),.06*sin(t*1.5)];P.orb=[0,t*1.6%(PI*2),0];c.bones.orb.rotation.y=P.orb[1];P.ch1=[.12*sin(t*6),0,.14*sin(t*4.3)];P.ch2=[.2*sin(t*6-1),0,.22*sin(t*4.3-1)];P.ca1=[.15*sin(t*3.1),0,.25*sin(t*3)];P.ca2=[.2*sin(t*3.1-1),0,.4*sin(t*3-1)];c.E={ch1:[1,1+.1*sin(t*9),1]};let m=[.05*sin(t*2.4),0,0];
 if(s=='run'){P.hips[0]=.45;P.ca1[0]=.8;P.ca2[0]=.5}
 if(s=='attack'){const{w,h,e}=fases(p);P.hips=[(-.35*w+.55*h)*e,0,0];m=[(-1.6*w+1.2*h)*e,0,0];c.E.ch1=[1+.25*w*e,1+.7*w*(1-h),1+.25*w*e];c.pz=(-.2*w+.4*h)*e}
 if(s=='ult'){const{w,h,e}=fases(p,1);c.rY=PI*4*sm(.1,.62,p);c.y+=.5*w*e;m=[-1.4*w*e,0,0];c.E={ch1:[1+.5*w*e,1+1.1*w*e,1+.5*w*e]};c.SQ=[1+.2*h*e,1+.2*h*e]}
 if(s=='hit')P.hips=[-.45*sin(p*PI),0,0];if(s=='stun')P.hips=[.2,0,.4*sin(t*5)];if(s=='win')c.y+=.2*Math.abs(sin(t*5));
 if(s=='death'){const k=sm(.1,.8,p);c.E={ch1:[1-.9*k,1-.95*k,1-.9*k],ca1:[1-.9*k,1-.9*k,1-.9*k],orb:[1+k,1-k,1+k],maL:[1-k+.01,1-k+.01,1-k+.01],maR:[1-k+.01,1-k+.01,1-k+.01]};c.y=-.72*k*k;P.hips=[-1.35*k,0,.4*k]}
 P.maL=[m[0],0,.1*sin(t*2)];P.maR=[m[0],0,-.1*sin(t*2)]};
// ---- mundo 2
BPOSE.djinn=(c,P,s,p,t)=>{const b=sin(t*1.8);c.y=.06+.07*b;P.spine=[.05*b,.12*sin(t*.9),0];P.head=[-.04*b,.16*sin(t*.7),0];P.ca1=[.08*b,0,.12*sin(t*2.2)];P.ca2=[.1*b,0,.2*sin(t*2.2-.8)];P.ca3=[0,0,.3*sin(t*2.2-1.6)];const g=c.giro=(c.giro||0);c.giro=g+.09;for(const k of['ca1','ca2','ca3'])P[k][1]=0;c.bones.ca1.rotation.y=0;
 let L=[-.75,0,-.55],R=[-.75,0,.55],f=[-.9,0,0];// braços cruzados
 if(s=='run'){P.spine=[.35,0,0];P.ca1=[.6,0,0];P.ca2=[.4,0,0]}
 if(s=='attack'){const{w,h,e}=fases(p),v=c.vez=(c.at<.03?(c.vez||0)+1:c.vez)||0;if(v%2){R=[(-2.6*w+1.2*h)*e-.75*(1-w*e),0,(-.6*w+.9*h)*e];P.spine=[(-.2*w+.4*h)*e,(-.5*w+1*h)*e,0];f=[-.35,0,0]}else{L=[(-.4*w-1.1*h)*e,0,.2*w*e];R=[(-.4*w-1.1*h)*e,0,-.2*w*e];f=[(-1.9*w+1.8*h)*e,0,0];P.spine=[(-.25*w+.45*h)*e,0,0]}c.pz=.25*h*e}
 if(s=='ult'){const{w,h,e}=fases(p,1);c.rY=PI*6*sm(.08,.7,p);L=[-.2,0,1.5*w*e];R=[-.2,0,-1.5*w*e];f=[-.1,0,0];c.y+=.45*w*e;c.E={ca1:[1+.9*w*e,1,1+.9*w*e]}}else if(s!='death')c.E={ca1:[1,1,1]};
 if(s=='hit'){P.spine=[-.35*sin(p*PI),0,0]}if(s=='stun'){P.spine=[.25,0,.2*sin(t*4)];P.head=[.3,0,.2*sin(t*4+1)];L=R=[.1,0,0];f=[-.1,0,0]}if(s=='win'){P.head=[-.35,0,0];L=[.5,0,.9];R=[.5,0,-.9];f=[-1.9,0,0];P.spine=[-.12+.05*sin(t*14),0,0]}
 if(s=='death'){const a=sm(0,.3,p),k=sm(.2,1,p);c.rY=PI*3*k;c.E={ca1:[1+1.2*k,1-.7*k,1+1.2*k]};c.y=-.75*k;c.SQ=[1-.55*k,1-.5*k];L=[-2.6*a,0,.5];R=[-2.6*a,0,-.5];P.head=[-.4*a,0,0]}
 P.armL=L;P.armR=R;P.foreL=f;P.foreR=[...f]};
// ---- mundo 3
BPOSE.gelatina=(c,P,s,p,t)=>{const b=sin(t*3.2);c.SQ=[1-.05*b,1+.07*b];P.head=[.05*sin(t*3.2-.8),0,.08*sin(t*2)];let br=.15*b;
 if(s=='run'){const j=Math.abs(sin(t*6));c.y=j*.34;c.SQ=[1.18-j*.32,.78+j*.42];P.head=[.25*cos(t*12),0,0]}
 if(s=='attack'){const{w,h,e}=fases(p),v=c.vez=(c.at<.03?(c.vez||0)+1:c.vez)||0;if(v%2){c.SQ=[1+(.2*w*(1-h)-.22*h)*e,1+(-.3*w*(1-h)+.1*h)*e];P.hips=[(-.3*w+.95*h)*e,0,0];c.pz=(-.15*w+.45*h)*e}else{c.y=.85*sin(sm(.12,.44,p)*PI);const q=sm(.4,.47,p)*(1-sm(.5,.75,p));c.SQ=[1+.4*q,1-.45*q];c.pz=.5*h*e}br=1.1*w*e}
 if(s=='ult'){const{w,h,e}=fases(p,1);c.SQ=[1+(-.25*w*(1-h)+.5*h)*e,1+(.45*w*(1-h)-.4*h)*e];c.y=.6*sin(sm(.15,.5,p)*PI);br=1.4*w*e;c.E={head:[1+.5*h*e,1+.8*h*e,1+.5*h*e]}}
 if(s=='hit')c.SQ=[1.22,.78];if(s=='stun')P.hips=[0,0,.22*sin(t*4)];if(s=='win'){c.y=Math.abs(sin(t*5))*.35}
 if(s=='death'){const a=sm(0,.25,p),k=sm(.2,.85,p);c.SQ=[1+.1*sin(p*40)*(1-k)*a+.75*k,1-.9*k];br=1.2*k;P.head=[0,0,.3*k];c.E={head:[1-.3*k,1+3*k,1-.3*k]}}
 P.brL=[0,0,br];P.brR=[0,0,-br]};
BPOSE.floco=(c,P,s,p,t)=>{const b=sin(t*2);c.y=b*.1;let g=t*.5,g2=-t*.35,m=.1*b;P.hips=[.05*b,.12*sin(t*.8),0];P.head=[0,0,.08*sin(t*1.7)];
 if(s=='run'){g=t*4;P.hips[0]=.3}if(s=='attack'){const{w,h,e}=fases(p);g=t*.5+PI*2*(h*.95+w*.05);P.hips=[(-.3*w+.5*h)*e,0,0];c.pz=(-.2*w+.35*h)*e;m=(-1.5*w+1.1*h)*e}
 if(s=='ult'){const{w,h,e}=fases(p,1);g=t*.5+PI*8*sm(.05,.8,p);g2=-t*.35-PI*6*sm(.05,.8,p);c.y+=.4*w*e;c.E={orbA:[1+.6*h*e,1+.6*h*e,1],orbB:[1+.9*h*e,1+.9*h*e,1]};m=-1.6*w*e}else if(s!='death')c.E={orbA:[1,1,1],orbB:[1,1,1]};
 if(s=='hit')P.hips=[-.4*sin(p*PI),0,0];if(s=='stun')P.hips=[0,0,.4*sin(t*5)];if(s=='win')g=t*3;
 if(s=='death'){const k=sm(.05,.9,p);g=t*.5+PI*3*k;c.E={orbA:[1+1.1*k,1+1.1*k,1-k],orbB:[1+1.8*k,1+1.8*k,1-k],head:[1-.98*sm(.5,1,p),1-.98*sm(.5,1,p),1-.98*sm(.5,1,p)]};c.y=-.75*k*k;P.hips=[.5*k,0,0]}
 P.orbA=[0,0,g];P.orbB=[0,0,g2];c.bones.orbA.rotation.z=g;c.bones.orbB.rotation.z=g2;P.maL=[m,0,.1*b];P.maR=[m,0,-.1*b]};
// ---- mundo 4 e 5
BPOSE.brasa=(c,P,s,p,t)=>{const b=sin(t*2.1);c.y=b*.08;let bo=.08+.05*b,g=t*1.2,ex=1;P.hips=[.05*b,.15*sin(t*.8),.05*sin(t*1.3)];
 if(s=='run'){P.hips[0]=.3;g=t*5}if(s=='attack'){const{w,h,e}=fases(p);bo=(.2*w+.75*h)*e;P.hips=[(-.45*w+.5*h)*e,0,0];c.SQ=[1+.14*w*(1-h),1+.14*w*(1-h)];g=t*1.2+4*h;c.pz=-.15*h*e}
 if(s=='ult'){const{w,h,e}=fases(p,1);bo=.9*w*e;g=t*1.2+14*sm(0,.8,p);ex=1+(-.25*w+1.0*h)*e;c.y+=.45*w*e;P.hips=[0,0,.06*sin(t*45)*w*(1-h)]}if(s=='hit')P.hips=[-.4*sin(p*PI),0,0];if(s=='stun'){P.hips=[0,0,.35*sin(t*5)];bo=.4}if(s=='win')bo=.4+.3*sin(t*10);
 let H=[0,0,0];if(s=='death'){const a=sm(0,.35,p),k=sm(.35,1,p);bo=.5*a+.5*k;ex=1+1.4*k;H=[-.25*k,-.55*k*k+.25*sin(k*PI),-.15*k];c.y=-.5*k*k;P.jaw=[0,0,0];P.hips=[0,0,.05*sin(t*50)*a*(1-k)]}
 P.head=[-bo*.55,0,s=='death'?.6*sm(.35,1,p):0];P.jaw=[bo*.6,0,0];c.T={head:H};c.E={orbA:[ex,1,ex],orbB:[ex,1,ex]};P.orbA=[.1,g,0];P.orbB=[-.1,-g*.8,0];c.bones.orbA.rotation.y=g;c.bones.orbB.rotation.y=-g*.8};
BPOSE.olho=(c,P,s,p,t)=>{const b=sin(t*1.9);c.y=b*.1;P.hips=[.06*b,.14*sin(t*.7),0];c.pz1??=0;const pi=(t%3.4)<.16?1:0;let fe=pi,ix=.12*sin(t*1.1),iy=.08*sin(t*1.7),te=.18,ar=1,iz=0;
 if(s=='run'){P.hips[0]=.35;te=-.4}if(s=='attack'){const{w,h,e}=fases(p);fe=.6*w*(1-h);ar=1+.45*h*e;c.pz=(-.25*w+.15*h)*e;P.hips=[(-.2*w+.25*h)*e,0,0];ix=iy=0;te=(-.5*w+.9*h)*e}
 if(s=='ult'){const{w,h,e}=fases(p,1);fe=(1.05*w*(1-h)-.35*h)*e;ar=1+.9*h*e;te=(1.0*w-1.5*h)*e;c.SQ=[1+(-.12*w+.3*h)*e,1+(-.12*w+.3*h)*e];ix=.08*sin(t*50)*h*e;iy=0}
 if(s=='hit'){fe=.9;P.hips=[-.4*sin(p*PI),0,0]}if(s=='stun'){ix=.35*cos(t*7);iy=.35*sin(t*7);fe=.35}if(s=='win')te=.4*sin(t*8);
 if(s=='death'){const a=sm(0,.35,p),k=sm(.3,.95,p);fe=-.4*a*(1-k)+1.1*k;ar=1-.6*a;c.y=-.72*k*k;P.hips=[.3*k,0,.6*k];te=1.1*k;c.SQ=[1+.1*k,1-.25*k]}
 P.palS=[.85*fe,0,0];P.palI=[-.75*fe,0,0];P.iris=[iy,ix,0];c.E={iris:[ar,ar,1]};for(let i=0;i<6;i++){const a=i*PI/3,o=te+.12*sin(t*2.6+i*1.7);P['te'+i]=[-cos(a)*o,0,sin(a)*o];P['tf'+i]=[-cos(a)*o*1.2,0,sin(a)*o*1.2+.2*sin(t*3+i)]}};
// ---------- humanoides: o golpe vem de moves.js; aqui o jeito de andar, os detalhes e a queda de cada um
const cai=(P,...l)=>{for(const k of l)P[k]=[0,0,0]};
ANIMA.casca=(c,P,s,p,t)=>{if(s=='run'){P.spine=[.12,.22*sin(t*8),.16*sin(t*8)]}if(s=='death'){const k=sm(.25,.85,p)**2,q=Math.max(0,1-Math.abs(p-.92)/.08);c.rX=1.5*k-.12*sm(0,.2,p)*(1-k)-.06*q;c.rZ=0;c.y=.1*k;c.pz=0;P.spine=[0,0,0];P.head=[0,0,0];P.armR=[-.2,0,-.35];P.armL=[-.2,0,.35];cai(P,'legR','legL','shinR','shinL','foreR','foreL')}};
ANIMA.saqueador=(c,P,s,p,t)=>{if(s=='idle'&&c.luta){P.spine[1]+=.25*sin(t*2);c.px=.06*sin(t*2)}if(s=='death'){const k=sm(.1,.8,p);c.rX=-1.45*k;c.rY=PI*1.0*k;c.rZ=0;c.y=.55*sin(k*PI)+.1*k;P.armR=[-2.4*k,0,-.6];P.armL=[-2.2*k,0,.7]}};
ANIMA.enfaixado=(c,P,s,p,t)=>{if(s=='run'){P.armR=[-1.35,0,-.12+.1*sin(t*6)];P.spine=[.18,.1*sin(t*6),.14*sin(t*6)]}if(s=='death'){const k=sm(.15,.95,p);c.rX=0;c.rZ=.1*sin(k*20)*(1-k);c.pz=0;c.y=-.05*k;c.SQ=[1+.3*k,1-.72*k];c.rY=PI*1.5*k;P.spine=[.5*k,0,0];P.head=[.5*k,0,0];cai(P,'legR','legL','shinR','shinL')}};
ANIMA.naufrago=(c,P,s,p,t)=>{if(s!='death'&&s!='hit'){P.head=[P.head[0],P.head[1],(P.head[2]||0)+.1*sin(t*1.4)];if(s=='run')P.spine=[.35,.2*sin(t*9),.18*sin(t*4.5)]}if(s=='death'){const a=sm(0,.3,p),k=sm(.3,.7,p);c.rX=.35*k;c.rZ=0;c.pz=0;c.y=-.36*k;P.legR=P.legL=[-.25*k,0,0];P.shinR=P.shinL=[1.75*k,0,0];P.spine=[.3*k,0,0];P.armR=P.armL=[.1,0,0];const q=sm(.5,1,p);c.T={head:[.1*q,-.95*q*q+.3*sin(q*PI),.5*q]};P.head=[5.5*q,0,1.2*q]}else c.T=null};
ANIMA.ferreiro=(c,P,s,p,t)=>{if(s=='idle'){c.SQ=[1+.018*sin(t*3),1-.012*sin(t*3)]}if(s=='death'){const a=sm(0,.4,p),k=sm(.4,1,p);c.rX=.55*k;c.rZ=.04*sin(t*50)*a*(1-k);c.pz=0;c.y=-.24*k;c.SQ=[1+.1*a*(1-k),1+.05*a*(1-k)];P.legR=P.legL=[-1*k,0,0];P.shinR=P.shinL=[1.7*k,0,0];P.spine=[-.3*a+.75*k,0,0];P.head=[-.3*a+.7*k,0,0];P.armR=[.2*k,0,-.3];P.armL=[.2*k,0,.3]}};
ANIMA.diabrete=(c,P,s,p,t)=>{const v=sin(t*(s=='run'?22:13));P.wingL=[0,-.3,.1+.45*v];P.wingR=[0,.3,-.1-.45*v];P.tail1=[.3,.4*sin(t*3),0];P.tail2=[.2,.5*sin(t*3-.8),0];P.tail3=[.3,.5*sin(t*3-1.6),0];if(s=='run'){c.y=.28+.05*sin(t*7);P.legR=[.5,0,0];P.legL=[.35,0,0]}else if(s=='idle'&&c.luta)c.y+=.08+.07*sin(t*3.4);if(s=='death'){const k=sm(.05,.75,p);c.rX=-PI*2.45*k;c.y=.9*sin(k*PI)+.12*k;c.rZ=0;c.pz=-.4*k}};
ANIMA.eco=(c,P,s,p,t)=>{cai(P,'legR','legL','shinR','shinL');P.hips=[(s=='run'?.3:.04)+.04*sin(t*2),(P.hips||[0,0])[1],.05*sin(t*1.6)];if(s!='death')c.y=.1+.06*sin(t*2);if(s=='death'){const k=sm(.1,1,p);c.rX=0;c.rZ=.15*sin(t*30)*(1-k);c.pz=0;c.y=.55*k;c.SQ=[Math.max(.04,1-k),1+.7*k];c.rY=PI*2*k;P.armR=[-1.2*k,0,-1.2*k];P.armL=[-1.2*k,0,1.2*k];P.head=[-.5*k,0,0]}};
ANIMA.oco=(c,P,s,p,t)=>{if(s!='death'){c.T={head:[0,.02+.02*sin(t*2.2),0]};return}const a=sm(0,.25,p),q=i=>{const k=sm(.2+i*.05,.85+i*.03,p);return k*k};c.rX=0;c.rZ=0;c.pz=0;c.y=0;cai(P,'spine','hips','legR','legL','shinR','shinL','foreR','foreL');const j=.05*sin(t*60)*a*(1-q(0));c.T={head:[.35*q(2)+j,-1.15*q(2)+.35*sin(sm(.3,.9,p)*PI),.45*q(2)],armR:[-.35*q(1),-1.0*q(1),.2*q(1)],armL:[.4*q(3),-1.0*q(3),-.1*q(3)],spine:[0,-.42*q(1),0],hips:[0,-.3*q(3),0]};P.head=[2.4*q(2),0,1.1*q(2)];P.armR=[-.3,0,-1.4*q(1)];P.armL=[.4,0,1.4*q(3)];P.spine=[.25*q(1),0,.3*q(1)];P.legR=[-.3*q(3),0,-.5*q(3)];P.legL=[.3*q(3),0,.5*q(3)]};
// chefes
ANIMA.raizgor=(c,P,s,p,t)=>{let j=.08+.05*sin(t*2);if(s=='attack')j=.5*sin(p*PI);if(s=='ult'||s=='win')j=.75;if(s=='run')P.spine=[.2,.25*sin(t*7),.15*sin(t*7)];P.jaw=[j,0,0];if(s=='death'){const a=sm(0,.35,p),k=sm(.35,1,p);P.jaw=[.8,0,0];c.rX=-.25*a+1.35*k*k;c.rZ=.04*sin(t*45)*a*(1-k);c.y=-.05*k;c.pz=0;P.spine=[-.3*a*(1-k),0,0];P.head=[-.5*a*(1-k),0,0];P.armR=[-2.4*a*(1-k)-.6*k,0,-.6];P.armL=[-2.4*a*(1-k)-.6*k,0,.6];cai(P,'legR','legL','shinR','shinL')}};
ANIMA.khepur=(c,P,s,p,t)=>{let as=.03+.03*sin(t*2),b=[0,0,0],f=[.15*sin(t*4),0,0];if(s=='run')as=.5+.25*sin(t*26);if(s=='attack'){const{w,h,e}=fases(p);b=[(-.7*w+.9*h)*e,0,0];f=[(.6*w-.9*h)*e,0,0]}if(s=='ult'||s=='win'){const k=s=='win'?1:sm(0,.35,p)*(1-sm(.85,1,p));as=1.0*k+.22*sin(t*34)*k;b=[-.9*k,0,0];c.y+=.35*k}if(s=='death'){const a=sm(0,.35,p),k=sm(.35,.9,p);as=.9*a+.35*k;c.rX=-1.45*k;c.rZ=0;c.y=.3*k;c.pz=0;b=[-.6*k+.2*sin(t*24)*(1-k),0,0];f=[.8*k,0,0];P.legR=[-1.2*k,0,-.2];P.legL=[-1.1*k,0,.2];P.shinR=P.shinL=[1.4*k,0,0];P.armR=[-1.4*k,0,-.3];P.armL=[-1.4*k,0,.3]}P.elL=[0,-as*.35,as];P.elR=[0,as*.35,-as];P.brL=[b[0],0,.08*sin(t*3)];P.brR=[b[0],0,-.08*sin(t*3)];P.frL=f;P.frR=[-f[0]*.6,0,0]};
ANIMA.magnar=(c,P,s,p,t)=>{if(s!='death'){c.T=null;if(s=='idle')c.SQ=[1+.012*sin(t*2),1-.01*sin(t*2)];return}const a=sm(0,.3,p),q=i=>sm(.25+i*.05,.8+i*.04,p)**2;c.rX=0;c.pz=0;c.y=0;c.rZ=.04*sin(t*55)*a*(1-q(0));cai(P,'spine','hips','legR','legL','shinR','shinL');c.T={head:[-.3*q(1),-1.1*q(1)+.25*sin(sm(.3,.8,p)*PI),.5*q(1)],armR:[-.45*q(0),-.95*q(0),.15*q(0)],armL:[.45*q(2),-.95*q(2),-.1*q(2)],spine:[0,-.45*q(2),0],foreR:[-.1*q(1),.1*q(1),.25*q(1)]};P.head=[1.8*q(1),0,-.8*q(1)];P.armR=[0,0,-1.3*q(0)];P.armL=[.3*q(2),0,1.3*q(2)];P.foreR=[-1*q(1),0,0];P.foreL=[-.8*q(2),0,0];P.spine=[.2*q(2),.3*q(2),0]};
ANIMA.semnome=(c,P,s,p,t)=>{cai(P,'legR','legL','shinR','shinL');let r=t*.35,m=0,k=0;const T={orb:[0,.05*sin(t*1.6),0]};if(s=='run')P.hips=[.22,0,0];if(s=='attack'){const f=fases(p);m=(-.6*f.w+1.0*f.h)*f.e}if(s=='ult'||s=='win'){const f=s=='win'?{w:1,h:.3,e:1}:fases(p,1);m=-.9*f.w*f.e;r+=5*sm(0,.8,p);k=.35*f.h*f.e}let ex=1+k;if(s=='death'){const a=sm(0,.4,p),q=sm(.4,1,p);c.rX=0;c.rZ=0;c.pz=0;c.y=.45*a-.1*q;P.spine=[-.35*a,0,0];P.head=[-.55*a,0,0];P.armR=[-.4*a,0,-1.4*a];P.armL=[-.4*a,0,1.4*a];c.SQ=[Math.max(.05,1-q),1+.35*q];ex=1+.2*a+1.4*q;r+=8*q;m=-1.2*a}
 for(let i=0;i<4;i++){const l=i%2?-1:1;T['mo'+i]=[l*(.05*sin(t*1.7+i)+.25*(ex-1)),.06*sin(t*2.1+i*1.6)-.2*Math.max(0,m),.3*Math.max(0,m)];P['mo'+i]=[m,0,l*(-.12*sin(t*1.9+i))]}c.T=T;c.E={orb:[ex,ex,1]};P.orb=[0,0,.12*sin(r)];P.hairB=[P.hairB?.[0]||0,0,.05*sin(t*1.5)]};
