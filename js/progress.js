// PROGRESSÃO, ECONOMIA, INVENTÁRIO, INVOCAÇÃO e SALVAMENTO
import {HEROES,HERO,CLASSES,ENEMIES,defOf} from './heroes.js?v=20261227zl';
import * as R from './runas.js?v=20261227zl';
import {stage,STAGES,foeMul,enemyLv} from './campaign.js?v=20261227zl';
export const VER=1,KEY='heroes-legacy-v1';
export let S=null;
export const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
export const newSave=()=>({v:VER,rev:0,name:'Guardião',lv:1,xp:0,gold:3000,gems:1600,tickets:10,ess:10,tomes:20,ref:10,en:60,enT:Date.now(),
 heroes:{kaena:nh(),pipa:nh(),grumo:nh(),lia:nh()},shards:{},runas:{},gear:[],gid:1,team:['grumo','kaena','pipa','lia',null],prog:0,stars:{},seen:{},pity5:0,pity4:0,hist:[],pulls:0,
 tower:0,arena:{pts:1000,day:'',n:0},day:'',daily:{},dclaim:{},ach:{},st:{wins:0,pulls:0,ups:0,enh:0,arena:0,bosses:0,energy:0,evo:0},
 login:{day:'',n:0},fonte:{diaAt:0,ouroAt:0,recarga:0,gratis:0},shop:{day:'',b:{}},dun:{},titan:{},exp:[null,null,null],mail:[{id:'boas',t:'Bem-vindo ao Farol',m:'A chama escolheu você como novo Guardião do Legado. Leve isto para a viagem.',r:{gems:500,tickets:10}}],skin:{},set:{snd:1,mus:1,hq:1},auto:0,spd:1});
const nh=()=>({lv:1,star:0,b:1,u:1,eq:[0,0,0,0]});
// ---- salvamento: aparelho + conta (quando disponível)
let cloud=null,cloudOk=false,tm=0;
export function save(){S.rev++;S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}
 if(cloudOk&&!tm)tm=setTimeout(async()=>{tm=0;try{await cloud.set({s:JSON.stringify(S),rev:S.rev})}catch{}},4000)}
