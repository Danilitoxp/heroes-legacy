// CENÁRIOS 3D: geometria estática fundida em uma malha por cena, com céu, relevo, ambiente animado e luz própria.
import * as THREE from 'three';
import {Build,toon,sph,cap,cyl,cone,box,tor,lat,oct,ico,ext,shade,prop,PROPS} from './models.js?v=20261227l';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b};
export function sky(top,mid,bot,o={}){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(top)},b:{value:new THREE.Color(mid)},c:{value:new THREE.Color(bot)},s:{value:new THREE.Color(o.sun||'#fff')},d:{value:new THREE.Vector3(...(o.dir||[.3,.35,-1])).normalize()},st:{value:o.stars||0},t:{value:0}},
 vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 a,b,c,s,d;uniform float st,t;varying vec3 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 q=normalize(v);float y=q.y;vec3 k=y>0.12?mix(b,a,smoothstep(.12,.7,y)):mix(c,b,smoothstep(-.15,.12,y));float g=max(0.,dot(q,d));k=mix(k,s,smoothstep(.9935,.996,g)*.95);k+=s*(pow(g,18.)*.35+pow(g,4.)*.12);
 vec2 u=q.xz/(abs(q.y)+.22);float cl=n(u*1.6+t*.02)*.6+n(u*3.6-t*.03)*.3+n(u*8.)*.1;float e=smoothstep(.52,.6,cl)*smoothstep(.0,.2,y);k=mix(k,mix(b,vec3(1.),.6),e*.6*(1.-st*.7));
 if(st>0.){vec2 sp=vec2(atan(q.x,q.z)*28.,q.y*34.);vec2 w=floor(sp);float r=h(w);k+=st*step(.94,r)*smoothstep(.16+r*.05,.02,length(fract(sp)-.5))*vec3(1.)*(.5+.5*sin(t*2.+r*400.))*smoothstep(0.,.3,y);}
 gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
 }`});const x=new THREE.Mesh(new THREE.SphereGeometry(90,24,16),m);x.renderOrder=-10;x.frustumCulled=false;x.tick=t=>m.uniforms.t.value=t;return x}
export function liquid(c1,c2,w=80,o={}){const m=new THREE.ShaderMaterial({transparent:!!o.a,uniforms:{a:{value:new THREE.Color(c1)},b:{value:new THREE.Color(c2)},f:{value:new THREE.Color(o.fog||c1)},t:{value:0},fd:{value:o.fd||.02}},vertexShader:'varying vec3 p;varying float z;uniform float t;void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*.6+t)*.05+cos(w.z*.7+t*1.2)*.05;p=w.xyz;vec4 v=viewMatrix*w;z=-v.z;gl_Position=projectionMatrix*v;}',
 fragmentShader:`uniform vec3 a,b,f;uniform float t,fd;varying vec3 p;varying float z;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}vec2 hh(vec2 p){return vec2(h(p),h(p+7.));}
 float vor(vec2 x){vec2 n=floor(x),q=fract(x);float d=9.,e=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j);vec2 r=g+.5+.4*sin(t*.8+6.28*hh(n+g))-q;float l=dot(r,r);if(l<d){e=d;d=l;}else e=min(e,l);}return e-d;}
 void main(){float v=vor(p.xz*.75);float v2=vor(p.xz*.3+3.);float fo=(1.-smoothstep(.0,.13,v))*exp(-z*.028)*step(.35,h(floor(p.xz*.75)))*.8;vec3 c=mix(a,b,fo);c=mix(c,a*.8,smoothstep(.2,.7,v2)*.5);c=mix(c,f,1.-exp(-z*z*fd*fd));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});const x=new THREE.Mesh(new THREE.PlaneGeometry(w,w,40,40).rotateX(-PI/2),m);x.tick=t=>m.uniforms.t.value=t;return x}
let paint;export function ground(){if(paint)return paint;const n=512,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),r=rng(11);x.fillStyle='#e9e9e9';x.fillRect(0,0,n,n);const W=(px,py,f)=>{for(const i of[-n,0,n])for(const j of[-n,0,n]){x.save();x.translate(px+i,py+j);f();x.restore()}};
 for(let i=0;i<260;i++){const px=r()*n,py=r()*n,a=r()*6,w=14+r()*46,h=5+r()*14,l=r()<.5;x.globalAlpha=.05+r()*.09;x.fillStyle=l?'#fff':'#8d8a96';W(px,py,()=>{x.rotate(a);x.beginPath();x.ellipse(0,0,w,h,0,0,7);x.fill()})}
 x.lineCap='round';for(let i=0;i<520;i++){const px=r()*n,py=r()*n,a=-1.57+(r()-.5)*1.1,l=5+r()*11;x.globalAlpha=.1+r()*.16;x.strokeStyle=r()<.55?'#fff':'#6f6c7c';x.lineWidth=1+r()*2.2;W(px,py,()=>{x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(Math.cos(a)*l*.5+2,Math.sin(a)*l*.5,Math.cos(a+.3)*l,Math.sin(a+.3)*l);x.stroke()})}
 paint=new THREE.CanvasTexture(c);paint.wrapS=paint.wrapT=THREE.RepeatWrapping;paint.colorSpace=THREE.SRGBColorSpace;paint.anisotropy=8;return paint}
