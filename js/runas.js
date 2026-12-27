// RUNAS: dados puros (tipos, cores, avanços e em que fase cada uma cai). Id da runa = cor*10 + tipo.
export const TIPOS=[{k:'garra',n:'Garra',d:'Marca de quem ataca primeiro.',a:{atk:.028,crit:.004}},{k:'broto',n:'Broto',d:'Cresce até em pedra seca.',a:{hp:.03}},{k:'casco',n:'Casco',d:'Nada passa por ele sem pedir licença.',a:{def:.034,hp:.008}},{k:'olho',n:'Olho',d:'Enxerga a falha antes do golpe.',a:{crit:.008,atk:.01}},{k:'brasa',n:'Brasa',d:'Pequena, quente e teimosa.',a:{atk:.016,hp:.014}},{k:'raiz',n:'Raiz',d:'Segura o chão quando tudo treme.',a:{hp:.016,def:.018}}];
export const CORES=['',{n:'Bruta',nm:'Bruto',c:'#9aa8b5',lv:1},{n:'Viva',nm:'Vivo',c:'#5fc870',lv:8},{n:'Clara',nm:'Claro',c:'#4f9fe8',lv:18},{n:'Astral',nm:'Astral',c:'#b070e8',lv:30},{n:'Solar',nm:'Solar',c:'#f0a030',lv:44},{n:'Eterna',nm:'Eterno',c:'#ec5a4a',lv:60}];
const G=l=>1+.09*(l-1),BASE={atk:115,hp:1050,def:45};
export const cor=r=>r/10|0,tipo=r=>TIPOS[r%10];
export const nome=r=>`${tipo(r).n} ${CORES[cor(r)][[1,2,3].includes(r%10)?'nm':'n']}`;
export const attrs=r=>{const c=cor(r),o={};for(const[k,v]of Object.entries(tipo(r).a))o[k]=k=='crit'?v:Math.max(1,Math.round(BASE[k]*v*G(CORES[c].lv+4)));return o};
// ordem das runas por classe: o que a classe mais usa aparece mais vezes
const ORD={guerreiro:[0,1,4,2,3,5],tanque:[2,1,5,1,2,5],mago:[4,0,1,3,0,4],arqueiro:[0,3,1,0,4,3],assassino:[3,0,4,0,3,1],suporte:[4,1,5,0,1,2],curandeiro:[1,4,5,1,0,2]};
// avanços: cada um deixa uma marca permanente, com efeito em batalha
export const AVANCOS=[{n:'Faixa de Punho',g:'golpe',d:'O herói bate mais forte.',b:{atk:.04}},{n:'Eco do Especial',g:'area',d:'O golpe especial ganha potência.',b:{ult:.06}},{n:'Couro Batido',g:'escudo',d:'A defesa aguenta mais.',b:{def:.06}},{n:'Fôlego Longo',g:'coracao',d:'Mais vida para ficar de pé.',b:{hp:.05}},{n:'Técnica Afiada',g:'linha',d:'A técnica causa e cura mais.',b:{tec:.08}},{n:'Mira Calma',g:'olho',d:'Mais chance de acerto crítico.',b:{crit:.03}},{n:'Punho de Brasa',g:'chama',d:'O herói bate mais forte.',b:{atk:.05}},{n:'Voz do Farol',g:'raio',d:'O golpe especial ganha potência.',b:{ult:.08}},{n:'Placa Dupla',g:'escudo',d:'A defesa aguenta mais.',b:{def:.08}},{n:'Coração Firme',g:'coracao',d:'Mais vida para ficar de pé.',b:{hp:.07}},{n:'Técnica Mestra',g:'linha',d:'A técnica causa e cura mais.',b:{tec:.12}},{n:'Lenda Viva',g:'subir',d:'Ataque e vida no auge.',b:{atk:.06,hp:.06}}];
export const MAXAV=AVANCOS.length;
const BN={atk:'Ataque',hp:'Vida',def:'Defesa',crit:'Crítico',ult:'Especial',tec:'Técnica'};
export const NA=BN,bonusTxt=b=>Object.entries(b).map(([k,v])=>`${BN[k]} +${Math.round(v*100)}%`).join(' · ');
// runas pedidas por um avanço
export function pede(cl,k){if(k>=MAXAV)return[];const n=k<4?5:6,b=1+(k>>1),o=ORD[cl]||ORD.guerreiro;return Array.from({length:n},(_,i)=>{const c=Math.min(6,k%2&&i>=3?b+1:b);return c*10+o[(i+k)%6]})}
// origem: faixa de fases de cada cor
const FAIXA=[0,[0,30],[15,68],[55,118],[105,168],[155,218],[205,250]];
export function daFase(g){const cs=[1,2,3,4,5,6].filter(c=>g>=FAIXA[c][0]&&g<FAIXA[c][1]);const a=cs[0]*10+g%6;let b=cs.at(-1)*10+(g+3)%6;return a==b?[a]:[a,b]}
const ORI={};for(let g=0;g<250;g++)for(const r of daFase(g))(ORI[r]||=[]).push(g);
export const origem=r=>ORI[r]||[];
