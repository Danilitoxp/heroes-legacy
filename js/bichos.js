// INIMIGOS E CHEFES modelados no Blender (m/<id>.js): leitura da malha com ossos e animação própria de cada um.
import * as THREE from 'three';
import {MOVES} from './moves.js?v=20261227zj';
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
