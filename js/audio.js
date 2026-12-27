// ÁUDIO: efeitos e trilha sintetizados (sem arquivos externos).
import {FALAS,SONS} from './vozes.js?v=20261227zi';
let ctx=null,out,mus,cfg={snd:1,mus:1},nx=0,step=0,mode='hub',tm=0;
export function setAudio(o){cfg=o;if(mus)mus.gain.setTargetAtTime(cfg.mus?.16:0,ctx.currentTime,.2)}
export function unlock(){if(ctx){if(ctx.state!='running')ctx.resume().catch(()=>{});return}try{ctx=new(window.AudioContext||window.webkitAudioContext)();out=ctx.createDynamicsCompressor();out.connect(ctx.destination);mus=ctx.createGain();mus.gain.value=cfg.mus?.16:0;mus.connect(out);nx=ctx.currentTime+.1;tm=setInterval(seq,90);carregaBatalha()}catch{}}
function tone(f,d,ty='sine',v=.2,o={}){const t=(o.at||ctx.currentTime)+(o.dl||0),q=ctx.createOscillator(),g=ctx.createGain();q.type=ty;q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(o.a||.008));g.gain.exponentialRampToValueAtTime(.0001,t+d);q.connect(g).connect(o.bus||out);q.start(t);q.stop(t+d+.02)}
let nb;function noise(d,v,f,o={}){const t=ctx.currentTime+(o.dl||0);if(!nb){nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=nb;b.type=o.ty||'bandpass';b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.4);s.stop(t+d)}
let lh=0;const SF={tap(){tone(620,.07,'triangle',.12,{to:880})},no(){tone(220,.16,'square',.05,{to:150})},hit(){noise(.09,.16,900,{to:300});tone(150,.08,'triangle',.12,{to:70})},crit(){noise(.14,.24,1500,{to:300});tone(210,.14,'sawtooth',.08,{to:60})},shot(){noise(.08,.07,2600,{to:900})},heal(){[660,880,1100].forEach((f,i)=>tone(f,.25,'sine',.07,{dl:i*.05}))},ult(){tone(180,.5,'sawtooth',.09,{to:760});noise(.5,.12,500,{to:4000})},boom(){noise(.5,.4,400,{to:60,ty:'lowpass'});tone(90,.5,'sine',.3,{to:32})},brk(){noise(.35,.3,3000,{to:400});[880,1320,1760].forEach((f,i)=>tone(f,.3,'square',.05,{dl:i*.04}))},charge(){tone(110,.8,'sawtooth',.08,{to:240});tone(165,.8,'sawtooth',.06,{to:330})},coin(){tone(988,.08,'square',.05);tone(1318,.2,'square',.05,{dl:.07})},up(){[523,659,784,1046].forEach((f,i)=>tone(f,.22,'triangle',.12,{dl:i*.06}))},win(){[523,659,784,1046,1318].forEach((f,i)=>tone(f,.5,'triangle',.13,{dl:i*.12}))},lose(){[392,349,311,233].forEach((f,i)=>tone(f,.5,'triangle',.12,{dl:i*.18}))},fall(){tone(1400,1.1,'sine',.1,{to:180});noise(1.1,.08,3000,{to:300})},reveal(){[440,554,659,880].forEach((f,i)=>tone(f,.6,'triangle',.1,{dl:i*.07}))},legend(){[392,494,587,784,988,1175].forEach((f,i)=>{tone(f,1.4,'triangle',.11,{dl:i*.1});tone(f/2,1.4,'sine',.09,{dl:i*.1})});noise(1.2,.12,600,{to:6000})}};
const TROCA={hit:'la1',crit:'cri',shot:'fl1',heal:'cura',boom:'explode',brk:'quebra',win:'vitoria',lose:'derrota',ult:'forte'};
export function sfx(n){if(globalThis.__som&&TROCA[n])return toca(TROCA[n]);if(!ctx||!cfg.snd)return;if(BT&&TROCA[n])return toca(TROCA[n]);if(n=='hit'||n=='shot'){if(ctx.currentTime-lh<.05)return;lh=ctx.currentTime}try{SF[n]?.()}catch{}}
 // SONS DA INVOCAÇÃO: gravados em som/*.mp3 (feitos para o jogo). Sem o arquivo, usa o sintetizador.
