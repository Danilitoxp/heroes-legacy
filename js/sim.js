// SISTEMA DE BATALHA (lógica pura, sem gráficos): roda igual no jogo e nos testes automáticos.
import {ELEMS} from './heroes.js?v=20261227zj';
// formação espalhada em diagonal (frente 0-1, trás 2-4): aliados à esquerda da tela,
// inimigos espelhados à direita; x = profundidade, z = eixo entre as equipes
const SLOT=[[-1.5,2.3],[1.5,2.5],[-2.9,4.7],[0,5.2],[2.9,4.8]];
let UID=0;
export class Sim{
 constructor({allies,waves,seed=1,limit=100,auto=false}){
  this.r=seed;this.t=0;this.ev=[];this.lat=[];this.units=[];this.waves=waves;this.wi=-1;this.limit=limit;this.auto=auto;this.state='walk';this.phase=2;this.wT=1.25;this.dmgDone=0;this.gold=0;this.chests=0;
  allies.forEach((s,i)=>s&&this.units.push(this.mk(s,0,i)));
  const al=this.units;
  for(const u of al)for(const p of u.pas){
   if(p.p=='auraSpd')al.forEach(x=>x.s.spd*=1+p.v);if(p.p=='auraDef')al.forEach(x=>x.s.def*=1+p.v);
   if(p.p=='auraRegen')al.forEach(x=>x.regen+=p.v)}
  this.next();for(const u of al)if(!u.side)u.z=u.hz+7}
 rnd(){this.r=(this.r*1103515245+12345)&0x7fffffff;return this.r/0x7fffffff}
 mk(s,side,slot,pos){
  const [sx,sz]=SLOT[slot%5],u={id:++UID,side,slot,spec:s,def:s.def,el:s.def.e,cls:s.def.c,boss:s.boss||0,mech:s.mech||s.def.mech,s:{...s.stats},pas:s.pas||[],ultK:s.ultK||1,basK:s.basK||1,
   tc:10+slot*.4,tc2:20+slot*.4,tecK:s.tecK||1,tec2K:s.tec2K||s.tecK||1,x:pos?pos[0]:sx,z:pos?pos[1]:side?-sz:sz,hx:sx,hz:side?-sz:sz,face:side?0:Math.PI,en:0,st:{},sh:0,cd:.3+this.rnd()*.5,act:null,dead:false,regen:0,dealt:0,taken:0,healed:0,rad:s.boss>=1?1.1:s.boss?.8:.45,chT:10,ch:null};
  for(const p of u.pas){if(p.p=='stat')u.s[p.s]=p.s=='crit'?u.s.crit+p.v:u.s[p.s]*(1+p.v);if(p.p=='regen')u.regen+=p.v;if(p.p=='startEn')u.en=p.v}
  u.max=u.hp=u.s.hp;for(const p of u.pas)if(p.p=='startSh')u.sh+=u.max*p.v;return u}
 // passivas entram em cena logo que a luta começa
 passivas(){if(this.psOk)return;this.psOk=1;let i=0;for(const u of this.units)if(!u.dead&&u.def.r&&u.pas.length)this.later(.15+(i++)*.16,()=>!u.dead&&this.emit('pas',{u}))}
 // habilidade automática n (2ª ou 3ª): devolve true se o herói começou a usar
 auto2(u,n){const q=n==2?u.def.tec2:u.def.tec,F=this.foes(u),z=q.fxs[0],help=['ally','allies','me'].includes(z.a);u.tg=this.target(u);const dd=u.tg?Math.hypot(u.tg.x-u.x,u.tg.z-u.z):99,rg=z.a=='around'?z.r:['all','rand','low','back'].includes(z.a)?99:Math.max(u.s.rng+1,4);
  if(!F.length||!(help?!z.heal||z.st||this.mates(u).some(x=>x.hp/x.max<.92):dd<rg+u.tg.rad))return false;u[n==2?'tc2':'tc']=q.cd;if(u.tg&&!help)u.face=Math.atan2(u.tg.x-u.x,u.tg.z-u.z);u.act={k:'tec',n,t:0,d:.95,h:.42};this.emit('tec',{u,n});return true}
 pv(u,k){let v=0;for(const p of u.pas)if(p.p==k)v+=p.v;return v}
 next(){this.wi++;const w=this.waves[this.wi];
  this.units=this.units.filter(u=>u.side==0||!u.dead);
  // tanques e guerreiros na frente
  const fr=x=>['tanque','guerreiro','assassino'].includes(x.def.c)?0:1;
  const s=[...w].sort((a,b)=>(b.boss||0)-(a.boss||0)||fr(a)-fr(b));let i=0;
  for(const e of s){const u=e.boss?this.mk(e,1,3,[0,-3.9]):this.mk(e,1,i++);u.hx=u.x;u.hz=u.z;u.z-=5.5;this.units.push(u);this.emit('spawn',{u})}
  this.emit('wave',{i:this.wi,n:this.waves.length})}
 emit(t,o){this.ev.push({t,...o})}
 later(d,f){this.lat.push({at:this.t+d,f})}
 foes(u){return this.units.filter(x=>x.side!=u.side&&!x.dead)}
 mates(u){return this.units.filter(x=>x.side==u.side&&!x.dead)}
 stat(u,k){let v=u.s[k];if(k=='atk'){if(u.st.atkUp)v*=1+u.st.atkUp.v;const l=this.pv(u,'lowAtk');if(l)v*=1+l*(1-u.hp/u.max)}
  if(k=='def'){if(u.st.defUp)v*=1+u.st.defUp.v;if(u.st.defDn)v*=1-u.st.defDn.v}
  if(k=='spd'){if(u.st.haste)v*=1+u.st.haste.v;if(u.st.slow)v*=1-u.st.slow.v}return v}
 elem(a,b){return ELEMS[a].beats==b?1.3:ELEMS[b].beats==a?.8:1}
 hit(a,b,k,o={}){if(b.dead)return 0;const A=this.stat(a,'atk'),D=this.stat(b,'def');let d=A*k*(o.raw?1:1-D/(D+1.2*a.s.atk));
  const em=this.elem(a.el,b.el);d*=em;let cr=false;if(!o.dot&&this.rnd()<a.s.crit){cr=true;d*=1.6}
  if(b.hp/b.max<.4)d*=1+this.pv(a,'execute');if(o.dot)d*=1+this.pv(a,'dot');
  d*=.94+this.rnd()*.12;if(b.shell)d*=.45;if(b.broken>0)d*=1.35;
  d=Math.max(1,d);let rest=d;if(b.sh>0){const s=Math.min(b.sh,rest);b.sh-=s;rest-=s}
  b.hp-=rest;a.dealt+=d;b.taken+=d;if(a.side==0)this.dmgDone+=d;
  if(!o.dot){b.en=Math.min(100,b.en+Math.min(7,rest/b.max*65));const v=this.pv(a,'vamp');if(v)this.cure(a,a,d*v,1);
   const th=this.pv(b,'thorns')+(b.shell?.15:0);if(th&&!o.th&&!a.dead)this.hit(b,a,0,{th:1,flat:d*th})}
  if(o.flat){b.hp-=o.flat;b.taken+=o.flat;d=o.flat;if(a.side==0)this.dmgDone+=d}
  if(b.ch){b.ch.brk-=d*(o.ult?2.5:1);if(b.ch.brk<=0)this.brk(b)}
  this.emit('dmg',{a,b,d,cr,em,ult:o.ult,dot:o.dot,th:o.th});
  if(b.hp<=0)this.kill(a,b);return d}
 kill(a,b){if(b.dead)return;const rv=this.pv(b,'revive');if(rv&&!b.rev){b.rev=1;b.hp=b.max*rv;b.st={};this.emit('revive',{u:b});return}
  b.hp=0;b.dead=true;b.act=null;b.ch=null;this.emit('die',{u:b,a});if(b.side){const L=b.spec.lv||1,g=Math.round((5+L*2)*(b.boss?8:b.spec.elite?2:1));this.gold+=g;const c=b.boss?3:this.rnd()<(b.spec.elite?.8:.3)?1:0;this.chests+=c;this.emit('loot',{u:b,g,c})}{const e=18+this.pv(a,'killEn');a.en=Math.min(100,a.en+e);if(!a.side&&!a.dead)this.emit('killEn',{u:a,e})}const h=this.pv(a,'killHeal');if(h&&!a.dead)this.cure(a,a,a.max*h,1)}
 cure(a,b,v,flat){if(b.dead)return;if(!flat)v*=1+this.pv(a,'healUp');const h=Math.min(v,b.max-b.hp);b.hp+=h;a.healed+=h;if(h>b.max*.012)this.emit('heal',{u:b,v:h})}
 status(a,b,[k,d,v=0]){if(b.dead)return;if(b.boss>=1&&(k=='stun'||k=='freeze')){if(b.ch){b.ch.brk-=b.ch.max*.35;if(b.ch.brk<=0)this.brk(b)}d*=.35}
  const c=b.st[k];if(!c||c.d<d)b.st[k]={d,v,a,tk:0};if(k=='stun'||k=='freeze'){b.act=null}this.emit('st',{u:b,k})}
 brk(b){b.ch=null;b.chT=13;b.broken=4;b.st.stun={d:3.5,v:0,a:b,tk:0};b.act=null;b.shell=0;this.emit('break',{u:b})}
 knock(a,b){if(b.dead)return;const heavy=b.boss>=1;if(!heavy){const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;b.x+=dx/l*.7;b.z+=dz/l*.7;const d=b.boss?.4:.9;if(!b.st.stun||b.st.stun.d<d)b.st.stun={d,v:0,a,tk:0};b.act=null}this.emit('knock',{u:b,heavy})}
 near(u,l){let b=null,m=1e9;for(const x of l){const d=(x.x-u.x)**2+(x.z-u.z)**2;if(d<m){m=d;b=x}}return b}
 target(u){const f=this.foes(u);if(!f.length)return null;if(u.st.taunt&&!u.st.taunt.a.dead)return u.st.taunt.a;
  if(u.tg&&!u.tg.dead&&u.tg.side!=u.side&&!u.tgT)return u.tg;
  if(u.cls=='assassino'){const b=f.filter(x=>['mago','arqueiro','curandeiro','suporte'].includes(x.cls));if(b.length)return b.reduce((a,x)=>x.hp/x.max*10+Math.abs(x.x-u.x)*.3<a.hp/a.max*10+Math.abs(a.x-u.x)*.3?x:a)}
  return this.near(u,f)}
 pick(u,f){const F=this.foes(u),M=this.mates(u),t=u.tg&&!u.tg.dead?u.tg:this.near(u,F),R=(c,r)=>F.filter(x=>Math.hypot(x.x-c.x,x.z-c.z)<=r+x.rad);
  const ct=u.aim||t;switch(f.a){case'all':return F;case'line':{if(!t)return[];const dx=t.x-u.x,dz=t.z-u.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;return F.filter(x=>{const p=(x.x-u.x)*ux+(x.z-u.z)*uz;return p>0&&p<11&&Math.abs((x.x-u.x)*uz-(x.z-u.z)*ux)<.75+x.rad})}case'aoe':return ct?R(ct,f.r):[];case'one':if(u.aim)return F.length?[this.near(u.aim,F)]:[];return t?[t]:[];case'around':return R(u,f.r);case'low':return F.length?[F.reduce((a,b)=>b.hp/b.max<a.hp/a.max?b:a)]:[];
   case'back':return F.length?[F.reduce((a,b)=>Math.abs(b.z-u.z)>Math.abs(a.z-u.z)?b:a)]:[];case'allies':return M;case'ally':return[M.reduce((a,b)=>b.hp/b.max<a.hp/a.max?b:a)];case'me':return[u];default:return t?[t]:[]}}
 effect(u,f,mul,ult){
  const one=(x,first)=>{if(f.k)this.hit(u,x,f.k*mul,{ult});if(f.heal)this.cure(u,x,this.stat(u,'atk')*f.heal*mul);if(f.sh){x.sh=Math.max(x.sh,this.stat(u,'atk')*f.sh*mul);this.emit('st',{u:x,k:'shield'})}
   if(f.en&&x!=u)x.en=Math.min(100,x.en+f.en);if(f.kb&&first)this.knock(u,x);if(f.st&&first)this.status(u,x,f.st)};
  if(f.a=='rand'){for(let i=0;i<f.n;i++)this.later(i*.09,()=>{const F=this.foes(u);if(F.length&&!u.dead)one(F[this.rnd()*F.length|0],0)});return}
  const n=f.n||1;const sel=f.a=='low'?this.pick(u,f):null;
  for(let i=0;i<n;i++)this.later(i*.14,()=>{for(const x of (sel&&!sel[0]?.dead?sel:this.pick(u,f)))if(!x.dead)one(x,i==0)})}
 basic(u){u.cb=((u.cb??-1)+1)%3;const b=u.def.basic,mul=u.basK*(u.cb==2?1.25:.9);
  if(b.heal){const w=this.mates(u).reduce((a,x)=>x.hp/x.max<a.hp/a.max?x:a);if(w.hp/w.max<.88){this.emit('proj',{a:u,b:w,heal:1,d:.3});this.later(.3,()=>this.cure(u,w,this.stat(u,'atk')*b.heal*mul));u.en=Math.min(100,u.en+15);return}}
  const t=u.tg;if(!t||t.dead)return;const rg=u.s.rng>3,dl=rg?Math.hypot(t.x-u.x,t.z-u.z)/15:0,n=b.n2||1;
  for(let i=0;i<n;i++){if(rg)this.later(i*.12,()=>!t.dead&&this.emit('proj',{a:u,b:t,d:dl}));
   this.later(dl+i*.12,()=>{const l=b.a=='aoe'?this.foes(u).filter(x=>Math.hypot(x.x-t.x,x.z-t.z)<=b.r+x.rad):[t];if(b.a=='aoe')this.emit('splash',{a:u,x:t.x,z:t.z,r:b.r});for(const x of l){this.hit(u,x,b.k*mul*(x==t?1:.6));if(b.st&&i==0)this.status(u,x,b.st)}})}
  u.en=Math.min(100,u.en+(u.side?9:13))}
 ready(u){return u.en>=100&&!u.dead&&!u.st.silence&&!u.st.stun&&!u.st.freeze}
 order(id,aim){const u=this.units.find(x=>x.id==id);if(u&&this.ready(u)){u.want=1;u.aimAt=aim||null;return true}return false}
 wantAuto(u){if(u.side)return true;if(!this.auto)return false;const M=this.mates(u);if(u.cls=='curandeiro')return M.some(x=>x.hp/x.max<.72);const bs=this.units.find(x=>x.boss&&!x.dead&&x.side);if(bs&&!bs.ch&&bs.chT<2.5)return false;return true}
 ult(u){u.want=0;u.en=0;u.aim=u.aimAt||null;u.aimAt=null;if(u.aim)u.face=Math.atan2(u.aim.x-u.x,u.aim.z-u.z);u.act={k:'ult',t:0,d:1.25,h:.62};this.emit('ult',{u})}
 bossTick(u,dt){if(!u.boss)return;if(u.broken>0)u.broken-=dt;if(u.shell>0){u.shell-=dt;if(u.shell<0)u.shell=0}
  if(u.ch){if(u.st.stun||u.st.freeze){}u.ch.t+=dt;if(u.ch.t>=u.ch.d){const c=u.ch;u.ch=null;u.chT=13;this.mechGo(u,c)}return}
  u.chT-=dt;if(u.chT<=0&&!u.act&&!u.st.stun){const m=u.max*(u.boss>=1?.055:.09);u.ch={t:0,d:4.2,brk:m,max:m};this.emit('charge',{u})}}
 mechGo(u){const F=this.foes(u);this.emit('mech',{u,m:u.mech});
  if(u.mech=='summon'){this.cure(u,u,u.max*.05,1);const n=this.mates(u).length;if(n<5&&u.spec.minion)for(let i=0;i<2;i++){const s={...u.spec.minion},v=this.mk(s,1,i,[u.x+(i?1.6:-1.6),u.z+.6]);this.units.push(v);this.emit('spawn',{u:v})}for(const x of F)this.hit(u,x,.7)}
  if(u.mech=='shell'){u.shell=7;u.sh=Math.max(u.sh,u.max*.05);for(const x of F)this.hit(u,x,.8)}
  if(u.mech=='freeze'){[...F].sort((a,b)=>b.s.atk-a.s.atk).slice(0,2).forEach(x=>{this.hit(u,x,1);this.status(u,x,['freeze',3])})}
  if(u.mech=='meteor')for(const x of F){this.hit(u,x,1.35);this.status(u,x,['burn',4,.15])}
  if(u.mech=='void')for(const x of F){this.hit(u,x,1);x.en=Math.max(0,x.en-50);this.status(u,x,['silence',2.5])}}
 tick(dt){if(this.state!='fight'&&this.state!='walk')return;this.t+=dt;
  for(let i=0;i<this.lat.length;i++)if(this.lat[i].at<=this.t){const f=this.lat[i].f;this.lat.splice(i--,1);f()}
  if(this.state=='walk'){this.wT-=dt;for(const u of this.units)if(!u.dead){const out=this.phase==1&&!u.side,dx=u.hx-u.x,dz=(out?u.hz-15:u.hz)-u.z,d=Math.hypot(dx,dz);u.mov=d>.15;if(u.mov){const s=Math.min(d,6.5*dt);u.x+=dx/d*s;u.z+=dz/d*s;u.face=Math.atan2(dx,dz)}else u.face=u.side?0:Math.PI}
   if(this.wT<=0){if(this.phase==1){this.phase=2;this.wT=1.3;for(const u of this.units)if(!u.side&&!u.dead){u.x=u.hx;u.z=u.hz+7}this.next()}else{this.state='fight';this.passivas()}}return}
  for(const u of this.units){if(u.dead)continue;
   if(u.regen)u.hp=Math.min(u.max,u.hp+u.max*u.regen*dt);
   for(const k in u.st){const s=u.st[k];if(!s)continue;s.d-=dt;if(k=='burn'||k=='poison'||k=='hot'){s.tk+=dt;if(s.tk>=1){s.tk-=1;if(k=='hot')this.cure(s.a,u,s.a.s.atk*s.v,1);else this.hit(s.a,u,s.v,{dot:1,raw:1});if(u.dead)break}}if(s.d<=0&&u.st[k]==s)delete u.st[k]}
   if(u.dead)continue;if(u.def.tec){u.tc-=dt;u.tc2-=dt}this.bossTick(u,dt);u.mov=false;if(u.st.stun||u.st.freeze||u.ch)continue;
   if(u.act){u.act.t+=dt;const a=u.act;if(!a.done&&a.t>=a.h){a.done=1;if(a.k=='ult'){this.emit('ultHit',{u});for(const f of u.def.ult.fxs)this.effect(u,f,u.ultK,1)}else if(a.k=='tec'){this.emit('tecHit',{u,n:a.n});if(a.n==2)this.later(u.def.tec2.dl||0,()=>{if(!u.dead)for(const f of u.def.tec2.fxs)this.effect(u,f,u.tec2K,0)});else for(const f of u.def.tec.fxs)this.effect(u,f,u.tecK,0)}else this.basic(u)}if(a.t>=a.d){u.act=null;u.aim=null}continue}
   if(this.ready(u)&&(u.want||this.wantAuto(u))&&this.foes(u).length){u.tg=this.target(u);this.ult(u);continue}
   if(u.def.tec&&!u.st.silence&&(u.tc2<=0&&this.auto2(u,2)||u.tc<=0&&this.auto2(u,1)))continue;
   u.tgT=(this.t*2|0)%4==0;const t=u.tg=this.target(u);u.cd-=dt;if(!t)continue;
   const dx=t.x-u.x,dz=t.z-u.z,d=Math.hypot(dx,dz);u.face=Math.atan2(dx,dz);
   const reach=Math.max((u.s.rng>3?u.s.rng:.8)+t.rad+u.rad*.5,(u.rad+t.rad)*1.55);if(d>reach){const v=(u.cls=='assassino'?4.4:2.7)*(u.st.slow?.6:1)*dt;u.x+=dx/d*v;u.z+=dz/d*v;u.mov=true}
   else if(u.cd<=0){const iv=1.35/this.stat(u,'spd'),D=Math.min(.75,iv*.85);u.cd=iv;u.act={k:'atk',t:0,d:D,h:D*.45};this.emit('atk',{u,d:D})}}
  const L=this.units;for(let it=0;it<3;it++)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.dead||b.dead)continue;const dx=b.x-a.x||.01,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,m=(a.rad+b.rad)*((a.boss||b.boss)?1.2:1.5);if(d<m){const p=(m-d)*.5,wa=a.boss>=1?0:1,wb=b.boss>=1?0:1,tw=wa+wb||1;a.x-=dx/d*p*2*wa/tw;a.z-=dz/d*p*2*wa/tw;b.x+=dx/d*p*2*wb/tw;b.z+=dz/d*p*2*wb/tw}}
  for(const u of L){u.x=Math.max(-3.9,Math.min(3.9,u.x));u.z=Math.max(-6.4,Math.min(6.4,u.z))}
  const A=L.some(u=>u.side==0&&!u.dead),B=L.some(u=>u.side==1&&!u.dead);
  if(!A)this.end(false);else if(!B){if(this.wi+1<this.waves.length){this.state='walk';this.phase=1;this.wT=1.5;this.lat=[];for(const u of L)if(!u.dead){u.act=null;u.st={};u.tg=null;this.cure(u,u,u.max*.12,1)}this.emit('clear',{})}else this.end(true)}
  else if(this.t>this.limit+3)this.end(false,true)}
 end(win,time){this.state='end';this.win=win;const al=this.units.filter(u=>u.side==0),d=al.filter(u=>u.dead).length;this.stars=win?1+(d==0?1:0)+(this.t<55?1:0):0;this.emit('end',{win,time})}
}