export function flush(){if(cloudOk&&tm){clearTimeout(tm);tm=0;cloud.set({s:JSON.stringify(S),rev:S.rev}).catch(()=>{})}}
export function fix(o){const n=newSave();if(!o.runas){o.runas={};const m={};for(let g=0;g<(o.prog||0);g++)for(const x of R.daFase(g))m[x]=(m[x]||0)+1;if(o.prog>0)(o.mail||=[]).push({id:'runas',t:'Runas do seu caminho',m:'Os heróis agora usam runas para avançar. Estas são das fases que você já venceu.',r:{runas:Object.entries(m).map(([k,v])=>[+k,v])}})}for(const k in n)if(o[k]===undefined)o[k]=n[k];for(const k of['st','set','arena','fonte'])o[k]={...n[k],...(o[k]||{})};return o}
export function setS(o){S=o;return S}
export async function connect(){ // devolve o save da conta se for mais avançado
 try{const c=window.claude;if(!c?.use)return null;const [db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return null;
  const id=await user.id();if(!id)return null;const ref=db.doc('data/users/'+id+'/save');const sn=await ref.get();if(!sn.exists&&sn.metadata?.fromCache)return null;
  cloud=ref;cloudOk=true;if(sn.exists){const d=sn.data();const o=JSON.parse(d.s);return o}}catch{}return null}
export function loadLocal(){try{const j=localStorage.getItem(KEY);return j?fix(JSON.parse(j)):null}catch{return null}}
// ---- atributos
const RM=[0,.86,.94,1.03,1.14,1.27];
const G=l=>1+.09*(l-1);
export const SLOTS=['Arma','Armadura','Escudo','Amuleto'],SSTAT=['atk','hp','def','crit'];
const GP=[0,.07,.11,.16,.22,.3];
export function gearVal(g){if(g.s==3)return(.02+.02*g.r)*(1+.06*g.e);const b=[115,1050,45][g.s];return b*GP[g.r]*G(g.p)*(1+.09*g.e)}
export const starOf=id=>HERO[id].r+S.heroes[id].star;
export const maxLv=()=>Math.min(100,6+S.lv*2);
export function calc(def,lv,star,m={}){const c=CLASSES[def.c],k=(RM[def.r]||1)*(1+.18*star)*G(lv);return{hp:c.hp*k,atk:c.atk*k,def:c.def*k,spd:c.spd,rng:c.rng,crit:c.crit}}
export function heroStats(id){const h=S.heroes[id],s=calc(HERO[id],h.lv,h.star);h.eq.forEach((gi)=>{const g=gi&&S.gear.find(x=>x.id==gi);if(!g)return;s[SSTAT[g.s]]+=gearVal(g);if(g.sub)s[g.sub[0]]*=1+g.sub[1]});const B=marcas(id);for(let k=0;k<=(h.av||0)&&k<R.MAXAV;k++)R.pede(HERO[id].c,k).forEach((r,i)=>{if(k<(h.av||0)||(h.ru||0)>>i&1){const a=R.attrs(r);for(const q in a)s[q]+=a[q]}});for(const q of['atk','hp','def'])s[q]*=1+(B[q]||0);s.crit+=B.crit||0;return s}
// soma das marcas permanentes dos avanços
export const marcas=id=>{const o={};for(let k=0;k<(S.heroes[id].av||0);k++)for(const[q,v]of Object.entries(R.AVANCOS[k].b))o[q]=(o[q]||0)+v;return o};
// ---- runas
export function runasDe(id){const h=S.heroes[id],P=R.pede(HERO[id].c,h.av||0),falta={};return P.map((r,i)=>{const on=!!((h.ru||0)>>i&1),lv=R.CORES[R.cor(r)].lv;let st='on';if(!on){const n=(S.runas[r]||0)-(falta[r]||0);falta[r]=(falta[r]||0)+1;st=n<=0?'nao':h.lv<lv?'nivel':'ok'}return{r,i,on,st,lv}})}
export function embute(id,i){const x=runasDe(id)[i];if(!x||x.on||!S.runas[x.r]||S.heroes[id].lv<x.lv)return false;S.runas[x.r]--;S.heroes[id].ru=(S.heroes[id].ru||0)|1<<i;save();return x.r}
export const podeAvancar=id=>{const l=runasDe(id);return l.length>0&&l.every(x=>x.on)};
export function avanca(id){if(!podeAvancar(id))return false;const h=S.heroes[id];h.av=(h.av||0)+1;h.ru=0;save();return h.av}
export const pasOf=id=>{const h=S.heroes[id];return HERO[id].pas.filter((p,i)=>i==0||h.star>=2||h.lv>=30||(h.av||0)>=4)};
export const powOf=s=>Math.round(s.atk*3.2+s.hp*.32+s.def*3.4+s.crit*s.atk*2);
export const power=id=>Math.round(powOf(heroStats(id))*(1+.02*(S.heroes[id].b+S.heroes[id].u+(S.heroes[id].t||1)-3)+.04*pasOf(id).length+.12*((marcas(id).ult||0)+(marcas(id).tec||0))));
export const teamPower=(t=S.team)=>t.reduce((a,i)=>a+(i?power(i):0),0);
export const skillK=l=>1+.07*(l-1);
export function allySpec(id){const h=S.heroes[id],B=marcas(id);return{def:HERO[id],key:id,lv:h.lv,star:starOf(id),stats:heroStats(id),pas:pasOf(id),ultK:skillK(h.u)*(1+(B.ult||0)),basK:skillK(h.b),tecK:skillK(h.t||1)*(1+(B.tec||0)),tec2K:skillK(h.b||1)*(1+(B.tec||0)),skin:S.skin[id]?.on}}
export function foeSpec(e,mul){const d=defOf(e.id),s=calc({...d,r:3},e.lv,0);let H=mul.hp,A=mul.atk;if(e.elite){H*=1.7;A*=1.15}if(e.boss){H*=(e.boss>=1?4.6:3.4)*(e.boss>=1?(d.hpm||1):1);A*=e.boss>=1?1.25:1.1}
 s.hp*=H;s.atk*=A;s.def*=mul.def;if(e.boss){s.rng=Math.max(s.rng,2);s.spd*=.85;if(d.c=='mago')s.rng=4}
 return{def:d,key:d.id,lv:e.lv,stats:s,pas:e.pas||[],boss:e.boss||0,elite:e.elite,mech:e.mech,minion:(e.mech||d.mech)=='summon'?foeSpec({id:e.minion||d.minion,lv:e.lv},{...mul,hp:mul.hp*.55}):null}}
export const stageWaves=st=>st.waves.map(w=>w.map(e=>foeSpec(e,st.mul)));
export const foePower=waves=>Math.round(Math.max(...waves.map(w=>w.reduce((a,s)=>a+powOf(s.stats)*(s.boss?.55:1),0)))*1.08);
// ---- economia
export const lvCost=l=>({gold:Math.round(42*Math.pow(l,1.3)),tomes:Math.round(1+l*.55)});
export const skCost=l=>({gold:300*l*l,ess:l*2});
export const STARC=[0,0,20,40,60,90,130],starCost=s=>({sh:STARC[s],ess:s*6,gold:800*s*s});
export const enhCost=g=>({gold:Math.round(120*(g.e+1)*g.r),ref:1+(g.e*.8|0)});
export const enMax=()=>60+S.lv*2,EN_MS=300000;
export function tickEnergy(){const m=enMax(),n=Date.now();if(S.en>=m){S.enT=n;return}const k=Math.floor((n-S.enT)/EN_MS);if(k>0){S.en=Math.min(m,S.en+k);S.enT+=k*EN_MS}}
const NAMES={gold:'gold',gems:'gems',tickets:'tickets',ess:'ess',tomes:'tomes',ref:'ref',en:'en'};
export function give(r){const out=[];for(const k in r){if(!r[k])continue;if(k=='gear'){for(const g of r.gear){g.id=S.gid++;S.gear.push(g);out.push({k:'gear',g})}}else if(k=='shards'){for(const [i,n] of r.shards){S.shards[i]=(S.shards[i]||0)+n;out.push({k:'shard',id:i,n})}}else if(k=='runas'){for(const[i,n]of r.runas){S.runas[i]=(S.runas[i]||0)+n;out.push({k:'runa',id:i,n})}}else if(NAMES[k]){S[k]+=r[k];out.push({k,n:r[k]})}}return out}
export const can=c=>Object.entries(c).every(([k,v])=>k=='sh'||S[k]>=v);
export function pay(c){if(!can(c))return false;for(const k in c)if(k!='sh')S[k]-=c[k];return true}
export const xpNeed=l=>Math.round(40+l*22+l*l*1.2);
export function gainXp(n){S.xp+=n;let up=0;while(S.lv<60&&S.xp>=xpNeed(S.lv)){S.xp-=xpNeed(S.lv);S.lv++;up++;S.en+=15;S.gems+=30}return up}
export function mkGear(ilv,luck=0,r=Math.random){const q=r()-luck,R=q<.03?5:q<.13?4:q<.38?3:q<.7?2:1,g={s:r()*4|0,r:R,p:Math.max(1,ilv),e:0,by:null};if(R>=3)g.sub=[['atk','hp','def'][r()*3|0],[.04,.07,.11][R-3]];return g}
// ---- progresso de missões
export function newDay(){const d=today();if(S.day!=d){S.day=d;S.daily={};S.dclaim={};S.arena.n=0;S.dun={};S.titan={};S.shop={day:d,b:{}}}}
export function mark(k,n=1){S.daily[k]=(S.daily[k]||0)+n;S.st[k]=(S.st[k]||0)+n}
export const DAILY=[{k:'wins',n:3,t:'Vença 3 batalhas',r:{gold:1500,tomes:8}},{k:'pulls',n:1,t:'Invoque 1 herói',r:{gems:40}},{k:'ups',n:3,t:'Suba 3 níveis de heróis',r:{gold:1000,ess:4}},{k:'enh',n:1,t:'Aprimore 1 equipamento',r:{ref:8}},{k:'arena',n:1,t:'Dispute 1 duelo na Arena',r:{gems:40}},{k:'energy',n:30,t:'Gaste 30 de energia',r:{tickets:1}}];
export const ACH=[{id:'prog',t:n=>`Conclua ${n} fases da campanha`,v:()=>S.prog,s:[5,15,30,50,75,100,150,200,250],r:i=>({gems:100+i*40,tickets:1+(i>>1)})},
 {id:'col',t:n=>`Reúna ${n} heróis`,v:()=>Object.keys(S.heroes).length,s:[6,10,15,20,26],r:i=>({gems:150+i*100})},
 {id:'wins',t:n=>`Vença ${n} batalhas`,v:()=>S.st.wins,s:[10,30,80,200,500],r:i=>({gems:80+i*50,ess:10+i*10})},
 {id:'bosses',t:n=>`Derrote ${n} chefes`,v:()=>S.st.bosses,s:[1,5,15,30,50],r:i=>({tickets:2+i})},
 {id:'ups',t:n=>`Suba ${n} níveis de heróis`,v:()=>S.st.ups,s:[10,50,150,300],r:i=>({tomes:30+i*40,gold:2000*(i+1)})},
 {id:'evo',t:n=>`Evolua estrelas ${n} vez(es)`,v:()=>S.st.evo,s:[1,5,15,30],r:i=>({ess:20+i*20,gems:100})},
 {id:'tower',t:n=>`Alcance o andar ${n} da Torre`,v:()=>S.tower,s:[5,15,30,50],r:i=>({gems:100+i*60,ref:20+i*15})}];
export const achState=a=>{const i=S.ach[a.id]||0;return i>=a.s.length?null:{i,n:a.s[i],v:Math.min(a.v(),a.s[i]),ok:a.v()>=a.s[i],r:a.r(i)}};
export const LOGIN=[{gold:2000},{gems:100},{tomes:25},{tickets:2},{ess:20},{gems:200},{tickets:5,gems:200}];
// ---- invocação
export const RATE=[0,.25,.35,.28,.10,.02],PITY5=60,PITY4=10,COST1=150,COST10=1400,DUP=20;
export function rollOne(r=Math.random){S.pity5++;S.pity4++;let R;const q=r();
 if(S.pity5>=PITY5||q<RATE[5])R=5;else if(S.pity4>=PITY4||q<RATE[5]+RATE[4])R=4;else R=q<.40?3:q<.75?2:1;
 if(R==5)S.pity5=0;if(R>=4)S.pity4=0;const l=HEROES.filter(h=>h.r==R),h=l[r()*l.length|0],isNew=!S.heroes[h.id];
 if(isNew)S.heroes[h.id]=nh();else S.shards[h.id]=(S.shards[h.id]||0)+DUP;
 S.pulls++;S.hist.unshift({h:h.id,d:Date.now()});S.hist.length=Math.min(S.hist.length,60);return{id:h.id,r:R,isNew}}
// ---- Fonte dos Desejos: invocação (diamantes) + desejo de ouro
export const FONTE={diaMs:24*3600e3,ouroMs:5*60e3,ouro1:3000,ouro10:27000,recargaMeta:1500};
export function fonteState(now=Date.now()){if(!S.fonte||typeof S.fonte!='object')S.fonte={diaAt:0,ouroAt:0,recarga:0,gratis:0};
 const f=S.fonte;for(const k of['diaAt','ouroAt','recarga','gratis'])if(!Number.isFinite(f[k])||f[k]<0)f[k]=0;
 // save antigo: se o presente diário da fonte já foi pego hoje, o próximo grátis
 // de diamante só libera à meia-noite (não duplica o benefício na migração)
 if(!f.diaAt&&S.seen?.fonte==today()){const d=new Date(now);d.setHours(24,0,0,0);f.diaAt=d.getTime()}
 return{diaLivre:now>=f.diaAt,diaMs:Math.max(0,f.diaAt-now),ouroLivre:now>=f.ouroAt,ouroMs:Math.max(0,f.ouroAt-now),recarga:f.recarga,gratis:f.gratis}}
export function summon(n,opts={}){const now=Date.now(),st=fonteState(now);let pago=0,gratis=0;
 if(opts.fonte&&n==1&&(st.gratis>0||st.diaLivre)){if(st.gratis>0)S.fonte.gratis--;else S.fonte.diaAt=now+FONTE.diaMs;gratis=1}
 else if(S.tickets>=n)S.tickets-=n;
 else{const c=n==10?COST10:COST1;if(S.gems<c)return null;S.gems-=c;pago=c}
 const out=Array.from({length:n},()=>rollOne());mark('pulls',n);
 let ganhou=0;if(opts.fonte&&pago){S.fonte.recarga+=pago;while(S.fonte.recarga>=FONTE.recargaMeta){S.fonte.recarga-=FONTE.recargaMeta;S.fonte.gratis++;ganhou++}}
 save();out.pago=pago;out.gratis=gratis;out.recarregou=ganhou;return out}
export function goldWish(n){const now=Date.now(),st=fonteState(now),c=n==10?FONTE.ouro10:FONTE.ouro1;let gratis=0;
 if(n==1&&st.ouroLivre){S.fonte.ouroAt=now+FONTE.ouroMs;gratis=1}
 else if(S.gold<c)return null;else S.gold-=c;
 const r={tomes:0,ess:0,ref:0,gear:[]};let azul=0;const itemAzul=()=>{let f=1;return mkGear(Math.max(2,S.prog),0,()=>f?(f=0,.25):Math.random())};
 for(let i=0;i<n;i++){const q=Math.random();
  if(q<.14){r.gear.push(itemAzul());azul++} // item azul (raro) garantido na tabela
  else if(q<.48){r.tomes+=6+(Math.random()*5|0);r.ess+=1}
  else if(q<.78){r.ess+=3+(Math.random()*3|0);r.ref+=2}
  else{r.ref+=5+(Math.random()*4|0);r.tomes+=3}}
 if(n==10&&!azul)r.gear.push(itemAzul()); // 10x garante item azul
 if(!r.gear.length)delete r.gear;
 // presente diário antigo preservado: entra no 1º desejo de ouro do dia
 let diario=0;if(S.seen.fonte!=today()){S.seen.fonte=today();diario=1;r.gold=(r.gold||0)+500+S.lv*50;r.ess+=5}
 const xp=5*n,up=gainXp(xp);save();return{r,xp,up,gratis,diario,azul:Math.max(azul,n==10?1:0)}}
// ---- evolução
export function levelUp(id,times=1){const h=S.heroes[id];let k=0;while(k<times&&h.lv<maxLv()&&pay(lvCost(h.lv))){h.lv++;k++}if(k){mark('ups',k);save()}return k}
export function skillUp(id,w){const h=S.heroes[id];h[w]||=1;if(h[w]>=10||!pay(skCost(h[w])))return false;h[w]++;save();return true}
export function starUp(id){const h=S.heroes[id],t=starOf(id)+1;if(t>6)return false;const c=starCost(t);if((S.shards[id]||0)<c.sh||!can(c))return false;pay(c);S.shards[id]-=c.sh;h.star++;S.st.evo++;save();return true}
export function equip(id,gid){const g=S.gear.find(x=>x.id==gid);if(!g)return;if(g.by)S.heroes[g.by].eq[g.s]=0;const o=S.heroes[id].eq[g.s];if(o){const p=S.gear.find(x=>x.id==o);if(p)p.by=null}S.heroes[id].eq[g.s]=gid;g.by=id;save()}
export function unequip(gid){const g=S.gear.find(x=>x.id==gid);if(g?.by){S.heroes[g.by].eq[g.s]=0;g.by=null;save()}}
export function autoEquip(id){for(let s=0;s<4;s++){const c=S.gear.filter(g=>g.s==s&&(!g.by||g.by==id)).sort((a,b)=>gearVal(b)-gearVal(a))[0];if(c&&c.by!=id)equip(id,c.id)}}
export function enhance(gid){const g=S.gear.find(x=>x.id==gid);if(!g||g.e>=15||!pay(enhCost(g)))return false;g.e++;mark('enh');save();return true}
export const sellVal=g=>Math.round(80*g.r*g.r*(1+g.p*.05)+g.e*60*g.r);
export function sell(gid){const i=S.gear.findIndex(x=>x.id==gid);if(i<0||S.gear[i].by)return;S.gold+=sellVal(S.gear[i]);S.gear.splice(i,1);save()}
// ---- modos: configurações de batalha
export function endStage(st,sim){const g=st.g,first=g>=S.prog,r={gold:st.rew.gold,tomes:st.rew.tomes,ess:st.rew.ess,ref:st.rew.ref};
 const pool=HEROES.filter(h=>h.r<=3||g>60&&h.r<=4||g>150);if(Math.random()<(st.boss?.9:.35)){const h=pool[(g*7+(Math.random()*4|0))%pool.length];r.shards=[[h.id,st.boss?4+(g/60|0):2]]}
 if(first||Math.random()<.45)r.gear=[mkGear(st.lv,st.boss?.06:0)];
 const dr=R.daFase(g).filter((_,i)=>first||Math.random()<(st.boss?.85:i?.4:.6));if(dr.length)r.runas=dr.map(x=>[x,1]);
 if(first){r.gems=st.first.gems;r.tickets=st.first.tickets;S.prog=Math.max(S.prog,g+1)}
 S.stars[g]=Math.max(S.stars[g]||0,sim.stars);if(st.boss)S.st.bosses++;mark('wins');return{r,xp:st.rew.xp,first}}
export function towerFloor(n){const g=Math.min(249,Math.round(n*3.1)),st=stage(Math.min(249,g-g%5+(n%5==0?4:2)));const m=foeMul(g),k=1+n*.004;return{waves:st.waves.map(w=>w.map(e=>foeSpec(e,{hp:m.hp*k*1.1,atk:m.atk*k,def:m.def}))),world:st.world,rew:{gold:400+n*70,ess:2+(n*.25|0),gems:n%5==0?60:15}}}
export function arenaFoe(k){ // times controlados por IA, montados com heróis reais
 const pts=S.arena.pts+[-60,20,110][k],seed=(S.st.arena||0)*3+k+1;let a=seed*48271%2147483647;const r=()=>(a=a*48271%2147483647)/2147483647;
 const by=c=>HEROES.filter(h=>c.includes(h.c)),pick=l=>l[r()*l.length|0];const team=[];const add=l=>{let h,i=0;do h=pick(l);while(team.includes(h)&&i++<20);team.push(h)};
 add(by(['tanque']));add(by(['guerreiro','assassino']));add(by(['mago']));add(by(['arqueiro','suporte']));add(by(['curandeiro']));
 const L=Math.max(1,Math.round((S.team.reduce((x,i)=>x+(i?S.heroes[i].lv:0),0)/Math.max(1,S.team.filter(Boolean).length))+[-2,0,2][k])),m=[.68,.84,1][k]*Math.min(1.25,.78+(S.arena.pts-1000)*.0004);
 return{n:['Bronze','Prata','Ouro'][k]+' · Esquadra '+['Alba','Brisa','Cinza','Delta','Éter','Fulgor','Gávea','Hera'][seed%8],pts,k,gain:[12,20,32][k],team:team.map(d=>{const s=calc(d,L,1);s.hp*=m;s.atk*=m;return{def:d,key:d.id,lv:L,star:Math.min(6,d.r+1),stats:s,pas:L>=10?[d.pas[0]]:[]}})}}
// ligas da arena (contra equipes do jogo): cada promoção dá um prêmio, uma vez só
export const LIGAS=[['Madeira',0],['Bronze',950],['Prata',1150],['Ouro',1400],['Platina',1750],['Lenda',2200]].map(([n,p],i)=>({n,p,i,r:{gems:60*i,tickets:i>1?i-1:0,ref:5*i}}));
export const liga=()=>LIGAS.filter(l=>S.arena.pts>=l.p).at(-1);
export const premioLiga=()=>{const l=(S.arena.lp||1)+1;return l<=liga().i?LIGAS[l]:null};
export const DUNS=[{id:'ouro',n:'Cofre Dourado',d:'Muito ouro',foes:['ferreiro','enfaixado','saqueador'],w:1,r:g=>({gold:2500+g*160})},{id:'tomo',n:'Biblioteca Alada',d:'Tomos de experiência',foes:['eco','olho','fatuo'],w:4,r:g=>({tomes:22+(g*.7|0)})},{id:'ess',n:'Veio de Essência',d:'Essência e pedras de refino',foes:['gelatina','floco','casca'],w:2,r:g=>({ess:8+(g*.16|0),ref:8+(g*.12|0)})}];
export function dungeon(d){const g=Math.max(2,S.prog-2),lv=enemyLv(g),m=foeMul(g),T=k=>Array.from({length:k},(_,i)=>foeSpec({id:d.foes[i%3],lv,elite:k>3&&i==0},m));return{waves:[T(3),T(4)],world:d.w,rew:d.r(g)}}
export function titan(){const w=new Date().getDay()%5,g=Math.max(5,S.prog),lv=enemyLv(g),m=foeMul(g),id=['raizgor','khepur','ysgrim','magnar','semnome'][w],s=foeSpec({id,lv,boss:1},m);const ref=s.stats.hp;s.stats.hp*=12;return{waves:[[s]],world:w,ref,def:ENEMIES[id],tiers:[.4,1,2,3.5,6],rew:t=>({gold:1500*t+g*30*t,gems:30*t,ess:4*t,tickets:t>=4?1:0})}}
export const EXPS=[{h:.5,n:'Patrulha',r:l=>({gold:500+l*30,tomes:4})},{h:2,n:'Escolta',r:l=>({gold:1500+l*80,tomes:10,ref:5})},{h:8,n:'Ruínas',r:l=>({gold:4000+l*160,ess:12,gems:40})}];
export function shopItems(){const d=S.shop.day||today();let a=[...d].reduce((x,c)=>x*31+c.charCodeAt(0)|0,7)>>>0;const r=()=>(a=(a*1103515245+12345)&0x7fffffff)/0x7fffffff;const h=HEROES.filter(x=>x.r<=4)[r()*22|0],h2=HEROES.filter(x=>x.r<=5&&x.r>=3)[r()*15|0],L=enemyLv(S.prog);
 return[{id:'free',n:'Baú do Farol',i:'chest',free:1,g:()=>({gold:800+S.prog*40,tomes:5,gems:20})},{id:'tomes',n:'20 Tomos',i:'tomes',c:{gold:2400},m:3,g:()=>({tomes:20})},{id:'ess',n:'10 Essências',i:'ess',c:{gold:5000},m:2,g:()=>({ess:10})},{id:'ref',n:'15 Pedras de Refino',i:'ref',c:{gold:3000},m:3,g:()=>({ref:15})},{id:'sh1',n:'10 Fragmentos',h:h.id,c:{gold:4000+h.r*1500},m:2,g:()=>({shards:[[h.id,10]]})},{id:'sh2',n:'10 Fragmentos',h:h2.id,c:{gems:60*h2.r},m:2,g:()=>({shards:[[h2.id,10]]})},{id:'tk',n:'Selo de Invocação',i:'tickets',c:{gems:130},m:5,g:()=>({tickets:1})},{id:'gear',n:'Arsenal do Dia',i:'gear',c:{gems:160},m:2,g:()=>({gear:[mkGear(L,.25)]})},{id:'en',n:'+60 de Energia',i:'en',c:{gems:50},m:4,g:()=>({en:60})}]}
export const skinPrice=id=>HERO[id].r*100;