const AM={},RES={carga:'charge',surge3:'reveal',surge4:'reveal',surge5:'legend',pouso:'boom',proximo:'reveal',bau1:'charge',bau2:'brk'};let toc=[];
export function carregarSons(){if(!ctx||AM.ok)return;AM.ok=1;for(const n in RES)fetch(new URL(`../som/${n}.mp3?v=20261227zi`,import.meta.url)).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((o,e)=>ctx.decodeAudioData(b,o,e))).then(b=>AM[n]=b).catch(e=>console.warn('som',n,e.message))}
export function pararCena(){if(!ctx)return;const t=ctx.currentTime;for(const q of toc){try{q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,.06);q.s.stop(t+.4)}catch{}}toc=[];mus?.gain.setTargetAtTime(cfg.mus?.16:0,t,.6)}
export function somCena(L,junto=0){if(!ctx||!cfg.snd)return;const t=ctx.currentTime;if(!junto)for(const q of toc){try{q.g.gain.setTargetAtTime(0,t,.12);q.s.stop(t+.7)}catch{}}for(const n of L){const b=AM[n];if(!b){sfx(RES[n]);continue}const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;g.gain.value=.95;s.connect(g).connect(out);s.start();const q={s,g};toc.push(q);s.onended=()=>toc=toc.filter(z=>z!=q)}if(mus&&cfg.mus){mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(.025,t,.12);mus.gain.setTargetAtTime(.16,t+3.4,1.2)}}
export const music=m=>{if(m!=mode){mode=m;step=0}};
// TRILHA DE SUSPENSE (pedido do dono: nada de melodia alegre maior).
// Harmonia: menor com frígio (bII, a 2ª menor sobre a tônica) e dominante da menor
// harmônica (sensível), trítono ocasional na melodia — tensão sem resolver "feliz".
// Hub lento com pedal grave (drone) e sinos esparsos; batalha com pulso de coração/
// tambor abafado e ostinato grave; invocação misteriosa subindo por semitons.
const M={
 hub:{b:.44,r:38,ch:[[0,3,7,14],[1,5,8,12],[5,8,12,15],[7,11,14,19]],l:[12,-1,-1,-1,13,-1,-1,12,-1,-1,10,-1,-1,-1,6,-1,7,-1,-1,-1,10,-1,12,-1,13,-1,-1,18,-1,-1,-1,-1]},
 battle:{b:.21,r:36,ch:[[0,3,7,10],[0,3,7,12],[1,5,8,13],[7,11,14,18]],dr:1,l:[12,-1,-1,13,-1,12,-1,-1,18,-1,-1,15,-1,-1,13,-1,12,-1,-1,6,-1,7,-1,-1,19,-1,18,-1,15,-1,13,-1]},
 summon:{b:.38,r:41,ch:[[0,3,7,14],[1,5,8,15],[3,7,10,17],[7,11,14,21]],l:[12,-1,-1,-1,-1,15,-1,-1,13,-1,-1,-1,-1,-1,18,-1,17,-1,-1,-1,-1,21,-1,-1,20,-1,-1,18,-1,-1,-1,-1]}};