export function terrain(o){const g=new THREE.PlaneGeometry(o.w||52,o.d||60,o.sx||90,o.sz||104).rotateX(-PI/2),P=g.attributes.position,n=P.count,col=new Float32Array(n*3),c=new THREE.Color(),[A,B,C,D]=o.cols.map(x=>new THREE.Color(x));
 for(let i=0;i<n;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,o.h(x,z));const v=noise(x*.55,z*.55)*.6+noise(x*1.7,z*1.7)*.4;c.copy(A).lerp(B,v);const pth=o.path?o.path(x,z):0;if(pth>0)c.lerp(C,Math.min(1,pth*(.65+noise(x*2.4,z*2.4)*.6)));const hh=P.getY(i);if(hh>.5)c.lerp(D,Math.min(.85,(hh-.5)*.35));c.multiplyScalar(.93+noise(x*5,z*5)*.14);c.toArray(col,i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));{const u=g.attributes.uv;for(let i=0;i<n;i++)u.setXY(i,P.getX(i)*.21,P.getZ(i)*.21)}g.computeVertexNormals();const m=new THREE.Mesh(g,toon({rim:.0,map:ground()}));m.receiveShadow=true;return m}
// ---------- objetos de cenário
export const PR={
 tree(b,x,y,z,s,r,c1,c2,tr='#6b4630'){b.add(0,lat([[.32,-.2],[.17,.25],[.13,.9],[.18,1.4]],8),tr,[x,y,z],[0,r()*6,(r()-.5)*.15],s,{g:.4});for(let i=0;i<5;i++){const a=i*1.3+r(),d=i?.55:0;b.add(0,ico(i?.62:.85,1),i%2?c1:c2,[x+sin(a)*d*s,y+(1.75+(i?r()*.4:.45))*s,z+cos(a)*d*s],[r()*3,r()*3,0],[s,s*.85,s],{flat:1,g:.5})}},
 pine(b,x,y,z,s,r,c,snow){b.add(0,cyl(.09,.16,.7,7),'#5a3d2c',[x,y+.3*s,z],[0,0,0],s);for(let i=0;i<4;i++){b.add(0,cone(.85-i*.18,.95,9),shade(c,i*.02),[x,y+(.95+i*.52)*s,z],[(r()-.5)*.08,r()*3,0],s,{g:.6});if(snow)b.add(0,cone(.6-i*.13,.5,9),'#f4fbff',[x,y+(1.2+i*.52)*s,z],[0,r(),0],s)}},
 rock(b,x,y,z,s,r,c,c2){b.add(0,ico(.6,0),c,[x,y+.15*s,z],[r()*3,r()*3,r()*3],[s,s*(.7+r()*.6),s],{flat:1,g:.45});if(c2)b.add(0,ico(.35,0),c2,[x+.45*s,y+.05,z+.25*s],[r()*3,r()*3,0],s,{flat:1})},
 cactus(b,x,y,z,s,r){const c='#4f8f4a';b.add(0,cap(.2,1.3,9),c,[x,y+.7*s,z],[0,0,0],s,{g:.4});for(const k of[-1,1]){const h=.6+r()*.4;b.add(0,cap(.12,.28,8),c,[x+k*.3*s,y+h*s,z],[0,0,PI/2],s);b.add(0,cap(.12,.4,8),shade(c,.04),[x+k*.46*s,y+(h+.25)*s,z],[0,0,0],s)}b.add(0,sph(.1,8,6),'#ff7aa0',[x,y+1.55*s,z],[0,0,0],s)},
 pillar(b,x,y,z,s,r,c,broke){const h=broke?1+r():2.8;b.add(0,box(1,.3,1,.05),shade(c,-.05),[x,y+.12*s,z],[0,0,0],s);b.add(0,cyl(.32,.38,h,10),c,[x,y+(.25+h/2)*s,z],[0,r(),0],s,{flat:1,g:.35});if(!broke)b.add(0,box(.95,.28,.95,.05),shade(c,.04),[x,y+(h+.35)*s,z],[0,0,0],s);else b.add(0,cyl(.32,.34,1.1,10),shade(c,-.03),[x+.9*s,y+.3*s,z+.5*s],[PI/2,0,r()*3],s,{flat:1})},
 crystal(b,x,y,z,s,r,c,n=4){for(let i=0;i<n;i++){const a=i*2.1+r();b.add(0,oct(.35),i%2?c:shade(c,.12),[x+sin(a)*.3*s*(i?1:0),y+(i?.4:.75)*s,z+cos(a)*.3*s*(i?1:0)],[cos(a)*.35*(i?1:0),a,-sin(a)*.35*(i?1:0)],[.7*s,(i?1.5:2.7)*s,.7*s],{flat:1,glow:i==0})}},
 shroom(b,x,y,z,s,r,c){b.add(0,cyl(.08,.13,.5,8),'#f4e6cc',[x,y+.2*s,z],[0,0,.1],s);b.add(0,lat([[.42,0],[.36,.18],[.18,.32],[0,.36]],12),c,[x,y+.42*s,z],[.1,0,.1],s,{g:.4});for(let i=0;i<4;i++){const a=i*1.6+r();b.add(0,sph(.055,6,5),'#fff',[x+sin(a)*.25*s,y+.65*s,z+cos(a)*.25*s],[0,0,0],s)}},
 bush(b,x,y,z,s,r,c,fl){for(let i=0;i<4;i++)b.add(0,ico(.38,1),shade(c,(i%2)*.05),[x+(r()-.5)*.8*s,y+.18*s,z+(r()-.5)*.6*s],[r()*3,0,r()*3],s,{flat:1,g:.5});if(fl)for(let i=0;i<5;i++)b.add(0,sph(.06,6,5),fl,[x+(r()-.5)*.9*s,y+.45*s,z+(r()-.1)*.5*s],[0,0,0],s)},
 lantern(b,x,y,z,s,c){b.add(0,cyl(.05,.08,1.7,7),'#4a3a34',[x,y+.8*s,z],[0,0,0],s);b.add(0,tor(.22,.04,PI),'#4a3a34',[x+.2*s,y+1.65*s,z],[0,0,0],s);b.add(0,box(.24,.32,.24,.05),c,[x+.42*s,y+1.38*s,z],[0,0,0],s,{glow:1});b.add(0,cone(.24,.18,4),'#4a3a34',[x+.42*s,y+1.62*s,z],[0,PI/4,0],s)},
 bones(b,x,y,z,s,r){for(let i=0;i<5;i++)b.add(0,tor(.7-Math.abs(i-2)*.08,.06,PI,10),'#efe4c8',[x,y,z+(i-2)*.42*s],[0,0,0],s);b.add(0,cyl(.07,.07,2.2,6),'#e4d6b4',[x,y+.68*s,z],[PI/2,0,0],s)},
 door(b,x,y,z,s,r){b.add(0,box(1.1,1.9,.16,.04),'#2e2a48',[x,y+.95*s,z],[0,r()-.5,(r()-.5)*.25],s);b.add(0,box(.82,1.6,.18,.03),'#8f86d6',[x,y+.92*s,z],[0,0,(r()-.5)*.2],s,{glow:r()>.6})}
};
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const arena=(x,z)=>Math.hypot(x/4.1,(z+.2)/7.1);
export const THEMES=[
 {sky:['#3f8fd0','#a9dcec','#e9f3c9'],sun:'#fff3c0',fog:'#b9dfd2',cols:['#7cb944','#5a9a3c','#cfae76','#8a7a58'],hemi:['#e9f7ff','#567a3c',1.75],dl:['#fff0cf',2.7],pcol:'#e8ffa0',
  prop(b,r,x,z,h,d){const q=r();if(x>1.5)return PR.bush(b,x,h,z,.7,r,'#4f9a3c','#ffd0e0');if(q<.5)PR.tree(b,x,h,z,.9+r()*.8,r,'#4c9a38','#6fbb45');else if(q<.62)PR.pine(b,x,h,z,1+r()*.6,r,'#2f7a4a');else if(q<.76)PR.shroom(b,x,h,z,1+r()*1.4,r,['#e0523c','#e8943a','#c04a86'][r()*3|0]);else if(q<.9)PR.bush(b,x,h,z,1.1,r,'#58a53f','#fff0a0');else PR.rock(b,x,h,z,1+r(),r,'#8d9a86','#6f9a4c')}},
 {sky:['#2f7fb8','#ffd9a0','#ffc27a'],sun:'#fff0b8',fog:'#f3cd98',cols:['#eac27c','#dba75c','#f6dfae','#b9703f'],hemi:['#fff1d6','#b0713c',1.7],dl:['#fff0cc',2.9],pcol:'#ffe2a0',
  prop(b,r,x,z,h,d){const q=r();if(x>1.5)return PR.rock(b,x,h,z,.6,r,'#c98a52');if(q<.25)PR.cactus(b,x,h,z,1+r()*.8,r);else if(q<.5)PR.pillar(b,x,h,z,1+r()*.3,r,'#ddb67c',r()<.6);else if(q<.8)PR.rock(b,x,h,z,1.3+r()*1.8,r,'#c07a48','#d99a62');else if(q<.88)PR.bones(b,x,h,z,1,r);else PR.lantern(b,x,h,z,1.1,'#ffcf6a')}},
 {sky:['#1f3f78','#6fb6dc','#dff3fa'],sun:'#ffffff',dir:[-.35,.4,-1],fog:'#b8dcee',cols:['#eef7fc','#cfe4f1','#a9cfe6','#7fb0d2'],hemi:['#eaf6ff','#7fa3c9',1.7],dl:['#fdf6ff',2.4],pcol:'#ffffff',stars:.35,
  prop(b,r,x,z,h,d){const q=r();if(x>1.5)return PR.crystal(b,x,h,z,.5,r,'#9fe3ff',3);if(q<.5)PR.pine(b,x,h,z,1+r()*.8,r,'#2e6a78',1);else if(q<.75)PR.crystal(b,x,h,z,1+r()*1.1,r,'#86d8ff',5);else PR.rock(b,x,h,z,1.2+r(),r,'#8fa9c2','#f2faff')}},
 {sky:['#2c1a2e','#8c3a34','#ff9a4a'],sun:'#ffd08a',fog:'#7c3a34',cols:['#5a4348','#473338','#7a5a50','#33262c'],hemi:['#ffd9b8','#6a2f2a',1.6],dl:['#ffd0a0',2.5],pcol:'#ffb04a',lava:1,
  prop(b,r,x,z,h,d){const q=r();if(x>1.5)return PR.rock(b,x,h,z,.7,r,'#4a383e');if(q<.6)PR.rock(b,x,h,z,1.2+r()*2,r,'#4f3c42','#6a4a48');else if(q<.8)PR.crystal(b,x,h,z,1+r(),r,'#ff7a2a',4);else if(q<.92)PR.pillar(b,x,h,z,1.1,r,'#5a464c',r()<.5);else PR.lantern(b,x,h,z,1.2,'#ff9a3a')}},
 {sky:['#0f0d22','#3a3470','#8f86c9'],sun:'#e9e2ff',dir:[.25,.42,-1],fog:'#4a437c',cols:['#6a648f','#57517c','#8f89b8','#3c375c'],hemi:['#e2dcff','#45406e',1.8],dl:['#e9e0ff',2.2],pcol:'#d5c9ff',stars:1,
  prop(b,r,x,z,h,d){const q=r();if(x>1.5)return PR.rock(b,x,h,z,.6,r,'#6a648f');if(q<.3)PR.door(b,x,h,z,1.1+r()*.5,r);else if(q<.6)PR.pillar(b,x,h,z,1.1+r()*.4,r,'#8c86b4',r()<.5);else if(q<.78)PR.crystal(b,x,h,z,1+r(),r,'#b9a5ff',4);else if(q<.9){for(let i=0;i<3;i++)PR.rock(b,x,h+1.2+i*1.1,z,.8-i*.2,r,'#5e5886')}else PR.lantern(b,x,h,z,1.2,'#d9ccff')}}
];
export function lights(s,T,o={}){const h=new THREE.HemisphereLight(...T.hemi),d=new THREE.DirectionalLight(...T.dl);d.position.set(...(o.pos||[-5,11,7]));d.castShadow=true;const c=d.shadow.camera,q=o.r||9;c.left=-q;c.right=q;c.top=q;c.bottom=-q;c.near=1;c.far=34;d.shadow.mapSize.set(1024,1024);d.shadow.bias=-.0012;d.shadow.normalBias=.03;s.add(h,d,d.target);return{h,d}}
export function finish(s,b){const g=b.merge();const out=[];if(g.main){const m=new THREE.Mesh(g.main,toon({rim:.25}));m.castShadow=m.receiveShadow=true;s.add(m);out.push(m)}if(g.glow){const m=new THREE.Mesh(g.glow,new THREE.MeshBasicMaterial({vertexColors:true}));s.add(m);out.push(m)}return out}
export function grass(s,list,color){const g=new THREE.BufferGeometry();const v=[],c=[],C=new THREE.Color(color),D=C.clone().offsetHSL(0,0,.12);for(let i=0;i<4;i++){const a=i*1.7,x=cos(a)*.07,z=sin(a)*.07,w=.028,h=.2+i%2*.09;v.push(x-w*cos(a),0,z-w*sin(a),x+w*cos(a),0,z+w*sin(a),x+cos(a)*.08,h,z+sin(a)*.08);for(const q of[C,C,D])c.push(q.r,q.g,q.b)}g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3==1?1:0),3));
 const u={value:0},m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.onBeforeCompile=q=>{q.uniforms.uT=u;q.vertexShader='uniform float uT;\n'+q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.x+=sin(uT*2.+instanceMatrix[3].x*1.5+instanceMatrix[3].z)*position.y*.35;')};const im=new THREE.InstancedMesh(g,m,list.length),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();list.forEach(([x,y,z,k],i)=>{E.set(0,x*9,0);im.setMatrixAt(i,M.compose(new THREE.Vector3(x,y,z),Q.setFromEuler(E),new THREE.Vector3(k,k,k)))});im.receiveShadow=true;s.add(im);im.tick=t=>u.value=t;return im}
export function battleWorld(i,seed=1){const T=THEMES[i],s=new THREE.Scene(),r=rng(i*97+seed),ticks=[];s.fog=new THREE.Fog(T.fog,30,58);const k=sky(...T.sky,{sun:T.sun,dir:[-1,.33,-.3],stars:T.stars});s.add(k);ticks.push(k.tick);lights(s,T,{r:10.5,pos:[6,12,7]});
 const H=(x,z)=>{const d=arena(x,z);if(d<1)return noise(x*1.4,z*1.4)*.05;const e=d-1;if(T.lava&&d>1.12&&d<1.75&&z<7)return .04-smooth(1.12,1.2,d)*1.1+smooth(1.62,1.75,d)*1.1;return smooth(0,.35,e)*.25+(x<3?1:.08)*smooth(.2,2.6,e)*(1.5+noise(x*.3+9,z*.3)*4.2)};
 s.add(terrain({cols:T.cols,h:H,path:(x,z)=>smooth(1.05,.55,Math.abs(x-sin(z*.4)*.8)/3)*.95}));if(T.lava){const l=liquid('#ff8a2a','#ffe27a',60,{fog:T.fog,fd:.025});l.position.y=-.45;s.add(l);ticks.push(l.tick)}
 const b=new Build();let n=0;for(let t=0;t<420&&n<58;t++){const x=-17+r()*24,z=(r()-.5)*34,d=arena(x,z);if(d<(T.lava?1.85:1.22)||!T.lava&&PROPS.size&&Math.hypot(x+9.5,z+1)<4.4||x>6.5||(x>2.5&&Math.abs(z)<8))continue;n++;T.prop(b,r,x,z,H(x,z)-.05,d)}
 // moldura próxima da arena
 for(let a=0;a<18;a++){const q=a/18*PI*2,x=sin(q)*4.3,z=cos(q)*7.4-.2;if(x>2.2)continue;if(T.lava){PR.rock(b,x*.98,0,z*.98,.35+r()*.3,r,'#5a464a')}else if(r()<.75)PR.rock(b,x,H(x,z),z,.35+r()*.4,r,shade(T.cols[3],.08));else if(i!=1)PR.bush(b,x,H(x,z),z,.7,r,T.cols[1])}
 for(let j=0;j<46;j++){const x=(r()-.5)*7.6,z=(r()-.5)*13;if(arena(x,z)>1)continue;const pth=Math.abs(x-sin(z*.4)*.8);if(pth<1.7&&i!=2)b.add(0,cyl(.2+r()*.24,.22+r()*.24,.07,7),shade(T.cols[2],-.04-r()*.05),[x,.03,z],[0,r()*3,0],[1,1,.8],{flat:1,g:.1});else if(i==0)for(let k=0;k<3;k++)b.add(0,sph(.055,6,5),['#fff','#ffd0e0','#fff0a0'][j%3],[x+r()*.4,.16,z+r()*.4]);else b.add(0,ico(.09+r()*.1,0),i==3?'#ff8a3a':T.cols[3],[x,.05,z],[r()*3,0,0],1,{flat:1,glow:i==3&&r()<.5})}
 // peças de marco ao fundo
 const y0=H(0,-13);if(i==0&&!PROPS.has('x_arvore')){PR.tree(b,.4,y0-.3,-14,3.4,r,'#3f8f3a','#8fd04a')}if(i==1&&!PROPS.has('x_arena')){for(const x of[-3,3])PR.pillar(b,x,H(x,-11),-11,1.9,r,'#e0b878',0);b.add(0,box(8,.7,1.6,.1),'#cf9d5c',[0,H(3,-11)+6.4,-11]);b.add(0,sph(.6,14,10),'#ffd35a',[0,H(3,-11)+7.2,-11],[0,0,0],1,{glow:1})}if(i==2)PR.crystal(b,-12,H(-12,5),5,3,r,'#8fe0ff',7);
 if(i==3){b.add(0,cone(6,9,12),'#3a2a30',[-24,3,-3],[0,0,0],1,{flat:1,g:.6});b.add(0,cone(1.5,2.2,10),'#ff8a2a',[-24,6.6,-3],[0,0,0],1,{glow:1})}if(i==4){for(let j=0;j<5;j++)b.add(0,box(1.2-.1*j,7-Math.abs(j-2)*1.6,1.2,.08),shade('#4a4478',j%2*.05),[-15,H(-15,0)+3,(j-2)*1.7],[0,j,0],1,{g:.6});b.add(0,tor(2.2,.14,PI*1.7,30),'#d9ccff',[-15.5,H(-15,0)+6.2,0],[0,PI/2,2],1,{glow:1})}
 {const L=[['x_arvore',-9,-1.5,6.4,1.6],['x_arena',-10.5,-1,4.6,1.57],['x_torre',-9.5,-2.5,7.5,1.8],null,['x_torre',-9.5,1.5,8,1.3]][i],m=L&&prop(L[0],L[1],Math.min(H(L[1],L[2]),H(L[1]+1.5,L[2]))-.25,L[2],L[3],L[4]);if(m)s.add(m)}
 finish(s,b);
 if(i<1||i==2){const l=[];for(let j=0;j<420;j++){const x=-10+r()*14,z=(r()-.5)*22;const p=Math.abs(x-sin(z*.4)*.8)/3;if(p<.7&&arena(x,z)<1)continue;l.push([x,H(x,z),z,.8+r()*.9])}const g=grass(s,l,i?'#9fc9dc':'#5fa83a');ticks.push(g.tick)}
 return{scene:s,T,tick:t=>ticks.forEach(f=>f(t)),i}}
export const HUBPOI=[['campanha','Campanha',[0,6.0,-4.2]],['arena','Arena',[-6.6,1.7,-1.2]],['loja','Mercado',[7.6,1.0,.9]],['invocar','Invocação',[5.6,2.0,-4.3]],['torre','Torre',[9.4,3.4,-3.4]],['guilda','Guilda',[-8.8,1.5,2.9]],['correio','Caixa de Correio',[4.4,2.15,2.4]],['eventos','Evento',[8.6,5.9,-8.5]],['fonte','Fonte dos Desejos',[0,.95,3.7]]];
// HUB 3D: reino ao entardecer azul, centralizado e simetrico (arte aprovada), predios Meshy, sem personagens
export function hubWorld(){const s=new THREE.Scene(),r=rng(5),ticks=[];const T={hemi:['#cfe2ff','#3a5a7a',1.55],dl:['#ffe0b8',2.4]};s.fog=new THREE.Fog('#7fa8d8',44,128);const k=sky('#1c2f7a','#3a6fd0','#c8e2f4',{sun:'#ffd9a0',dir:[.55,.16,-1],stars:.55});s.add(k);ticks.push(k.tick);lights(s,T,{r:16,pos:[-8,14,10]});
 const sea=liquid('#1c6fb8','#8fd0f2',150,{fog:'#7fa8d8',fd:.011});sea.position.y=-2.6;s.add(sea);ticks.push(sea.tick);
 // estrela cadente
 {const sb=new Build();sb.add(0,sph(.09,8,6),'#ffffff',[0,0,0],[0,0,0],1,{glow:1});for(let i=1;i<=7;i++)sb.add(0,box(.5,.045,.045),'#cfe6ff',[-i*.42,i*.16,0],[0,0,.36],1,{glow:1});const sg=new THREE.Group();finish(sg,sb);s.add(sg);ticks.push(t=>{const q=(t*.045)%1;sg.position.set(-16+q*34,13.5-q*5.5,-46);sg.visible=q<.82})}
 const R=(x,z)=>Math.hypot(x/13.4,(z+.6)/7.7)+noise(x*.5+3,z*.5)*.14;const H=(x,z)=>{const d=R(x,z);let y=d<1?0:-4.5*smooth(1,1.22,d);y+=smooth(3.3,4.6,-z)*1.15*(d<1.08?1:0);return y};
 s.add(terrain({w:42,d:27,cols:['#6fae52','#558c3e','#e8dcc0','#a87a52'],h:H,path:(x,z)=>Math.max(smooth(1,.72,Math.hypot(x,z-1.6)/3.9),smooth(1,.5,Math.abs(x)/1.6)*(z>-7&&z<9?1:0),smooth(1,.5,Math.abs(z-1.4-Math.abs(x)*.06)/1.1)*(Math.abs(x)<11?1:0))}));
 const b=new Build(),wall='#fbf0d8',roof='#e2603f',teal='#1288a8',gold='#f2b83e',crys='#2fc4ff',stone='#e9dcbc';
 // paredao da ilha e praca da fonte
 for(let i=0;i<48;i++){const a=i/48*PI*2,x=sin(a)*13.6,z=cos(a)*7.9-.6;b.add(0,ico(1.15+r()*.5,0),i%3?'#b98a62':'#9a6c4c',[x,-1.9-r()*.4,z],[r()*3,r()*3,0],[1,1.35,1],{flat:1,g:.4})}
 b.add(0,cyl(3.1,3.25,.14,44),'#efe0bc',[0,.03,1.6]);b.add(0,tor(2.82,.07,PI*2,56),gold,[0,.11,1.6],[PI/2,0,0]);b.add(0,tor(2.1,.05,PI*2,48),teal,[0,.11,1.6],[PI/2,0,0]);
 // caminhos de pedra
 const slabs=(x1,z1,x2,z2,n)=>{for(let i=0;i<=n;i++){const t=i/n,x=x1+(x2-x1)*t+(i%2?.16:-.16),z=z1+(z2-z1)*t;b.add(0,cyl(.52,.56,.07,9),i%3?stone:'#dfc99c',[x,.05,z],[0,r()*3,0],[1,1,.82],{flat:1,g:.15})}};
 slabs(0,-.6,0,-3.2,4);slabs(-3.2,.8,-5.6,-1.2,4);slabs(3.2,1.0,6.2,.4,4);slabs(-3.4,2.0,-8.4,2.2,6);slabs(3.4,2.8,4.3,2.6,2);
 const banner=(x,y,z,c,ry=0)=>{b.add(0,cyl(.045,.055,2.6,7),'#6a4428',[x,y+1.3,z]);b.add(0,sph(.09,8,6),gold,[x,y+2.66,z],[0,0,0],1,{glow:1});b.add(0,box(.78,.06,.06),gold,[x,y+2.42,z],[0,ry,0]);b.add(0,ext([[-.3,0],[.3,0],[.3,-1.05],[0,-.8],[-.3,-1.05]],.03,.008),c,[x,y+2.4,z],[0,ry,0],1,{g:.35});b.add(0,oct(.13),crys,[x,y+1.95,z+.04],[0,ry,0],[.8,1.25,.5],{flat:1,glow:1})};
 // PREDIOS MESHY (com reserva nos modelos antigos se algum nao carregar)
 // h = altura final / altura normalizada do modelo (maior dimensao=2; ver assets-meshy/convert_report.json); hfb = h do modelo reserva antigo (altura normalizada=1)
 const put2=(id,fb,x,y,z,h,ry=0,hfb=h)=>{const m=prop(id,x,y,z,h,ry)||(fb&&prop(fb,x,y,z,hfb,ry));if(m)s.add(m);return!!m};
 const temCastelo=put2('x_castelo','x_farol',0,.92,-6.4,4.85,0,7.4); // altura final 6.97: topo dentro do quadro, acima do painel Jogue!
 const temFonte=put2('x_fonte',null,0,0,1.6,1.78,0);
 put2('x_estatua','x_arena',-6.6,0,-2.4,2.3,.15,4.6);
 put2('x_mercado','x_loja',7.2,0,-1.2,2.35,-.15,3.4);
 put2('x_guilda2','x_guilda',-8.8,0,1.2,1.8,.35,3.6);
 put2('x_torre2','x_torre',9.4,.15,-3.6,3.4,-.2,6.8);
 put2('x_arvore2','x_arvore',5.6,0,-5.2,2.15,-.2,3.4);
 // escadaria e braseiros do castelo
 for(let i=0;i<6;i++){b.add(0,box(3.1-i*.13,.22,.52,.04),i%2?'#f0dcb0':'#e6d0a0',[0,.08+i*.2,-3.1-i*.4]);b.add(0,box(3.1-i*.13,.05,.06),gold,[0,.19+i*.2,-2.87-i*.4])}
 for(const k of[-1,1]){b.add(0,cyl(.16,.24,.95,9),stone,[k*1.95,.48,-2.9]);b.add(0,lat([[.08,0],[.34,.1],[.42,.3]],12),gold,[k*1.95,.95,-2.9]);b.add(0,sph(.2,10,8),'#ff9a3a',[k*1.95,1.38,-2.9],[0,0,0],[1,1.25,1],{glow:1});b.add(0,sph(.11,8,6),'#ffe08a',[k*1.95,1.52,-2.9],[0,0,0],[1,1.3,1],{glow:1});banner(k*2.6,0,-2.3,k<0?teal:'#d9501a')}
 if(!temCastelo){b.add(0,cyl(2.0,2.4,.7,20),'#e6d2aa',[0,1.25,-6.4]);b.add(0,lat([[1.35,0],[1.1,1.2],[.86,3.1],[.8,3.9],[1.1,4.1],[1.1,4.3],[0,4.3]],20),wall,[0,1.55,-6.4],[0,0,0],1,{g:.3});b.add(0,cyl(.62,.62,.95,12),'#fff3b0',[0,6.35,-6.4],[0,0,0],1,{glow:1});b.add(0,lat([[1.05,0],[.75,.5],[.3,.95],[0,1.3]],16),teal,[0,6.85,-6.4]);b.add(0,box(.85,1.25,.08,.04),'#57e6e0',[0,1.8,-5.1],[0,0,0],1,{glow:1})}
 // FONTE reserva procedural
 if(!temFonte){const fx=0,fz=1.6;b.add(0,lat([[1.72,0],[1.78,.22],[1.6,.5],[1.42,.58]],36),stone,[fx,.05,fz],[0,0,0],1,{g:.25});b.add(0,tor(1.62,.09,PI*2,44),gold,[fx,.62,fz],[PI/2,0,0]);b.add(0,cyl(1.42,1.42,.07,36),'#4fd4f2',[fx,.55,fz],[0,0,0],1,{glow:1});b.add(0,lat([[.5,0],[.3,.25],[.22,.7],[.34,.9]],16),'#f3e2ba',[fx,.5,fz],[0,0,0],1,{g:.3});
  const cb=new Build();cb.add(0,oct(.5),crys,[0,0,0],[0,0,0],[.62,1.25,.62],{flat:1,glow:1});const cg=new THREE.Group();finish(cg,cb);cg.position.set(fx,1.95,fz);s.add(cg);ticks.push(t=>{cg.rotation.y=t*.8;cg.position.y=1.95+sin(t*1.6)*.08})}
 banner(-8.6,0,-.6,teal);banner(9.4,0,.6,'#d9501a');banner(-8.0,0,3.4,'#2d7c38');
 // CAIXA DE CORREIO (frente direita)
 {const cx=4.4,cz=2.4;b.add(0,cyl(.08,.1,1.0,7),'#6a4428',[cx,.5,cz]);b.add(0,box(.78,.56,.58,.1),'#e2603f',[cx,1.22,cz],[0,-.3,0]);b.add(0,ext([[-.48,0],[.48,0],[0,.34]],.66,.04),gold,[cx,1.5,cz],[0,-.3,0],1,{g:.35});b.add(0,box(.46,.06,.05),'#5a2418',[cx+.08,1.3,cz+.3],[0,-.3,0]);b.add(0,box(.34,.24,.03),'#fff6e3',[cx+.1,1.42,cz+.32],[.25,-.3,.12]);b.add(0,box(.05,.4,.05),gold,[cx+.42,1.55,cz-.05]);b.add(0,ext([[0,0],[.3,.07],[0,.16]],.02,.005),'#ff2f45',[cx+.45,1.68,cz-.05]);b.add(0,box(.5,.36,.4,.05),'#8a5432',[cx-.75,.18,cz+.45],[0,.4,0])}
 // penhascos laterais com neve e pinheiros
 for(const k of[-1,1]){b.add(0,ico(2.2,0),'#7a8aa8',[k*13.2,-.6,-2.5],[r()*3,r()*3,0],[1,1.5,1],{flat:1,g:.5});b.add(0,ico(1.5,0),'#8a9ab8',[k*12.4,.9,-3.4],[r()*3,0,0],[1,1.3,1],{flat:1,g:.5});b.add(0,ico(1.1,0),'#f4fbff',[k*12.4,2.0,-3.4],[0,r()*3,0],[1,.55,1],{flat:1});PR.pine(b,k*12.8,.6,-1.2,1.1,r,'#2f6a5a',1);PR.pine(b,k*11.9,.2,-.2,.85,r,'#2f6a5a',1);PR.crystal(b,k*11.7,0,-4.6,.65,r,crys,3)}
 // vegetacao, lampioes, flores e cristais
 for(const [x,z,q]of[[-12,-.6,.9],[-4.4,-5.8,.95],[12.2,-2.6,.9],[12,2.6,.85],[-11.8,3.4,.75],[8.8,3.2,.7],[-8.4,-4.6,.85]])PR.tree(b,x,H(x,z),z,q,r,'#3f8a4a','#5fae52');
 for(const [x,z]of[[-3.6,1.6],[3.6,1.6],[-2.7,-1.5],[2.7,-1.5],[-2.7,4.3],[2.7,4.3]])PR.lantern(b,x,0,z,.85,'#ffe28a');
 for(let i=0;i<20;i++){const x=(r()-.5)*24,z=-6+r()*11;if(Math.hypot(x,z-1.6)<3.9||R(x,z)>.92||Math.abs(x)<1.7&&z<4||[[-6.6,-2.4],[7.2,-1.2],[-8.8,1.2],[5.6,-5.2]].some(q=>Math.hypot(x-q[0],z-q[1])<2.3))continue;PR.bush(b,x,H(x,z),z,.5,r,'#4a9a4a',['#fff0a0','#ffb0c8','#fff'][i%3])}
 for(let i=0;i<60;i++){const x=(r()-.5)*25,z=-6.5+r()*12;if(Math.hypot(x,z-1.6)<3.5||R(x,z)>.93)continue;b.add(0,sph(.07,6,5),['#fff','#ffd0e0','#fff0a0','#ff9a5a'][i%4],[x,H(x,z)+.14,z])}
 PR.crystal(b,-4.1,0,-4.7,.8,r,crys,4);PR.crystal(b,3.9,0,-4.9,.7,r,crys,3);
 finish(s,b);
 // montanhas azuis em camadas, ilhas flutuantes e nuvens estilizadas
 const f=new Build();{const q=rng(21),mt=new Build();for(let i=0;i<26;i++){const n=i%2,x=-62+i*5+q()*3,h=9+q()*13;mt.add(0,cone(5+q()*4,h,6),n?'#3d6fb4':'#2f5798',[x,h/2-4,(n?-58:-66)-q()*6],[0,q()*3,0],[1,1,.7],{flat:1,g:.7});if(h>15)mt.add(0,cone(1.9,h*.26,6),'#e6f4ff',[x,h-4-h*.12,(n?-58:-66)+1.2],[0,q()*3,0],[1,1,.8],{flat:1})}finish(s,mt)}
 for(const [x,y,z,q]of[[-26,2.5,-34,1.7],[25,4.5,-38,1.9],[-40,6,-48,2.2],[41,1.5,-30,1.4],[-17,5.5,-44,1.2],[16,7,-48,1.3]]){f.add(0,cone(2.4,4.2,9),'#8a7a9a',[x,y-2,z],[PI,0,0],q,{flat:1});f.add(0,cyl(2.4,2.3,.6,14),'#5a9a52',[x,y+.2,z],[0,0,0],q);PR.tree(f,x,y+.6*q,z,q,r,'#3f8a4a','#5fae52');PR.crystal(f,x+1.3*q,y+.4*q,z+.6,.55*q,r,crys,3);f.add(0,box(.34,3.4,.06),'#9fe8ff',[x+2.1*q,y-1.7,z+.4],[0,0,0],q,{glow:1})}
 finish(s,f);
 {const cb=new Build();for(const [x,y,z,q]of[[-19,8.5,-30,1.6],[20,9.5,-34,1.9],[-30,11,-44,2.2],[31,7.5,-28,1.4],[0,12.5,-52,2.4]]){for(let i=0;i<5;i++)cb.add(0,ico(1.1-(i%2)*.3,1),'#e8efff',[x+(i-2)*1.5*q,y+((i*7)%3)*.35*q,z],[0,i,0],[q*1.35,q*.5,q],{flat:1,g:.12})}const cg=new THREE.Group();finish(cg,cb);s.add(cg);ticks.push(t=>cg.position.x=sin(t*.05)*2.2)}
 // BALAO colorido (esquerda do ceu)
 {const bb=new Build();bb.add(0,lat([[0,-1.05],[.55,-.85],[.88,-.25],[.84,.42],[.48,.9],[0,1.08]],16),'#e2603f',[0,0,0],[0,0,0],1,{g:.4});bb.add(0,tor(.87,.09,PI*2,20),teal,[0,-.05,0],[PI/2,0,0]);bb.add(0,tor(.62,.07,PI*2,18),gold,[0,.62,0],[PI/2,0,0]);bb.add(0,cone(.3,.4,10),gold,[0,1.2,0]);for(const [x,z]of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])bb.add(0,cyl(.02,.02,.85,5),'#6a4428',[x*.8,-1.35,z*.8],[z*.5,0,-x*.5]);bb.add(0,box(.62,.5,.62,.06),'#a8683c',[0,-1.95,0]);bb.add(0,box(.66,.12,.66,.03),gold,[0,-1.72,0]);const bg=new THREE.Group();finish(bg,bb);bg.scale.setScalar(1.15);s.add(bg);ticks.push(t=>{bg.position.set(-6.2+sin(t*.11)*1.1,7.3+sin(t*.7)*.28,-11);bg.rotation.z=sin(t*.5)*.05})}
 // DIRIGIVEL do Evento (direita do ceu, voando devagar)
 {const dg=new THREE.Group(),dm=prop('x_dirigivel',0,-1.6,0,1.6,.25)||prop('x_baleia',0,-1.2,0,2.9,-PI/2);if(dm)dg.add(dm);s.add(dg);ticks.push(t=>{dg.position.set(8.6+sin(t*.14)*.7,6.6+sin(t*.8)*.22,-8.5);dg.rotation.z=sin(t*.6)*.03;dg.rotation.y=sin(t*.14)*.08})}
 const l=[];for(let j=0;j<520;j++){const x=(r()-.5)*26,z=-8+r()*14;if(R(x,z)>.93||Math.hypot(x,z-1.6)<3.5||Math.abs(x)<1.4&&z<4)continue;l.push([x,H(x,z),z,.8+r()*.7])}const g=grass(s,l,'#5a9a4a');ticks.push(g.tick);
 return{scene:s,tick:t=>ticks.forEach(f=>f(t)),H}}
