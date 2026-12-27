// HUD DE BATALHA: barras, números, retratos com habilidade, chefe.
import {ic,pic} from './icons.js?v=20261227za';import {RARC,ELEMS} from './heroes.js?v=20261227za';import {thumb,want,THREE,E} from './engine.js?v=20261227za';
const v=new THREE.Vector3(),$=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};
// foto = render do PRÓPRIO modelo 3D em pose de ataque, fundo transparente
// (engine.thumbs); o fundo do cartão é CSS e muda por estado. Heróis, inimigos e NPCs.
const GIF='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; // 1x1 transparente VALIDO (o antigo era truncado: imagem quebrada pintava o cartao)
export const img=(id,big=0)=>(want(id,big),`<img data-th="${id}${big?'!':''}" alt="" src="${thumb(id,big)||GIF}">`);
export class Hud{
 constructor(el){this.el=el;this.b=[];this.n=[]}
 clear(){this.el.innerHTML='';this.b=[];this.n=[];this.boss=null;this.pc=new Map()}
 start(sim,o){this.clear();this.sim=sim;this.o=o;this._t=this._w=0;this.el.innerHTML=`<div class="lay"></div><button class="rb pz" data-a="pause" aria-label="Pausar">${ic('pause')}</button><div class="placar" aria-label="${o.title}"><span>Tempo<b class="ti"></b></span><span>Onda<b class="on"></b></span></div><div class="cmd"><button class="au" data-a="auto" aria-label="Automático">${ic('guerreiro')}<b>Auto</b></button><button data-a="speed" aria-label="Velocidade">${ic('v2')}<b>x1</b></button></div><div class="cards"></div><div class="loot"><span>${pic('gold')}<b class="lg">0</b></span><span>${pic('chest')}<b class="lc">0</b></span></div>`;this.G=this.C=0;
  this.lay=this.el.querySelector('.lay');this.ti=this.el.querySelector('.ti');this.on=this.el.querySelector('.on');this.cards=this.el.querySelector('.cards');this.w=[0,1];
  for(const u of sim.units.filter(u=>!u.side)){const c=$(`<button class="pc" style="--c:${RARC[u.def.r]}" data-a="cast:${u.id}" aria-label="${u.def.n}: ${u.def.ult.n}"><span class="im">${img(u.def.id)}</span><span class="e">${ic(u.el)}</span><span class="h"><b></b></span><span class="m"><b></b></span></button>`);this.cards.append(c);this.pc.set(u.id,{c,u,h:c.querySelector('.h b'),m:c.querySelector('.m b')})}
  this.modes(o.auto,o.spd)}
 modes(a,s){this.el.querySelector('.au')?.classList.toggle('on',!!a);const q=this.el.querySelector('[data-a=speed]');if(q){q.lastElementChild.textContent='x'+s;q.classList.toggle('on',s>1)}}
 add(o){const u=o.u;if(u.boss){this.bossUI(o);return}const e=$(`<div class="bar ${u.side?'en':''} ${u.spec.elite?'el':''}"><i><b></b><s></s></i>${u.side?'':'<u><b></b></u>'}</div>`);this.lay.append(e);o.el=e;o.hb=e.querySelector('i b');o.sb=e.querySelector('s');o.eb=e.querySelector('u b');this.b.push(o)}
 bossUI(o){this.boss?.el.remove();const e=$(`<div class="boss"><span>${o.u.def.n}</span><i><b></b></i><div class="bk2" hidden><span></span><i><b></b></i></div></div>`);this.el.append(e);this.boss={o,el:e,h:e.querySelector('i b'),k:e.querySelector('.bk2'),kt:e.querySelector('.bk2 span'),kb:e.querySelector('.bk2 b')}}
 die(o){o.el?.remove();if(this.boss?.o==o){this.boss.el.remove();this.boss=null}}
 rm(o){const i=this.b.indexOf(o);if(i>=0)this.b.splice(i,1)}
 num(p,t,c,ad){if(this.n.length>26)return;const e=$(`<div class="num ${c}${ad?' ad':''}"><span>${c=='cr'?'<svg class="bs" viewBox="-60 -42 120 84"><path d="M-58 4l22-9-14-15 26 4-3-22 19 14 9-17 8 18 22-15-4 20 29-6-17 16 21 7-24 7 11 16-26-7 0 20-17-14-9 18-9-18-21 15 5-20-29 6 17-14z"/></svg>':''}<b>${t}</b></span></div>`);this.lay.append(e);p.x+=(Math.random()-.5)*.7;this.n.push({e,p,t:c=='tn'||c=='ke'?1.15:.95});}
 wave(i,n){this.w=[i,n];const boss=this.sim.units.find(u=>u.boss);this.flashT(boss?'Chefe!':n>1?`Onda ${i+1}`:'Lutar!')}
 clearWave(){this.flashT('Avante!')}
 gold(n){this.G+=n;const e=this.el.querySelector('.lg');if(e)e.textContent=this.G.toLocaleString('pt-BR')}
 chest(x,y){const e=$(`<div class="fc">${pic('chest','medio')}</div>`);e.style.transform=`translate(${x}px,${y}px)`;this.el.append(e);const t=this.el.querySelector('.loot');requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.transform=`translate(${(t?.offsetLeft||20)+70}px,${(t?.offsetTop||60)+6}px) scale(.6)`}));setTimeout(()=>{e.remove();this.C++;const c=this.el.querySelector('.lc');if(c){c.textContent=this.C;c.parentElement.animate?.([{transform:'scale(1.35)'},{transform:'none'}],250)}},560)}
 wipe(){const e=$('<div class="wipe"></div>');this.el.append(e);setTimeout(()=>e.remove(),900)}
 bossIntro(u,i,n){this.w=[i,n];const e=$(`<div class="bint" style="--c:${ELEMS[u.el].c}"><i></i><i></i>${img(u.def.id,1)}<div><small>${u.boss>=1?'Chefe do mundo':'Chefe da fase'}</small>${u.def.n.split(',')[0]}<em>${u.def.n.split(',')[1]||''}</em></div></div>`);this.el.append(e);setTimeout(()=>e.remove(),1950)}
 flashT(t){this.el.querySelector('.wv')?.remove();const e=$(`<div class="wv">${t}</div>`);this.el.append(e);setTimeout(()=>e.remove(),1400)}
 cut(u){this.el.querySelector('.cut')?.remove();const e=$(`<div class="cut" style="--c:${ELEMS[u.el].c}">${img(u.def.id)}<div><small>${u.def.n}</small>${u.def.ult.n}</div></div>`);this.el.append(e);setTimeout(()=>e.remove(),1150)}
 // contador e moldura de vida dos alvos enquanto mira
 alvos(S){const n=S?S.size:-1;if(n!=this._na){this._na=n;let e=this.el.querySelector('.nalvo');if(n<0)e?.remove();else{if(!e){e=$('<div class="nalvo"></div>');this.el.append(e)}const al=n&&[...S].every(o=>!o.u.side);e.className='nalvo'+(n?al?' cura':'':' zero');e.textContent=n?`${n} ${al?(n>1?'aliados':'aliado'):(n>1?'inimigos na mira':'inimigo na mira')}`:'Nenhum inimigo na mira'}}for(const o of this.b){const q=!!S?.has(o);if(q!=o._al){o._al=q;o.el.classList.toggle('alvo',q)}}}
 charge(u){this.ch=u}
 broke(){this.ch=null;this.flashT('Quebrado!')}
 frame(V,dt){const cam=V.camera,W=E.w,H=E.h;for(const o of this.b){const u=o.u;if(u.dead)continue;const r=o.c.root.position;v.set(r.x,o.c.height+.22,r.z).project(cam);o.el.style.transform=`translate(${(v.x*.5+.5)*W}px,${(-v.y*.5+.5)*H}px)`;const k=u.hp/u.max;if(k!=o._h){o._h=k;o.hb.style.transform=`scaleX(${k})`;o.el.classList.toggle('cheia',k>.995)}const s=Math.min(1,u.sh/u.max);if(s!=o._s){o._s=s;o.sb.style.transform=`scaleX(${s})`}if(o.eb&&u.en!=o._e){o._e=u.en;o.eb.style.transform=`scaleX(${u.en/100})`}}
  for(let i=0;i<this.n.length;i++){const n=this.n[i];n.t-=dt;if(n.t<=0){n.e.remove();this.n.splice(i--,1);continue}v.copy(n.p).project(cam);n.e.style.transform=`translate(${(v.x*.5+.5)*W}px,${(-v.y*.5+.5)*H}px)`}
  for(const p of this.pc.values()){const u=p.u,k=u.hp/u.max;if(k!=p.k){p.k=k;p.h.style.transform=`scaleX(${k})`}if(u.en!=p.e){p.e=u.en;p.m.style.transform=`scaleX(${u.en/100})`}const rd=this.sim.ready(u)&&this.sim.state=='fight';if(rd!=p.rd){p.rd=rd;p.c.classList.toggle('rd',rd);if(rd)V.onReady?.()}if(u.dead!=p.d){p.d=u.dead;p.c.classList.toggle('dd',u.dead)}}
  const B=this.boss;if(B){const u=B.o.u;B.h.style.transform=`scaleX(${Math.max(0,u.hp/u.max)})`;const c=u.ch;if(!!c!=B.on){B.on=!!c;B.k.hidden=!c;if(c)B.kt.textContent={summon:'Vai invocar reforços. Quebre!',shell:'Vai endurecer a carapaça. Quebre!',freeze:'Vai congelar a equipe. Quebre!',meteor:'Vai lançar meteoros. Quebre!',void:'Vai roubar sua energia. Quebre!'}[u.mech]||'Ataque carregado. Quebre!'}if(c)B.kb.style.transform=`scaleX(${Math.max(0,c.brk/c.max)})`}
  const t=Math.max(0,Math.ceil(this.sim.limit-this.sim.t)),q=`${t/60|0}:${String(t%60).padStart(2,'0')}`,w=`${this.w[0]+1}/${this.w[1]}`;if(q!=this._t)this.ti.textContent=this._t=q;if(w!=this._w)this.on.textContent=this._w=w}
}
