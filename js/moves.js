// GOLPES: cada movimento define preparo -> impacto por osso. Cada herói usa uma sequência própria (HM).
// S(osso, preparo, impacto) mistura com a pose de repouso; c = personagem; q = {p,w,h,e,k}; st(n) = passada
const sin=Math.sin,PI=Math.PI,mx=(a,b,t)=>a+(b-a)*t;
export const MOVES={
 corteD(S,c,q,st){S('armR',[-2.7,-.3,-.6],[-.35,.5,.35]);S('foreR',[-.8,0,0],[-.1,0,0]);S('wR',[.6,0,0],[1.6,0,0]);S('spine',[-.12,-.55,0],[.35,.6,0]);st(.24)},
 corteE(S,c,q,st){S('armR',[-1.5,1.3,.5],[-1.3,-.6,-1.1]);S('foreR',[-1.2,0,0],[-.1,0,0]);S('wR',[1.5,0,.8],[1.7,0,-.6]);S('spine',[.1,.75,0],[.15,-.7,0]);st(.2)},
 cutelo(S,c,q,st){S('armR',[-3.0,0,.1],[-.6,0,.25]);S('armL',[-2.9,0,-.1],[-.7,0,-.25]);S('foreR',[-.7,0,0],[-.05,0,0]);S('foreL',[-.7,0,0],[-.1,0,0]);S('wR',[.3,0,0],[1.9,0,0]);S('spine',[-.4,0,0],[.7,0,0]);c.y+=.28*sin(Math.min(1,q.p/.45)*PI);st(.2)},
 ascendente(S,c,q,st){S('armR',[.7,0,-.3],[-2.8,.2,.1]);S('foreR',[-.2,0,0],[-.25,0,0]);S('wR',[1.9,0,0],[1.1,0,0]);S('spine',[.55,-.3,0],[-.35,.4,0]);S('legL',[-.7,0,0],[-.2,0,0]);S('shinL',[1.1,0,0],[.1,0,0]);c.y+=-.12*q.w*(1-q.h)*q.e+.35*q.h*q.e;c.pz=.25*q.h*q.e},
 giro(S,c,q,st){c.rY=PI*2*Math.min(1,Math.max(0,(q.p-.18)/.55));S('armR',[-1.4,0,-1.3],[-1.4,0,-1.35]);S('armL',[-1.2,0,1.1],[-1.2,0,1.1]);S('foreR',[-.1,0,0],[-.1,0,0]);S('wR',[1.3,0,-.3],[1.5,0,-.3]);S('spine',[.18,0,0],[.18,0,0]);c.pz=.2*sin(q.p*PI)},
 estoque(S,c,q,st){S('armR',[.6,0,-.15],[-1.5,.1,.05]);S('foreR',[-1.8,0,0],[-.05,0,0]);S('wR',[2.8,0,0],[3.05,0,0]);S('spine',[.05,-.7,0],[.28,.5,0]);st(.42)},
 estoqueDuplo(S,c,q,st){const z=q.p<.5?1:-1,h=Math.sin(Math.min(1,(q.p%.5)/.32)*PI);S('armR',[-.5-h*1.0,0,-.1],[-.5-h*1.05,0,-.1]);S('foreR',[-1.7+h*1.6,0,0],[-1.7+h*1.6,0,0]);S('wR',[2.7,0,z*.15],[2.9,0,z*.15]);S('spine',[.2,h*.4*z,0],[.2,h*.4*z,0]);st(.3)},
 rasteira(S,c,q,st){c.rY=-PI*2*Math.min(1,Math.max(0,(q.p-.2)/.5));c.y-=.24*q.w*q.e;S('legR',[-1.3,0,-.5],[-1.35,0,-.7]);S('shinR',[.2,0,0],[0,0,0]);S('legL',[-1.0,0,.3],[-1.0,0,.3]);S('shinL',[1.8,0,0],[1.8,0,0]);S('spine',[.5,0,0],[.4,0,0]);S('armL',[.3,0,1],[.3,0,1.1]);S('armR',[.3,0,-1],[-.6,0,-1.2])},
 saltoEsmaga(S,c,q,st){c.y+=1.0*sin(Math.min(1,q.p/.48)*PI);S('armR',[-3,0,0],[-.45,0,.1]);S('armL',[-3,0,0],[-.45,0,-.1]);S('foreR',[-.3,0,0],[-.1,0,0]);S('foreL',[-.3,0,0],[-.1,0,0]);S('wR',[.4,0,0],[1.8,0,0]);S('spine',[-.35,0,0],[.75,0,0]);S('legR',[-.9,0,0],[-.6,0,-.2]);S('legL',[-.4,0,0],[-.6,0,.2]);S('shinR',[1.4,0,0],[1,0,0]);S('shinL',[1.2,0,0],[1,0,0])},
 escudada(S,c,q,st){S('armL',[.2,.5,.4],[-1.5,-.3,.0]);S('foreL',[-1.6,0,0],[-.6,0,0]);S('wL',[1.5,0,0],[1.55,0,0]);S('armR',[.4,0,-.5],[.5,0,-.6]);S('spine',[0,.7,0],[.25,-.6,0]);st(.5)},
 chute(S,c,q,st){S('legR',[.6,0,0],[-1.7,0,.1]);S('shinR',[1.4,0,0],[.05,0,0]);S('spine',[.2,.3,0],[-.35,-.2,0]);S('armR',[-.6,0,-.6],[.5,0,-.9]);S('armL',[.3,0,.7],[-.8,0,.8]);c.pz=.3*q.h*q.e},
 cabecada(S,c,q,st){S('spine',[-.55,0,0],[.95,0,0]);S('head',[-.5,0,0],[.35,0,0]);S('armR',[.6,0,-.5],[.9,0,-.4]);S('armL',[.6,0,.5],[.9,0,.4]);c.y+=.18*sin(q.p*PI);st(.55)},
 socoD(S,c,q,st){S('armR',[.6,0,-.2],[-1.6,.1,.05]);S('foreR',[-2,0,0],[-.05,0,0]);S('armL',[-.8,0,.35],[-.3,0,.4]);S('foreL',[-1.7,0,0],[-1.6,0,0]);S('spine',[.1,-.75,0],[.3,.65,0]);st(.35)},
 socoE(S,c,q,st){S('armL',[.6,0,.2],[-1.6,-.1,-.05]);S('foreL',[-2,0,0],[-.05,0,0]);S('armR',[-.8,0,-.35],[-.3,0,-.4]);S('foreR',[-1.7,0,0],[-1.6,0,0]);S('spine',[.1,.75,0],[.3,-.65,0]);st(.35)},
 martelada(S,c,q,st){S('armR',[-2.8,0,-.5],[-.9,0,.1]);S('armL',[-2.8,0,.5],[-.9,0,-.1]);S('foreR',[-.4,0,0],[-.1,0,0]);S('foreL',[-.4,0,0],[-.1,0,0]);S('spine',[-.35,0,0],[.9,0,0]);S('legR',[0,0,-.15],[-.5,0,-.2]);S('legL',[0,0,.15],[-.5,0,.2]);S('shinR',[0,0,0],[.9,0,0]);S('shinL',[0,0,0],[.9,0,0]);c.y-=.1*q.h*q.e},
 cruzado(S,c,q,st){S('armR',[-1.9,-.9,-.9],[-1.0,.9,.7]);S('armL',[-1.9,.9,.9],[-1.0,-.9,-.7]);S('foreR',[-.7,0,0],[-.4,0,0]);S('foreL',[-.7,0,0],[-.4,0,0]);S('spine',[-.2,0,0],[.45,0,0]);st(.3)},
 garra(S,c,q,st){const z=q.p<.5?1:-1,h=Math.min(1,(q.p%.5)/.28);S('armR',[z>0?mx(-2.5,-.3,h):-1,0,z>0?.2:-.5],[z>0?mx(-2.5,-.3,h):-1,0,z>0?.2:-.5]);S('armL',[z<0?mx(-2.5,-.3,h):-1,0,z<0?-.2:.5],[z<0?mx(-2.5,-.3,h):-1,0,z<0?-.2:.5]);S('spine',[.35,z*mx(-.5,.5,h),0],[.35,z*mx(-.5,.5,h),0]);st(.3)},
 mortal(S,c,q,st){c.rX=-PI*2*Math.min(1,Math.max(0,(q.p-.1)/.4));if(q.p>.5)c.rX=0;c.y+=.95*sin(Math.min(1,q.p/.5)*PI);S('legR',[-1.6,0,0],[-.4,0,0]);S('legL',[-1.6,0,0],[.2,0,0]);S('shinR',[1.9,0,0],[.5,0,0]);S('shinL',[1.9,0,0],[.3,0,0]);S('armR',[-2.6,0,0],[-.4,0,.2]);S('armL',[-2.6,0,0],[-.4,0,-.2]);S('spine',[.5,0,0],[.4,0,0])},
 // tiro
 tiro(S,c,q,st){S('armL',[-1.5,0,.1],[-1.5,0,.1]);S('foreL',[-.05,0,0],[-.05,0,0]);S('wL',[1.55,0,0],[1.55,0,0]);S('armR',[-1.45,-.8,-.25],[-1.2,0,-.5]);S('foreR',[-2.1,0,0],[-.3,0,0]);S('spine',[-.06,-.35,0],[-.1,-.3,0]);S('head',[0,.3,0],[0,.3,0])},
 tiroSalto(S,c,q,st){MOVES.tiro(S,c,q,st);c.y+=.8*sin(q.p*PI);S('legR',[-1,0,0],[-.8,0,0]);S('legL',[.3,0,0],[.4,0,0]);S('shinR',[1.6,0,0],[1.3,0,0]);S('shinL',[1,0,0],[.9,0,0]);S('spine',[.15,-.35,0],[.1,-.3,0])},
 tiroJoelho(S,c,q,st){MOVES.tiro(S,c,q,st);c.y-=.24*q.w*q.e;S('legR',[.1,0,0],[.1,0,0]);S('shinR',[1.7,0,0],[1.7,0,0]);S('legL',[-1.4,0,0],[-1.4,0,0]);S('shinL',[1.4,0,0],[1.4,0,0])},
 tiroAlto(S,c,q,st){MOVES.tiro(S,c,q,st);S('armL',[-2.3,0,.1],[-2.3,0,.1]);S('spine',[-.4,-.3,0],[-.45,-.25,0]);S('head',[-.3,.3,0],[-.3,.3,0]);S('armR',[-2.2,-.7,-.2],[-1.8,0,-.4])},
 tiroGiro(S,c,q,st){MOVES.tiro(S,c,q,st);c.rY=PI*2*Math.min(1,q.p/.36)},
 // magia
 empurra(S,c,q,st){S('armR',[-.5,0,-.3],[-1.55,0,.05]);S('armL',[-.5,0,.3],[-1.55,0,-.05]);S('foreR',[-2.1,0,0],[-.1,0,0]);S('foreL',[-2.1,0,0],[-.1,0,0]);S('wR',[2.2,0,0],[1.4,0,0]);S('spine',[-.25,0,0],[.4,0,0]);st(.25)},
 aponta(S,c,q,st){S('armR',[-2.9,0,-.2],[-1.5,.1,0]);S('foreR',[-.5,0,0],[-.05,0,0]);S('wR',[2.6,0,0],[1.6,0,0]);S('armL',[-.2,0,.9],[.3,0,1.1]);S('spine',[-.25,-.3,0],[.15,.35,0]);c.y+=.05*q.k},
 rodopio(S,c,q,st){c.rY=PI*2*Math.min(1,Math.max(0,(q.p-.05)/.4));S('armR',[-1.5,0,-.8],[-1.5,0,-.1]);S('armL',[-1,0,1],[-.6,0,.9]);S('wR',[1.5,0,0],[1.5,0,0]);S('spine',[0,0,.15],[.2,0,0]);c.y+=.22*sin(q.p*PI)},
 arremesso(S,c,q,st){S('armR',[-3.1,0,-.4],[-.7,.3,.3]);S('foreR',[-1.6,0,0],[-.1,0,0]);S('wR',[.8,0,0],[1.8,0,0]);S('armL',[-1.4,0,.3],[.4,0,.5]);S('spine',[-.4,-.5,0],[.5,.5,0]);S('legL',[-.6,0,0],[-.5,0,0]);st(.25)},
 erguer(S,c,q,st){S('armR',[-1,0,-.4],[-2.9,0,-.15]);S('foreR',[-1.2,0,0],[-.05,0,0]);S('wR',[1.8,0,0],[2.9,0,0]);S('armL',[-.8,0,.5],[-1.5,0,.9]);S('spine',[.25,0,0],[-.25,0,0]);S('head',[.1,0,0],[-.25,0,0]);c.y+=.16*q.h*q.e},
 cajado(S,c,q,st){S('armR',[-1.9,0,-.3],[-.75,0,-.1]);S('foreR',[-.6,0,0],[-.7,0,0]);S('wR',[2.3,0,0],[1.4,0,0]);S('spine',[-.15,0,0],[.35,0,0]);S('armL',[-.4,0,.6],[-1.4,0,.5]);S('legR',[0,0,-.1],[-.25,0,-.1]);S('shinR',[0,0,0],[.4,0,0])},
 acorde(S,c,q,st){const v=sin(q.p*26)*.3*q.k;S('armR',[-.5,0,.1+v],[-.5,0,.1+v]);S('foreR',[-1.1,0,.5+v],[-1.1,0,.5+v]);S('spine',[-.2,.25,sin(q.p*9)*.15],[.15,-.2,0]);S('head',[-.25,0,.15],[.2,0,-.15]);c.y+=Math.abs(sin(q.p*PI*2))*.12},
 solo(S,c,q,st){c.rY=PI*2*Math.min(1,q.p/.45);S('spine',[-.4,0,0],[-.45,0,0]);S('head',[-.4,0,0],[-.5,0,0]);S('legR',[-1.1,0,0],[-.9,0,0]);S('shinR',[1.2,0,0],[1,0,0]);c.y+=.25*sin(q.p*PI)},
 leitura(S,c,q,st){S('armR',[-1.1,0,.1],[-1.0,0,0]);S('foreR',[-1.2,0,.3],[-1.0,0,.1]);S('armL',[-1.4,-.5,-.1],[-1.6,.2,.2]);S('foreL',[-1.5,0,0],[-.1,0,0]);S('head',[.35,-.2,0],[-.1,.1,0]);S('spine',[.1,-.2,0],[.1,.25,0])},
 sopro(S,c,q,st){S('spine',[-.5,0,0],[.6,0,0]);S('head',[-.45,0,0],[-.35,0,0]);S('armR',[.4,0,-.9],[.7,0,-1.1]);S('armL',[.4,0,.9],[.7,0,1.1]);st(.2)},
 prece(S,c,q,st){S('armR',[-1.4,-.5,.2],[-2.2,0,-.8]);S('armL',[-1.4,.5,-.2],[-2.2,0,.8]);S('foreR',[-1.5,0,0],[-.2,0,0]);S('foreL',[-1.5,0,0],[-.2,0,0]);S('head',[.4,0,0],[-.35,0,0]);S('spine',[.25,0,0],[-.2,0,0])},
 // grandes (especiais)
 grito(S,c,q,st){S('armR',[-1,0,.3],[-.7,0,-1.6]);S('armL',[-1,0,-.3],[-.7,0,1.6]);S('foreR',[-1.9,0,0],[-1.1,0,0]);S('foreL',[-1.9,0,0],[-1.1,0,0]);S('spine',[.7,0,0],[-.45,0,0]);S('head',[.5,0,0],[-.5,0,0]);S('legR',[-.6,0,-.2],[-.15,0,-.35]);S('legL',[-.6,0,.2],[-.15,0,.35]);S('shinR',[1.1,0,0],[.2,0,0]);S('shinL',[1.1,0,0],[.2,0,0]);c.y-=.16*q.w*(1-q.h)*q.e},
 investida(S,c,q,st){S('spine',[-.2,-.4,0],[.7,.4,0]);S('armR',[.8,0,-.5],[-1.4,0,.1]);S('foreR',[-1.5,0,0],[-.1,0,0]);S('wR',[2.4,0,0],[2.8,0,0]);S('legL',[.2,0,0],[-1.2,0,0]);S('legR',[.3,0,0],[.9,0,0]);S('shinR',[.5,0,0],[.5,0,0]);c.pz=(-.35*q.w*(1-q.h)+1.3*q.h)*q.e},
 cravar(S,c,q,st){S('armR',[-3,0,0],[-1.1,0,.1]);S('armL',[-3,0,0],[-1.1,0,-.1]);S('foreR',[-.3,0,0],[-.5,0,0]);S('foreL',[-.3,0,0],[-.5,0,0]);S('wR',[3,0,0],[-1.4+PI*1.45,0,0]);S('spine',[-.3,0,0],[.35,0,0]);S('legR',[0,0,0],[.2,0,0]);S('shinR',[0,0,0],[1.7,0,0]);S('legL',[0,0,0],[-1.4,0,0]);S('shinL',[0,0,0],[1.4,0,0]);c.y-=.24*q.h*q.e},
 levitar(S,c,q,st){c.y+=1.0*q.k;S('armR',[-.6,0,-1.3],[-1.8,0,-1.2]);S('armL',[-.6,0,1.3],[-1.8,0,1.2]);S('head',[-.4,0,0],[.1,0,0]);S('spine',[-.35,0,0],[.15,0,0]);S('legR',[.3,0,0],[.2,0,0]);S('shinR',[.7,0,0],[.5,0,0]);S('legL',[.1,0,0],[0,0,0]);S('shinL',[.4,0,0],[.3,0,0])},
 mergulho(S,c,q,st){c.y+=2.0*sin(Math.min(1,q.p/.5)*PI);c.rX=q.p<.5?.9*sin(q.p/.5*PI):0;S('armR',[-2.9,0,.1],[-.5,0,.1]);S('armL',[-2.9,0,-.1],[-.5,0,-.1]);S('wR',[.6,0,0],[1.7,0,0]);S('legR',[.5,0,0],[-.8,0,0]);S('legL',[.6,0,0],[.4,0,0]);S('shinL',[.6,0,0],[.9,0,0]);S('spine',[.3,0,0],[.6,0,0])}
};
const POR={slash:['corteD','corteE','cutelo'],dual:['garra','cruzado','giro'],stab:['estoque','corteE','estoqueDuplo'],punch:['socoD','socoE','martelada'],shoot:['tiro','tiroJoelho','tiroSalto'],cast:['aponta','empurra','cajado']};
/* Sequência de cada herói. a: 3 golpes · t: técnica · u: especial · c: cor do efeito · pj: projétil {s:forma,z:tamanho,h:arco,g:giro,c2:rastro} · run: corrida */
export const HM={
 bento:{a:['estoque','rasteira','cutelo'],t:'giro',t2:'cutelo',u:'cravar',c:'#ffd76a',run:'pula'},
 pipa:{a:['tiro','tiroGiro','tiroSalto'],t:'tiroJoelho',t2:'tiroAlto',u:'tiroAlto',c:'#7fffe0',pj:{s:'arrow',z:.9,h:.15,c2:'#ffb08a'},run:'braços'},
 grumo:{a:['cutelo','escudada','cabecada'],t:'cabecada',t2:'martelada',u:'grito',c:'#ffcf9a',run:'pesado'},
 faisca:{a:['arremesso','rodopio','empurra'],t:'sopro',t2:'erguer',u:'mergulho',c:'#ff8a2a',pj:{s:'orb',z:.24,h:1.5,c2:'#ffe27a'},run:'pula'},
 lia:{a:['aponta','erguer','rodopio'],t:'prece',t2:'erguer',u:'levitar',c:'#7fe0ff',pj:{s:'drop',z:.2,h:1.0,c2:'#ffffff'},run:'leve'},
 cacareco:{a:['socoD','socoE','martelada'],t:'investida',t2:'martelada',u:'grito',c:'#ffb04a',run:'pesado'},
 nix:{a:['garra','mortal','rasteira'],t:'investida',t2:'rasteira',u:'giro',c:'#c79aff',run:'ninja'},
 brejo:{a:['acorde','solo','chute'],t:'acorde',t2:'solo',u:'solo',c:'#ff9ad0',pj:{s:'note',z:.3,h:.5,g:1,c2:'#8affb0'},run:'pula'},
 dalia:{a:['tiro','tiroJoelho','chute'],t:'empurra',t2:'tiroAlto',u:'tiroGiro',c:'#ff5a86',pj:{s:'leaf',z:.26,h:.2,g:1,c2:'#8fe07a'},run:'leve'},
 otto:{a:['estoque','ascendente','giro'],t:'investida',t2:'giro',u:'mergulho',c:'#8affea',run:'braços'},
 kaena:{a:['cruzado','garra','giro'],t:'giro',t2:'investida',u:'saltoEsmaga',c:'#ff9a3a',run:'braços'},
 mirela:{a:['rodopio','empurra','aponta'],t:'erguer',t2:'empurra',u:'levitar',c:'#4ac8ff',pj:{s:'orb',z:.26,h:.9,c2:'#dffaff'},run:'leve'},
 corvin:{a:['estoqueDuplo','corteE','mortal'],t:'aponta',t2:'arremesso',u:'investida',c:'#b7f07a',run:'ninja'},
 bruna:{a:['martelada','escudada','corteD'],t:'saltoEsmaga',t2:'cravar',u:'cravar',c:'#e8c070',run:'pesado'},
 lume:{a:['cajado','erguer','aponta'],t:'prece',t2:'cajado',u:'erguer',c:'#ffe08a',pj:{s:'star',z:.24,h:1.2,g:1,c2:'#fff6d8'},run:'leve'},
 zefiro:{a:['leitura','aponta','rodopio'],t:'leitura',t2:'levitar',u:'levitar',c:'#9ff5df',pj:{s:'page',z:.32,h:.4,g:1,c2:'#fff6de'},run:'pula'},
 vulkar:{a:['corteD','ascendente','cutelo'],t:'martelada',t2:'cravar',u:'saltoEsmaga',c:'#ff6a1a',run:'pesado'},
 selka:{a:['tiroJoelho','tiro','tiroAlto'],t:'tiroSalto',t2:'tiroAlto',u:'tiroJoelho',c:'#a8ecff',pj:{s:'ice',z:1.1,h:.05,c2:'#ffffff'},run:'leve'},
 hecate:{a:['aponta','rodopio','cajado'],t:'empurra',t2:'erguer',u:'levitar',c:'#c58aff',pj:{s:'cres',z:.5,h:.6,c2:'#6a34b8'},run:'leve'},
 aureo:{a:['corteD','escudada','estoque'],t:'erguer',t2:'investida',u:'cravar',c:'#ffe48a',run:'pesado'},
 silvara:{a:['erguer','cajado','empurra'],t:'cajado',t2:'erguer',u:'prece',c:'#b6ff7a',pj:{s:'leaf',z:.3,h:1.1,g:1,c2:'#ffe07a'},run:'leve'},
 solenne:{a:['corteE','ascendente','cutelo'],t:'investida',t2:'levitar',u:'mergulho',c:'#fff0a8',run:'leve'},
 drakar:{a:['sopro','arremesso','aponta'],t:'sopro',t2:'garra',u:'grito',c:'#ff7a2a',pj:{s:'fire',z:.34,h:.3,c2:'#ffd35a'},run:'braços'},
 vesper:{a:['giro','corteE','ascendente'],t:'mortal',t2:'giro',u:'mergulho',c:'#ff4a6a',run:'ninja'},
 thalassor:{a:['estoque','corteE','martelada'],t:'giro',t2:'cravar',u:'cravar',c:'#6ff0e6',run:'pesado'},
 iris:{a:['tiroSalto','tiroGiro','tiro'],t:'tiroAlto',t2:'tiroGiro',u:'tiroSalto',c:'#ffe27a',pj:{s:'bolt',z:1,h:0,c2:'#ff9ad0'},run:'braços'}
};
export const seqOf=(id,L)=>HM[id]||{a:POR[L.atk||'slash']||POR.slash};