const hz=n=>440*2**((n-69)/12);
function seq(){if(!ctx||ctx.state!='running'||document.hidden)return;if(nx<ctx.currentTime)nx=ctx.currentTime+.05;const m=M[mode];while(nx<ctx.currentTime+.25){if(cfg.mus){const c=m.ch[(step>>3)%4],o={at:nx,bus:mus},s8=step%8;
  if(s8==0){ // pedal grave: tônica + quinta, longo e baixo (drone)
   tone(hz(m.r-12+c[0]),m.b*8.4,'triangle',.34,{...o,a:.25});
   tone(hz(m.r-12+c[0])*1.003,m.b*8.4,'sine',.16,{...o,a:.3});
   tone(hz(m.r-5+c[0]),m.b*8.4,'sine',.1,{...o,a:.4});
   for(const x of c.slice(1))tone(hz(m.r+12+x),m.b*8,'sine',.055,{...o,a:.6}); // véu do acorde, bem ao fundo
  }
  if(s8==0||s8==3||s8==6)tone(hz(m.r+c[(s8/3|0)%c.length]),m.b*2.6,'triangle',.07,o); // arpejo esparso
  const l=m.l[step%32];
  if(l>=0&&(step>>5)%2==0){ // sino distante: fundamental + parcial inarmônico, só em metade dos ciclos
   tone(hz(m.r+24+l),m.b*5,'sine',.15,{...o,a:.01});
   tone(hz(m.r+24+l)*2.76,m.b*2.2,'sine',.035,{...o,a:.01});
  }
  if(m.dr){ // batalha: coração/tambor abafado + golpe grave ocasional, sem festa
   if(s8==0||s8==3)tone(68,.16,'sine',.55,{...o,to:40});
   if(step%16==14)tone(52,.3,'sine',.5,{...o,to:34});
   if(s8==4)for(const x of c.slice(0,3))tone(hz(m.r+12+x),m.b*1.6,'sawtooth',.028,o); // stab de cordas grave
  }
 }nx+=m.b;step++}}

// ---- efeitos gravados: um arquivo só, tocado por recortes, com leve variação para não soar repetido
let BT=null,pegando=0,vivos=0;const ult={};
const baixa=u=>fetch(new URL(u,import.meta.url)).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((o,e)=>ctx.decodeAudioData(b,o,e)));
function carregaBatalha(){if(BT||pegando)return;pegando=1;baixa('../som/batalha.mp3?v=20261227zi').then(b=>BT=b).catch(e=>{pegando=0;console.warn('sons',e.message)})}
// o = {v: volume, r: velocidade, dl: atraso, pan: -1..1, min: intervalo mínimo entre repetições}
let mudo=0;export const silencia=v=>{mudo=v};
export function toca(n,o={}){if(mudo)return;if(globalThis.__som)return __som('s',n,o);if(!ctx||!cfg.snd||!BT)return;const q=SONS[n];if(!q)return;const t=ctx.currentTime+(o.dl||0);if(t-(ult[n]??-9)<(o.min??.055)||vivos>22&&!o.f)return;ult[n]=t;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=BT;s.playbackRate.value=(o.r||1)*(.94+Math.random()*.12);g.gain.value=(o.v??1)*.62;s.connect(g);let u=g;if(o.pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-.7,Math.min(.7,o.pan));g.connect(p);u=p}u.connect(out);s.start(t,Math.max(0,q[0]-.004),q[1]+.03);vivos++;s.onended=()=>{vivos--;u.disconnect()}}
// ---- vozes: uma por vez; o especial tem prioridade e abaixa a trilha por um instante
const VZ={};let falando=null;const PRI=[3,5,4,1,1,2,3];
export function carregaVoz(ids){if(!ctx)return;for(const id of [].concat(ids))if(id&&FALAS[id]&&!VZ[id]){VZ[id]='indo';baixa(`../som/v/${id}.mp3?v=20261227zi`).then(b=>VZ[id]=b).catch(()=>{VZ[id]=null})}}
export function fala(id,i,o={}){if(mudo)return false;if(globalThis.__som)return __som('f',id,{i,d:FALAS[id]?.s[i][1]});if(!ctx||!cfg.snd||cfg.voz===0||!FALAS[id])return false;const b=VZ[id],p=PRI[i],t=ctx.currentTime;if(!b||b=='indo'){if(!b)carregaVoz(id);if(o.espera&&(o.n=(o.n||0)+1)<12)setTimeout(()=>fala(id,i,o),120);return false}
 if(falando&&t<falando.f){if(p<=falando.p)return false;try{falando.g.gain.setTargetAtTime(0,t,.03);falando.s.stop(t+.12)}catch{}}
 const [a,d]=FALAS[id].s[i],s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=i==3||i==4||i==5?.96+Math.random()*.08:1;g.gain.value=(o.v??1)*1.15;s.connect(g).connect(out);s.start(t+(o.dl||0),Math.max(0,a-.01),d+.06);falando={s,g,p,f:t+(o.dl||0)+d};if(d>.7&&mus&&cfg.mus){mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(.06,t,.08);mus.gain.setTargetAtTime(.16,t+d,.4)}return d}
