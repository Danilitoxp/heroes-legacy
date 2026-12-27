// DEMONSTRAÇÃO DE HABILIDADES: a arena da batalha com o herói e alvos de treino, repetindo um golpe.
import * as THREE from 'three';
import {Sim} from './sim.js?v=20261227zm';
import {BattleView} from './views.js?v=20261227zm';
import {HERO} from './heroes.js?v=20261227zm';
import {WORLDS} from './campaign.js?v=20261227zm';
import {silencia} from './audio.js?v=20261227zm';
import * as P from './progress.js?v=20261227zm';
const ALI=['allies','ally','me'],DUR={u:4.6,t:3.7,b:3.9,p:4};
class Treino extends Sim{
 constructor(id,k,w){const h=HERO[id],fx=k=='u'?h.ult.fxs:k=='t'?h.tec.fxs:k=='b'?h.tec2.fxs:[],aj=fx.some(f=>ALI.includes(f.a)&&f.a!='me')||k=='p'&&/aura|heal/.test(h.pas[0].p),par=['bento','pipa','grumo'].filter(i=>i!=id).slice(0,2),fo=WORLDS[w].foes;
  const mk=i=>({def:HERO[i],key:i,lv:1,stats:{...P.calc(HERO[i],P.S.heroes[id].lv,1),atk:1},pas:[]}),e=i=>P.foeSpec({id:i,lv:1},{hp:1,atk:.01,def:.8});
  super({allies:[{...P.allySpec(id),pas:[]},...(aj?par.map(mk):[])],waves:[[e(fo[0]),e(fo[2]),e(fo[0])]],limit:1e9});this.k=k;this.ev=[];this.state='fight';this.u=this.units[0];this.on=0;
  const al=this.units.filter(u=>!u.side),en=this.units.filter(u=>u.side);[[0,2.6],[-2.3,3.3],[2.3,3.4]].forEach((p,i)=>al[i]&&([al[i].hx,al[i].hz]=p));[[-1.25,-1.5],[1.25,-1.7],[0,-3]].forEach((p,i)=>en[i]&&([en[i].hx,en[i].hz]=p));
  for(const u of en){u.s.def=20;u.max=u.hp=1e9}for(const u of this.units)if(u!=this.u)u.s.rng=60;this.volta(1)}
 volta(ini){this.c=0;this.foi=0;for(const u of this.units){u.st={};u.act=null;u.sh=0;u.tg=null;u.hp=u.max*(u.side?1:.5);u.x=u.hx;u.z=u.hz;u.face=u.side?0:Math.PI;u.mov=false}}
 tick(dt){if(!this.on)return;this.c+=dt;const u=this.u;for(const x of this.units)if(x!=u){x.cd=x.tc=x.tc2=99;x.en=0}
  const tk=this.k=='b'?'tc2':'tc';u.cd=this.k=='p'&&this.foi&&this.c>2.1?u.cd:99;u.tc=u.tc2=99;
  if(this.k=='u'){if(!this.foi&&this.c>.8){this.foi=1;u.en=100;this.order(u.id)}else if(!u.want)u.en=0}else u.en=0;
  if((this.k=='t'||this.k=='b')&&this.c>.75&&!this.foi)u[tk]=0;
  if(this.k=='p'&&this.c>.6&&!this.foi){this.foi=1;u.cd=0;this.emit('pas',{u})}
  super.tick(dt);if(u.act?.k=='tec')this.foi=1;
  if(this.foi)this.d=(this.d||0)+dt;if((this.d||0)>DUR[this.k]||this.c>9){this.d=0;this.lat=[];this.voltas=(this.voltas||0)+1;this.volta()}}
}
export class DemoView{
 constructor(w){this.mundo=w;this.nums=[]}
 // hud mínimo: só os números de dano, dentro da janela
 hud(){const t=this,h={num(p,txt,c,ad){const l=document.querySelector('.dJan.gr .dNum');if(!l||t.nums.length>18||c=='tn'||c=='tx'&&t.nums.some(n=>n.c=='tx'&&n.x==txt))return;const e=document.createElement('div');e.className='num '+c+(ad?' ad':'');e.innerHTML=`<span><b>${txt}</b></span>`;l.append(e);p.x+=(Math.random()-.5)*.7;t.nums.push({e,p,t:.95,c,x:txt})},frame(V,dt){const l=document.querySelector('.dJan.gr .dNum');for(let i=0;i<t.nums.length;i++){const n=t.nums[i];n.t-=dt;if(n.t<=0||!l){n.e.remove();t.nums.splice(i--,1);continue}const v=n.p.clone().project(V.camera);n.e.style.transform=`translate(${(v.x*.5+.5)*l.offsetWidth}px,${(-v.y*.5+.5)*l.offsetHeight}px)`}}};return new Proxy(h,{get:(o,k)=>o[k]||(()=>{})})}
 cena(id,skin,k,on){k=k[0];if(this.ch!=id+skin+k){this.ch=id+skin+k;const s=new Treino(id,k,this.mundo);if(!this.v){this.v=new BattleView(s,this.mundo,this.hud());this.v.intro=0;this.v.demo=1;for(const u of s.units)if(u.side)this.v.add(u)}else{const v=this.v;v.m.forEach(o=>{v.scene.remove(o.b);o.c.dispose()});v.m.clear();v.fx.clear();v.cine=[];v.zoom=0;v.dk=0;v.sim=s;for(const u of s.units)v.add(u)}this.a=0}this.toca(on)}
 toca(on){const s=this.v.sim;if(!!on!=!!s.on){s.on=on?1:0;s.d=0;s.lat=[];s.ev=[];s.volta();this.v.fx.clear();this.v.cine=[];this.nums.forEach(n=>n.e.remove());this.nums=[]}}
 // na janela pequena o som toca só na primeira repetição
 update(dt){silencia(!document.querySelector('.dJan.gr')&&this.v.sim.voltas>0);this.v.update(dt);silencia(0)}
 render(R,a){const v=this.v;if(Math.abs(a-(this.a||0))>.01||this.gg!=!!document.querySelector('.dJan.gr')){this.a=a;this.gg=!!document.querySelector('.dJan.gr');v.resize(a*100,100);v.dist=a>1.72||document.querySelector('.dJan.gr')?Math.max(11.4,20/a+1):10.6}const g=!!document.querySelector('.dJan.gr'),c=v.camera;c.setViewOffset(100*a,100,g?-13*a:-5*a,g?-9:-2,100*a,100);R.render(v.scene,v.camera)}
 fim(){this.nums.forEach(n=>n.e.remove());this.v?.leave();this.v=null}
}