// Pedestal para a tela de herói e altar de invocação
export function stageWorld(kind){const s=new THREE.Scene(),ticks=[];const al=kind=='altar',T=al?{hemi:['#e8dcff','#5a4a8a',1.7],dl:['#fff0e0',2.6]}:{hemi:['#fff6ea','#4a8088',1.9],dl:['#fff0d6',2.8]};const k=al?sky('#120d2c','#3f2f78','#c86a9a',{sun:'#ffe2f2',dir:[0,.5,-1],stars:1}):sky('#0f5a66','#3fa39c','#f6d9a4',{sun:'#fff2c8',dir:[.2,.3,-1]});s.add(k);ticks.push(k.tick);lights(s,T,{r:4,pos:[-3,6,5]});s.fog=new THREE.Fog(al?'#5a3f88':'#8fbfae',14,40);const b=new Build(),r=rng(3);
 b.add(0,lat([[0,-.6],[1.9,-.6],[1.75,-.32],[1.5,-.3],[1.5,-.06],[1.35,0],[0,0]],al?12:24),al?'#8f84c4':'#f3e2bd',[0,0,0],[0,0,0],1,{g:.25});b.add(0,tor(1.33,.035,PI*2,48),al?'#ffd9f2':'#f2b83e',[0,.01,0],[PI/2,0,0],1,{glow:1});b.add(0,tor(.8,.02,PI*2,40),al?'#ffd9f2':'#1f7f86',[0,.01,0],[PI/2,0,0],1,{glow:al});
 for(let i=0;i<8;i++){const a=i*PI/4+.2;if(al)PR.crystal(b,sin(a)*4,-1.2,cos(a)*4-1,1.3,r,['#ffb0e0','#b8a0ff','#8fe6ff'][i%3],4);else if(cos(a)<.5)PR.pillar(b,sin(a)*4.4,-1.6,cos(a)*4.4-1,1.25,r,'#e9d5ae',i%3==0)}b.add(0,cyl(8,8,.4,30),al?'#4a3f80':'#7fb58a',[0,-.85,-1],[0,0,0],1,{g:0});finish(s,b);
 return{scene:s,tick:t=>ticks.forEach(f=>f(t))}}
