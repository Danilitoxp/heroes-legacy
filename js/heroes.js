// DADOS: classes, elementos e heróis. Para criar um herói novo, basta acrescentar um item em HEROES.
export const CLASSES={
 guerreiro:{n:'Guerreiro',hp:1150,atk:108,def:48,spd:1.0,rng:1.5,crit:.12},
 tanque:{n:'Tanque',hp:1750,atk:72,def:80,spd:.8,rng:1.5,crit:.05},
 mago:{n:'Mago',hp:760,atk:132,def:26,spd:.72,rng:6,crit:.1},
 arqueiro:{n:'Arqueiro',hp:790,atk:112,def:28,spd:1.1,rng:7,crit:.2},
 assassino:{n:'Assassino',hp:860,atk:126,def:32,spd:1.25,rng:1.4,crit:.28},
 suporte:{n:'Suporte',hp:950,atk:88,def:40,spd:.85,rng:5.5,crit:.08},
 curandeiro:{n:'Curandeiro',hp:900,atk:84,def:36,spd:.8,rng:5.5,crit:.05}
};
export const ELEMS={
 fogo:{n:'Fogo',c:'#ff6a2b',beats:'vento'},agua:{n:'Água',c:'#2fa8f5',beats:'fogo'},
 terra:{n:'Terra',c:'#7fb23a',beats:'agua'},vento:{n:'Vento',c:'#35d0ae',beats:'terra'},
 luz:{n:'Luz',c:'#ffd24a',beats:'trevas'},trevas:{n:'Trevas',c:'#a45cf0',beats:'luz'}
};
export const RAR=['','Comum','Incomum','Raro','Épico','Lendário'];
export const RARC=['','#8b9a9e','#46a866','#2f86dd','#a24fd8','#ef9417'];
/* Efeitos (fxs): a=alvo (one,aoe,around,all,low,back,rand | allies,ally,me)
   k=dano  heal=cura  sh=escudo (todos x ATQ)  n=golpes  st=[estado,duração,valor]  en=energia  r=raio */
export const HEROES=[
 // ---------------- 1 estrela
 {id:'bento',n:'Bento',t:'Enxada Valente',c:'guerreiro',e:'terra',r:1,
  story:'Lavrador de Lumária que saiu atrás de uma cabra fugida e topou com uma guerra. Ainda não achou a cabra.',pers:'Teimoso, generoso e incapaz de recusar um prato de sopa.',
  pro:'Barato de evoluir; fica mais forte ferido.',con:'Dano baixo contra grupos.',
  look:{skin:'#d79a6b',main:'#6f9436',sec:'#7a4f2c',trim:'#e6b84a',hair:'#5b3416',hs:'short',hat:'straw',top:'tunic',R:'fork',atk:'stab',ult:'slam',win:'cheer',idle:'bouncy'},
  basic:{n:'Garfada',k:1},ult:{n:'Colheita Pesada',fx:'quake',fxs:[{a:'aoe',r:2.2,k:2.3,kb:1,st:['stun',1.2]}]},
  pas:[{n:'Casca Grossa',p:'lowAtk',v:.35},{n:'Pão Dormido',p:'regen',v:.008}]},
 {id:'pipa',n:'Pipa',t:'Olho de Pardal',c:'arqueiro',e:'vento',r:1,
  story:'Mensageira que nunca perdeu uma carta. Quando as cartas começaram a chegar em branco, decidiu descobrir o porquê.',pers:'Tagarela, veloz e curiosa demais.',
  pro:'Ataca rápido e de longe.',con:'Muito frágil se alcançada.',
  look:{f:1,skin:'#8f5a3a',main:'#2f9c8c',sec:'#f0e2c0',trim:'#f06a4a',hair:'#2a1712',hs:'pony',hat:'band',top:'tunic',scarf:'#f06a4a',L:'bow',atk:'shoot',ult:'channel',win:'jump',idle:'bouncy'},
  basic:{n:'Flecha Ligeira',k:.95},ult:{n:'Revoada',fx:'rain',fxs:[{a:'rand',n:7,k:.62}]},
  pas:[{n:'Pés Leves',p:'stat',s:'spd',v:.12},{n:'Olho Vivo',p:'stat',s:'crit',v:.1}]},
 {id:'grumo',n:'Grumo',t:'Cogumelo de Guarda',c:'tanque',e:'terra',r:1,
  story:'Nasceu de um esporo na soleira de um quartel e acha, com toda a sinceridade, que é um soldado.',pers:'Solene, literal e leal até a raiz.',
  pro:'Atrai os inimigos e aguenta muito.',con:'Quase não causa dano.',
  look:{b:'small',head:'mush',skin:'#f3dfba',main:'#a8553a',sec:'#f6e7c8',trim:'#c9a15a',cap:'#d8432f',top:'tunic',R:'club',L:'shield',shc:'#8a5a30',atk:'slash',ult:'raise',win:'jump',idle:'heavy'},
  basic:{n:'Tora',k:.9},ult:{n:'Muralha de Esporos',fx:'shield',fxs:[{a:'around',r:9,st:['taunt',4]},{a:'me',sh:7}]},
  pas:[{n:'Micélio',p:'regen',v:.01},{n:'Chapéu Duro',p:'stat',s:'def',v:.2}]},
 {id:'faisca',n:'Faísca',t:'Fósforo Vivo',c:'mago',e:'fogo',r:1,
  story:'Era a última brasa de uma lareira abandonada. Ganhou pernas e, para azar dos móveis, entusiasmo.',pers:'Explosivo, afetuoso e péssimo com cortinas.',
  pro:'Dano em área com queimadura.',con:'Vida mínima.',
  look:{b:'small',skin:'#ffb067',main:'#c23a22',sec:'#ffcf5a',trim:'#5a2418',hair:'#ff7a1a',hs:'flame',top:'tunic',R:'wand',gl:'#ffb52e',atk:'cast',ult:'raise',win:'spin',idle:'bouncy'},
  basic:{n:'Estalo',k:.95,a:'aoe',r:1.2},ult:{n:'Bola de Fogaréu',fx:'meteor',fxs:[{a:'aoe',r:2.6,k:2.1,st:['burn',4,.3]}]},
  pas:[{n:'Pavio Curto',p:'startEn',v:25},{n:'Combustão',p:'stat',s:'atk',v:.12}]},
 {id:'lia',n:'Lia',t:'Gota de Orvalho',c:'curandeiro',e:'agua',r:1,
  story:'Aprendiz de botica que decorou todas as receitas antes de os livros se apagarem. Agora ela é o livro.',pers:'Doce, metódica e assustadoramente boa de memória.',
  pro:'Cura constante para o grupo.',con:'Pouca cura de emergência.',
  look:{f:1,skin:'#f3c9a5',main:'#4aa3d8',sec:'#f4f8f6',trim:'#f0b84a',hair:'#3a6ea0',hs:'bob',top:'robe',R:'staff',tip:'drop',gl:'#7fe0ff',atk:'cast',ult:'raise',win:'bow',idle:'calm'},
  basic:{n:'Gota',k:.8,heal:.85},ult:{n:'Chuva Mansa',fx:'heal',fxs:[{a:'allies',heal:2.1},{a:'allies',st:['hot',5,.25]}]},
  pas:[{n:'Mãos Frescas',p:'healUp',v:.15},{n:'Fôlego',p:'startEn',v:20}]},
 // ---------------- 2 estrelas
 {id:'cacareco',n:'Cacareco',t:'Fornalha Ambulante',c:'tanque',e:'fogo',r:2,
  story:'Montado com panelas, portões e uma caldeira por um inventor que esqueceu de terminá-lo. E depois esqueceu dele.',pers:'Prestativo, barulhento, coleciona parafusos.',
  pro:'Devolve dano e queima quem encosta.',con:'Lento.',
  look:{b:'big',head:'robot',skin:'#9aa7a6',main:'#c2703a',sec:'#5a6a6e',trim:'#e8c15a',gl:'#ff8a2a',top:'boiler',sh:'ball',fist:1,atk:'punch',ult:'slam',win:'cheer',idle:'heavy'},
  basic:{n:'Panelada',k:.95},ult:{n:'Vapor Escaldante',fx:'nova',fxs:[{a:'around',r:3,k:1.7,st:['burn',4,.35]},{a:'around',r:9,st:['taunt',3]}]},
  pas:[{n:'Chapa Quente',p:'thorns',v:.14},{n:'Rebite Extra',p:'stat',s:'hp',v:.15}]},
 {id:'nix',n:'Nix',t:'Gata de Beco',c:'assassino',e:'trevas',r:2,
  story:'Roubava pratarias. Um dia roubou uma lembrança sem querer, e nunca mais dormiu em paz.',pers:'Debochada, independente, finge que não liga.',
  pro:'Salta direto na retaguarda.',con:'Cai rápido se for cercada.',
  look:{f:1,head:'cat',skin:'#5d5a7a',main:'#2f2b45',sec:'#7c4f9e',trim:'#e9d36a',eye:'#f6e04a',top:'leather',tail:'#5d5a7a',R:'dagger',L:'dagger',bl:'#d9c8ff',atk:'dual',ult:'spin',win:'spin',idle:'sneaky'},
  basic:{n:'Arranhão',k:.55,n2:2},ult:{n:'Sete Cortes',fx:'slash',fxs:[{a:'low',n:7,k:.62}]},
  pas:[{n:'Oportunista',p:'execute',v:.3},{n:'Sete Vidas',p:'revive',v:.3}]},
 {id:'brejo',n:'Mestre Brejo',t:'Bardo do Pântano',c:'suporte',e:'agua',r:2,
  story:'Sapo cantor que compõe uma balada para cada aldeia esquecida. Sua lista de canções anda longa demais.',pers:'Boêmio, melancólico e galante.',
  pro:'Acelera e fortalece a equipe.',con:'Sozinho, não decide nada.',
  look:{b:'small',head:'frog',skin:'#6fb04a',main:'#8a3f5c',sec:'#f2dfa6',trim:'#e6a93c',top:'tunic',cape:'#8a3f5c',hat:'beret',R:'lute',atk:'cast',ult:'spin',win:'bow',idle:'bouncy'},
  basic:{n:'Acorde',k:.85},ult:{n:'Refrão de Guerra',fx:'buff',fxs:[{a:'allies',st:['atkUp',7,.3]},{a:'allies',en:18}]},
  pas:[{n:'Ritmo',p:'auraSpd',v:.08},{n:'Bis!',p:'startEn',v:30}]},
 {id:'dalia',n:'Dália',t:'Besta de Espinhos',c:'arqueiro',e:'terra',r:2,
  story:'Jardineira do palácio. Descobriu que suas roseiras obedeciam. As visitas indesejadas, também.',pers:'Elegante, irônica, perigosa com tesouras.',
  pro:'Veneno que ignora defesa.',con:'Demora a engrenar.',
  look:{f:1,skin:'#e9b48e',main:'#b32d52',sec:'#3f7a42',trim:'#f3d7a0',hair:'#6b1d34',hs:'bun',hat:'rose',top:'dress',L:'xbow',atk:'shoot',ult:'channel',win:'bow',idle:'calm'},
  basic:{n:'Espinho',k:.9,st:['poison',3,.12]},ult:{n:'Jardim de Agulhas',fx:'thorns',fxs:[{a:'aoe',r:2.8,k:1.5,st:['poison',6,.4]}]},
  pas:[{n:'Seiva Amarga',p:'dot',v:.3},{n:'Raiz Firme',p:'stat',s:'hp',v:.12}]},
 {id:'otto',n:'Otto Ventania',t:'Piloto sem Asas',c:'guerreiro',e:'vento',r:2,
  story:'Caiu do céu onze vezes. Garante que na décima segunda vai dar certo.',pers:'Otimista incurável e contador de vantagem.',
  pro:'Perfura vários inimigos em linha.',con:'Defesa mediana.',
  look:{skin:'#c98a5e',main:'#c98f3a',sec:'#4a5a78',trim:'#f4ead2',hair:'#d8b24a',hs:'spiky',hat:'goggles',top:'leather',scarf:'#e8503a',R:'spear',atk:'stab',ult:'leap',win:'cheer',idle:'bouncy'},
  basic:{n:'Estocada',k:1},ult:{n:'Mergulho Ciclone',fx:'tornado',fxs:[{a:'aoe',r:2.4,k:2.2,kb:1,st:['slow',4,.3]}]},
  pas:[{n:'Vento a Favor',p:'stat',s:'spd',v:.12},{n:'Pouso Forçado',p:'startSh',v:.12}]},
 // ---------------- 3 estrelas
 {id:'kaena',n:'Kaena',t:'Guardiã da Chama',c:'guerreiro',e:'fogo',r:3,
  story:'Última sentinela do Farol da Memória. Jurou guardar a chama que lembra o nome de todos, inclusive dos que ninguém mais procura.',pers:'Direta, corajosa, carrega o mundo e não pede ajuda.',
  pro:'Dano alto com roubo de vida.',con:'Precisa de um tanque à frente.',
  look:{f:1,skin:'#a9653f',main:'#c8402a',sec:'#3b2a2c',trim:'#f2b83e',hair:'#e2571e',hs:'braid',top:'armor',sh:'pad',skirt:'#3b2a2c',R:'axe',L:'axe',gl:'#ff9a2e',atk:'dual',ult:'spin',win:'cheer',idle:'proud'},
  basic:{n:'Machados Gêmeos',k:.58,n2:2},ult:{n:'Dança da Brasa',fx:'firespin',fxs:[{a:'around',r:2.8,n:4,k:.85,st:['burn',3,.25]}]},
  pas:[{n:'Sangue Quente',p:'vamp',v:.14},{n:'Juramento',p:'lowAtk',v:.4}]},
 {id:'mirela',n:'Mirela',t:'Voz das Marés',c:'mago',e:'agua',r:3,
  story:'Conversa com o oceano desde criança. Ultimamente é ele quem faz as perguntas.',pers:'Serena, distraída, profunda como fossa abissal.',
  pro:'Controla grupos com lentidão.',con:'Dano individual moderado.',
  look:{f:1,skin:'#dfe3e6',main:'#1f6fae',sec:'#8fe0e6',trim:'#f3e2b0',hair:'#2fb5c4',hs:'long',hat:'shell',top:'dress',R:'orb',gl:'#6fe9ff',atk:'cast',ult:'raise',win:'spin',idle:'float'},
  basic:{n:'Respingo',k:.95,a:'aoe',r:1.3},ult:{n:'Onda Longa',fx:'wave',fxs:[{a:'all',k:1.45,st:['slow',5,.35]}]},
  pas:[{n:'Correnteza',p:'stat',s:'atk',v:.12},{n:'Maré Alta',p:'killEn',v:25}]},
 {id:'corvin',n:'Corvin',t:'Doutor dos Corvos',c:'assassino',e:'trevas',r:3,
  story:'Médico da peste que cura esquecendo: tira a dor e leva junto o motivo dela.',pers:'Cortês, sombrio, fala com os corvos no plural.',
  pro:'Silencia e derruba alvos-chave.',con:'Ruim contra tanques.',
  look:{head:'raven',skin:'#2c2a36',main:'#26242f',sec:'#5a3a6e',trim:'#c9a24a',hat:'wide',top:'coat',cape:'#1f1c29',feather:1,R:'dagger',L:'dagger',bl:'#b7f07a',atk:'dual',ult:'leap',win:'bow',idle:'sneaky'},
  basic:{n:'Bisturi',k:1.05},ult:{n:'Alta Médica',fx:'void',fxs:[{a:'back',k:3.9,st:['silence',5]}]},
  pas:[{n:'Diagnóstico',p:'stat',s:'crit',v:.12},{n:'Colheita',p:'killHeal',v:.25}]},
 {id:'bruna',n:'Bruna Rochedo',t:'Porta de Pedra',c:'tanque',e:'terra',r:3,
  story:'Segurou sozinha o portão de Ocar por três dias. Quando enfim abriram, a cidade já não sabia quem ela era.',pers:'Calma, maternal, ri alto.',
  pro:'Protege todo o grupo com escudos.',con:'Baixa mobilidade.',
  look:{b:'big',f:1,skin:'#8a5236',main:'#6c7a3e',sec:'#8d8577',trim:'#d9a441',hair:'#33211a',hs:'bun',top:'plate',sh:'rock',R:'hammer',L:'tower',shc:'#8d8577',atk:'slash',ult:'slam',win:'cheer',idle:'heavy'},
  basic:{n:'Marretada',k:1},ult:{n:'Aqui Ninguém Passa',fx:'quake',fxs:[{a:'allies',sh:3.4},{a:'around',r:3,k:1.2,st:['taunt',4]}]},
  pas:[{n:'Alicerce',p:'stat',s:'def',v:.22},{n:'Mãe de Todos',p:'auraDef',v:.12}]},
 {id:'lume',n:'Frei Lume',t:'Lanterna do Ermo',c:'curandeiro',e:'luz',r:3,
  story:'Eremita que acende uma vela por viajante perdido. Ele já não dorme: são velas demais.',pers:'Bem-humorado, sábio, péssimo cozinheiro.',
  pro:'Cura forte em quem mais precisa.',con:'Cura um alvo por vez.',
  look:{skin:'#e2aa80',main:'#e8d9b4',sec:'#9a5a32',trim:'#f2b83e',hair:'#f2efe6',hs:'bald',beard:'#f2efe6',top:'robe',R:'staff',tip:'lantern',gl:'#ffd86a',atk:'cast',ult:'raise',win:'bow',idle:'calm'},
  basic:{n:'Clarão',k:.8,heal:1.15},ult:{n:'Vela Acesa',fx:'heal',fxs:[{a:'ally',heal:5.2},{a:'allies',heal:1.1,st:['defUp',5,.25]}]},
  pas:[{n:'Vigília',p:'healUp',v:.2},{n:'Bênção',p:'startSh',v:.1}]},
 {id:'zefiro',n:'Zéfiro',t:'Coruja Bibliotecária',c:'suporte',e:'vento',r:3,
  story:'Guarda a única biblioteca que voa. Multas por atraso são cobradas pessoalmente, de madrugada.',pers:'Pedante, brilhante, sensível a elogios.',
  pro:'Carrega a energia dos aliados.',con:'Pouca resistência.',
  look:{b:'small',head:'owl',skin:'#c9a67a',main:'#3c6b74',sec:'#f3e8d0',trim:'#e2a93b',top:'coat',wings:'feather',wc:'#a9835a',R:'book',gl:'#9ff5df',atk:'cast',ult:'raise',win:'jump',idle:'calm'},
  basic:{n:'Nota de Rodapé',k:.9},ult:{n:'Leitura Dinâmica',fx:'buff',fxs:[{a:'allies',en:30},{a:'allies',st:['haste',6,.3]}]},
  pas:[{n:'Erudição',p:'startEn',v:40},{n:'Índice',p:'auraSpd',v:.08}]},
 // ---------------- 4 estrelas
 {id:'vulkar',n:'Vulkar',t:'Martelo da Caldeira',c:'guerreiro',e:'fogo',r:4,
  story:'Forjou os cinco selos que prendem o Silêncio. É o único que sabe que havia um sexto.',pers:'Rabugento, honrado, guarda culpa como quem guarda brasa.',
  pro:'Destrói grupos e atordoa.',con:'Ataque lento.',
  look:{b:'big',skin:'#7a4030',main:'#3a3236',sec:'#8c2f1f',trim:'#e07a2a',hair:'#ff7a1a',hs:'mohawk',beard:'#d8501a',hat:'horns',top:'plate',sh:'spike',crack:'#ff7a1a',R:'greathammer',gl:'#ff8a2a',atk:'slash',ult:'leap',win:'cheer',idle:'heavy'},
  basic:{n:'Bigorna',k:1.15,a:'aoe',r:1.2},ult:{n:'Golpe de Forja',fx:'meteor',fxs:[{a:'aoe',r:3,k:2.9,kb:1,st:['stun',2]},{a:'aoe',r:3,st:['burn',4,.3]}]},
  pas:[{n:'Pele de Magma',p:'thorns',v:.12},{n:'Fúria da Forja',p:'lowAtk',v:.5}]},
 {id:'selka',n:'Selka',t:'Flecha do Inverno',c:'arqueiro',e:'agua',r:4,
  story:'Caçadora de Nevária. Congelou o próprio luto numa flecha e espera o alvo certo.',pers:'Silenciosa, precisa, ternura escondida.',
  pro:'Congela e abate alvos fortes.',con:'Fraca contra enxames.',
  look:{f:1,skin:'#cfd9e6',main:'#dfeaf2',sec:'#2e5f8f',trim:'#8fd6f5',hair:'#f5f8fb',hs:'long',hat:'furhood',top:'leather',cape:'#dfeaf2',L:'icebow',gl:'#8fe6ff',atk:'shoot',ult:'channel',win:'bow',idle:'proud'},
  basic:{n:'Flecha de Gelo',k:1.05,st:['slow',2,.2]},ult:{n:'Zero Absoluto',fx:'ice',fxs:[{a:'one',k:3.6,st:['freeze',2.8]},{a:'aoe',r:2,k:.8}]},
  pas:[{n:'Caçadora',p:'stat',s:'crit',v:.15},{n:'Frio Cortante',p:'execute',v:.35}]},
 {id:'hecate',n:'Hékia',t:'Véu da Meia-Noite',c:'mago',e:'trevas',r:4,
  story:'Vende feitiços em troca de segredos. Conhece o do Oráculo e, por uma vez, preferia não ter comprado.',pers:'Teatral, astuta, cumpre toda promessa.',
  pro:'Enfraquece a equipe inimiga inteira.',con:'Alvo favorito de assassinos.',
  look:{f:1,skin:'#c9b2d6',main:'#4a2a6a',sec:'#1f1830',trim:'#e0b04a',hair:'#1d1626',hs:'long',hat:'witch',top:'dress',cape:'#2a1c40',R:'staff',tip:'moon',gl:'#c58aff',atk:'cast',ult:'raise',win:'spin',idle:'float'},
  basic:{n:'Sussurro',k:1.05},ult:{n:'Noite Sem Lua',fx:'void',fxs:[{a:'all',k:1.75,st:['defDn',6,.35]}]},
  pas:[{n:'Pacto',p:'vamp',v:.18},{n:'Segredo',p:'stat',s:'atk',v:.15}]},
 {id:'aureo',n:'Dom Áureo',t:'Leão da Alvorada',c:'tanque',e:'luz',r:4,
  story:'Cavaleiro de uma ordem que ninguém mais recorda. Faz a chamada todas as manhãs e responde por todos.',pers:'Nobre, formal, chora com facilidade.',
  pro:'Quase impossível de derrubar.',con:'Depende da equipe para matar.',
  look:{b:'big',head:'helm',skin:'#e8b88f',main:'#e2a92f',sec:'#f7efdc',trim:'#a5542a',top:'plate',sh:'lion',cape:'#b03a2a',plume:'#b03a2a',R:'sword',L:'shield',shc:'#f2d06a',gl:'#ffe48a',atk:'slash',ult:'raise',win:'bow',idle:'proud'},
  basic:{n:'Lâmina Votiva',k:1},ult:{n:'Chamada da Ordem',fx:'shield',fxs:[{a:'around',r:9,st:['taunt',5]},{a:'me',sh:9},{a:'allies',st:['defUp',6,.35]}]},
  pas:[{n:'Juba de Ouro',p:'stat',s:'hp',v:.18},{n:'Última Resposta',p:'revive',v:.35}]},
 {id:'silvara',n:'Silvara',t:'Raiz-Mãe',c:'curandeiro',e:'terra',r:4,
  story:'A floresta sonhou com alguém que a defendesse. Acordou com folhas no cabelo e sede de chuva.',pers:'Antiga, paciente, estranha os sapatos.',
  pro:'Regeneração em massa e proteção.',con:'Quase nenhum dano.',
  look:{f:1,skin:'#a9c08a',main:'#3f7a3a',sec:'#7a5230',trim:'#f0c85a',hair:'#5fae3f',hs:'leaf',hat:'antlers',top:'dress',R:'staff',tip:'leaf',gl:'#b6ff7a',atk:'cast',ult:'raise',win:'spin',idle:'float'},
  basic:{n:'Seiva',k:.8,heal:1.1},ult:{n:'Primavera Súbita',fx:'heal',fxs:[{a:'allies',heal:2.6,st:['hot',6,.45]},{a:'allies',sh:1.5}]},
  pas:[{n:'Fotossíntese',p:'auraRegen',v:.006},{n:'Raízes Fundas',p:'healUp',v:.22}]},
 // ---------------- 5 estrelas
 {id:'solenne',n:'Solenne',t:'A Aurora',c:'guerreiro',e:'luz',r:5,
  story:'Primeiro raio de sol do mundo, em forma de promessa. Desce quando alguém insiste em esperar o amanhecer.',pers:'Radiante, serena, implacável com covardes.',
  pro:'Dano, cura própria e resistência.',con:'Vulnerável às trevas.',
  look:{f:1,skin:'#f3cfae',main:'#f7f1e2',sec:'#e8a52c',trim:'#ffcf4a',hair:'#ffd98a',hs:'long',hat:'halo',top:'plate',skirt:'#f7f1e2',sh:'pad',wings:'angel',wc:'#fffaf0',R:'greatsword',gl:'#ffe27a',atk:'slash',ult:'leap',win:'raise',idle:'float'},
  basic:{n:'Corte do Alvorecer',k:1.1,a:'aoe',r:1.3},ult:{n:'O Sol se Levanta',fx:'sun',fxs:[{a:'all',k:2.3,st:['burn',4,.3]},{a:'allies',heal:1.4}]},
  pas:[{n:'Graça',p:'vamp',v:.18},{n:'Amanhece Sempre',p:'revive',v:.45}]},
 {id:'drakar',n:'Drakar',t:'Herdeiro das Cinzas',c:'mago',e:'fogo',r:5,
  story:'Último filho de dragões que preferiram ser esquecidos a serem temidos. Ele não herdou essa modéstia.',pers:'Orgulhoso, culto, secretamente solitário.',
  pro:'O maior dano em área do jogo.',con:'Precisa de proteção para brilhar.',
  look:{head:'dragon',skin:'#8f2b2a',main:'#2e2430',sec:'#c2482a',trim:'#f0a93a',eye:'#ffd23a',top:'coat',hat:'dhorns',wings:'dragon',wc:'#c2482a',tail:'#8f2b2a',cape:null,R:'staff',tip:'flame',gl:'#ff8a2a',atk:'cast',ult:'raise',win:'raise',idle:'proud'},
  basic:{n:'Sopro',k:1.1,a:'aoe',r:1.6},ult:{n:'Legado de Cinzas',fx:'meteorstorm',fxs:[{a:'all',n:3,k:1.05,st:['burn',5,.4]}]},
  pas:[{n:'Escamas',p:'stat',s:'def',v:.4},{n:'Fome Antiga',p:'killEn',v:35}]},
 {id:'vesper',n:'Vésper',t:'Lâmina do Eclipse',c:'assassino',e:'trevas',r:5,
  story:'Quebrou o primeiro selo e deixou que a odiassem por isso. Foi a única que ouviu alguém chorando lá dentro.',pers:'Reservada, irônica, leal a causas perdidas.',
  pro:'Elimina qualquer alvo isolado.',con:'Exige boa hora de agir.',
  look:{f:1,skin:'#d8c4d6',main:'#1f1b2e',sec:'#b0304a',trim:'#c9c4dd',hair:'#e9e4f2',hs:'bob',hat:'hood',hoodc:'#1f1b2e',top:'leather',cape:'#1f1b2e',moon:1,R:'scythe',gl:'#ff4a6a',atk:'slash',ult:'spin',win:'spin',idle:'sneaky'},
  basic:{n:'Meia-Lua',k:1.15},ult:{n:'Eclipse Total',fx:'eclipse',fxs:[{a:'low',k:4.6},{a:'around',r:3,k:1.4,st:['defDn',5,.3]}]},
  pas:[{n:'Sombra Certa',p:'execute',v:.45},{n:'Sem Perdão',p:'killEn',v:50}]},
 {id:'thalassor',n:'Thalassor',t:'Rei do Abismo',c:'tanque',e:'agua',r:5,
  story:'Governa um reino que afundou de propósito, para guardar no fundo o que a superfície não merecia lembrar.',pers:'Majestoso, lento, ri como trovão submerso.',
  pro:'Protege, controla e sobrevive.',con:'Dano demora a aparecer.',
  look:{b:'big',skin:'#4a8f9c',main:'#17506e',sec:'#e98a6a',trim:'#f3dca0',hair:'#1e7f78',hs:'long',beard:'#1e7f78',hat:'coral',top:'plate',sh:'shell',cape:'#0f3a56',R:'trident',gl:'#6ff0e6',atk:'stab',ult:'slam',win:'raise',idle:'heavy'},
  basic:{n:'Tridente',k:1.05},ult:{n:'O Mar Responde',fx:'wave',fxs:[{a:'all',k:1.5,kb:1,st:['stun',1.6]},{a:'allies',sh:4}]},
  pas:[{n:'Pressão Abissal',p:'auraDef',v:.15},{n:'Coroa de Coral',p:'thorns',v:.15}]},
 {id:'iris',n:'Íris',t:'Tempestade de Mil Cores',c:'arqueiro',e:'vento',r:5,
  story:'Filha de um raio com um arco-íris. Atira antes de perguntar, mas pergunta com muita educação.',pers:'Vibrante, impaciente, enorme coração.',
  pro:'Chuva de críticos em todos.',con:'Precisa de distância.',
  look:{f:1,skin:'#b9764e',main:'#1fa39a',sec:'#f7f3e6',trim:'#ff7a5a',hair:'#ff7ab0',hs:'spiky2',hat:'circlet',top:'dress',wings:'crystal',wc:'#7ff5e0',L:'icebow',gl:'#8affea',atk:'shoot',ult:'leap',win:'jump',idle:'float'},
  basic:{n:'Raio Curto',k:.62,n2:2},ult:{n:'Mil Cores',fx:'storm',fxs:[{a:'rand',n:12,k:.68},{a:'all',st:['slow',4,.25]}]},
  pas:[{n:'Estática',p:'stat',s:'crit',v:.2},{n:'Olho do Furacão',p:'stat',s:'spd',v:.18}]}
];
// Segunda habilidade: o herói usa sozinho aos 10 s de luta e a cada 10 s
const TEC={
 bento:{n:'Giro de Palha',cd:10,fx:'crescent',fxs:[{a:'around',r:2.1,k:1.38,kb:1}]},
 pipa:{n:'Tiro Triplo',cd:10,fx:'rain',fxs:[{a:'rand',n:3,k:.69}]},
 grumo:{n:'Cabeçada',cd:10,fx:'quake',fxs:[{a:'one',k:1.38,st:['stun',1]}]},
 faisca:{n:'Rastro de Fagulhas',cd:10,fx:'zone',fxs:[{a:'aoe',r:1.7,k:1.12,st:['burn',3,.2]}]},
 lia:{n:'Bolha',cd:10,fx:'buff',fxs:[{a:'ally',sh:2.75}]},
 cacareco:{n:'Punho-Foguete',cd:10,fx:'beam',fxs:[{a:'one',k:1.75,kb:1}]},
 nix:{n:'Passo de Sombra',cd:10,fx:'slash',fxs:[{a:'back',k:2}]},
 brejo:{n:'Nota Grave',cd:10,fx:'zone',fxs:[{a:'aoe',r:2,k:1,st:['slow',3,.3]}]},
 dalia:{n:'Raiz Presa',cd:10,fx:'thorns',fxs:[{a:'one',k:1.12,st:['stun',1.2]}]},
 otto:{n:'Lança em Linha',cd:10,fx:'crescent',fxs:[{a:'line',k:1.5}]},
 kaena:{n:'Arco de Brasa',cd:10,fx:'crescent',fxs:[{a:'around',r:2.3,k:1.56,st:['burn',2,.2]}]},
 mirela:{n:'Gêiser',cd:10,fx:'geyser',fxs:[{a:'aoe',r:1.7,k:1.38,kb:1}]},
 corvin:{n:'Bando de Corvos',cd:10,fx:'rain',fxs:[{a:'rand',n:5,k:.53}]},
 bruna:{n:'Pisão',cd:10,fx:'quake',fxs:[{a:'around',r:2.2,k:1.25,kb:1}]},
 lume:{n:'Círculo de Velas',cd:10,fx:'heal',fxs:[{a:'allies',st:['hot',4,.22]}]},
 zefiro:{n:'Página Cortante',cd:10,fx:'crescent',fxs:[{a:'line',k:1.44}]},
 vulkar:{n:'Fenda de Magma',cd:10,fx:'fissure',fxs:[{a:'line',k:1.69,st:['burn',3,.2]}]},
 selka:{n:'Estaca de Gelo',cd:10,fx:'ice',fxs:[{a:'one',k:1.88,st:['slow',3,.3]}]},
 hecate:{n:'Maldição',cd:10,fx:'void',fxs:[{a:'one',k:1.38,st:['defDn',4,.25]}]},
 aureo:{n:'Escudo Radiante',cd:10,fx:'shield',fxs:[{a:'allies',sh:1.62}]},
 silvara:{n:'Cipó',cd:10,fx:'thorns',fxs:[{a:'aoe',r:1.9,k:1,st:['slow',3,.35]}]},
 solenne:{n:'Lança de Luz',cd:10,fx:'beam',fxs:[{a:'line',k:1.81}]},
 drakar:{n:'Fôlego de Dragão',cd:10,fx:'beam',fxs:[{a:'line',k:1.62,st:['burn',3,.25]}]},
 vesper:{n:'Corte Lunar',cd:10,fx:'slash',fxs:[{a:'low',k:2.25}]},
 thalassor:{n:'Redemoinho',cd:10,fx:'tornado',fxs:[{a:'around',r:2.6,k:1.19,kb:1}]},
 iris:{n:'Raio em Cadeia',cd:10,fx:'chain',fxs:[{a:'rand',n:4,k:.75}]}};
// Terceira habilidade: o herói usa sozinho aos 20 s de luta e a cada 20 s
const TEC2={
 bento:{n:'Sulco de Plantio',fxs:[{a:'line',k:1.9,kb:1}]},
 pipa:{n:'Carta-Bomba',dl:0.36,fxs:[{a:'aoe',r:2.1,k:1.8}]},
 grumo:{n:'Nuvem de Esporos',fxs:[{a:'around',r:2.7,k:.9,st:['poison',5,.3]}]},
 faisca:{n:'Fogos de Festa',dl:0.32,fxs:[{a:'rand',n:6,k:.62}]},
 lia:{n:'Nascente',fxs:[{a:'allies',heal:1.5}]},
 cacareco:{n:'Chuva de Parafusos',dl:0.36,fxs:[{a:'aoe',r:2.3,k:1.7,st:['slow',3,.3]}]},
 nix:{n:'Bomba de Fumaça',fxs:[{a:'around',r:2.5,k:1.6,st:['silence',2.5]}]},
 brejo:{n:'Serenata',fxs:[{a:'allies',heal:.8,st:['haste',6,.2]}]},
 dalia:{n:'Buquê Venenoso',fxs:[{a:'aoe',r:2.3,k:1.1,st:['poison',5,.4]}]},
 otto:{n:'Hélices Soltas',fxs:[{a:'around',r:2.7,n:3,k:.75}]},
 kaena:{n:'Ave da Memória',fxs:[{a:'line',k:2.1,st:['burn',3,.25]}]},
 mirela:{n:'Bolha Abissal',fxs:[{a:'one',k:1.6,st:['stun',2]}]},
 corvin:{n:'Soro Amargo',dl:0.3,fxs:[{a:'low',k:1.6,st:['poison',5,.45]}]},
 bruna:{n:'Abrigo de Pedra',fxs:[{a:'allies',sh:1.8,st:['defUp',5,.2]}]},
 lume:{n:'Facho da Manhã',fxs:[{a:'ally',heal:3.4},{a:'allies',heal:.6}]},
 zefiro:{n:'Silêncio na Sala',dl:0.38,fxs:[{a:'all',k:.85,st:['silence',2]}]},
 vulkar:{n:'Coração da Forja',fxs:[{a:'around',r:3,k:2.1,st:['stun',1]}]},
 selka:{n:'Nevasca',dl:0.3,fxs:[{a:'all',k:1,st:['slow',4,.3]}]},
 hecate:{n:'Olhar da Bruxa',fxs:[{a:'aoe',r:2.6,k:1.8,st:['silence',2]}]},
 aureo:{n:'Investida do Leão',fxs:[{a:'line',k:2,kb:1}]},
 silvara:{n:'Bosque Vivo',fxs:[{a:'allies',heal:1.1,sh:1.2}]},
 solenne:{n:'Asas da Alvorada',fxs:[{a:'around',r:2.9,k:1.9},{a:'allies',heal:1.1}]},
 drakar:{n:'Garras de Cinza',dl:0.12,fxs:[{a:'aoe',r:2.4,k:2.1,st:['defDn',4,.25]}]},
 vesper:{n:'Mil Sombras',fxs:[{a:'rand',n:7,k:.6}]},
 thalassor:{n:'Maré de Coral',fxs:[{a:'around',r:3.2,k:1.7,st:['slow',4,.35]}]},
 iris:{n:'Prisma',fxs:[{a:'line',n:2,k:1.15}]}};
for(const h of HEROES){h.tec=TEC[h.id];h.tec2={cd:20,...TEC2[h.id]}}
export const HERO=Object.fromEntries(HEROES.map(h=>[h.id,h]));

// ---------------- Inimigos
const E=(id,n,c,e,look,basic,ult,o={})=>({id,n,c,e,look,basic:{n:'Ataque',...basic},ult:{n:'Fúria',...ult},pas:[],...o});
export const ENEMIES=Object.fromEntries([
 E('broto','Broto Faminto','guerreiro','terra',{rig:'blob',main:'#7fb23a',sec:'#4a7a24',top:'sprout',eye:'#fff3a0'},{k:.9},{fx:'thorns',fxs:[{a:'aoe',r:1.6,k:1.5}]}),
 E('lobomusgo','Lobo-Musgo','assassino','terra',{rig:'beast',main:'#5e7a3a',sec:'#8a6a44',trim:'#a9cf5a',eye:'#ffe36a'},{k:.9},{fx:'slash',fxs:[{a:'low',k:2.2}]}),
 E('casca','Casca-Grossa','tanque','terra',{b:'big',head:'bark',skin:'#7a5634',main:'#6a4a2c',sec:'#4f7a34',trim:'#8fbf4a',top:'bark',sh:'rock',fist:1,eye:'#c8ff6a',atk:'punch',ult:'slam',idle:'heavy'},{k:1},{fx:'quake',fxs:[{a:'around',r:2.4,k:1.3,st:['stun',1]}]}),
 E('fatuo','Fogo-Fátuo','mago','vento',{rig:'float',main:'#6ff0c0',sec:'#2a7a64',core:'flame',eye:'#0d3a30'},{k:.85},{fx:'nova',fxs:[{a:'aoe',r:2,k:1.5}]}),
 E('escorpim','Escorpim','assassino','fogo',{rig:'beast',main:'#c97a34',sec:'#6a3420',trim:'#ffb04a',eye:'#ff4a2a',sting:1,low:1},{k:.9,st:['poison',3,.12]},{fx:'thorns',fxs:[{a:'one',k:2,st:['poison',5,.4]}]}),
 E('saqueador','Saqueador de Ocar','guerreiro','vento',{skin:'#9a6540',main:'#b5562e',sec:'#e6cf9c',trim:'#3f6b74',hat:'hood',hoodc:'#e6cf9c',mask:1,top:'tunic',R:'sword',atk:'slash',ult:'spin'},{k:1},{fx:'slash',fxs:[{a:'around',r:2,k:1.7}]}),
 E('enfaixado','Guarda Enfaixado','tanque','trevas',{b:'big',head:'wrap',skin:'#dccba0',main:'#cbb888',sec:'#2f6f78',trim:'#e0a53a',top:'plate',R:'spear',L:'shield',shc:'#2f6f78',eye:'#5ff0ff',atk:'stab',ult:'slam',idle:'heavy'},{k:1},{fx:'shield',fxs:[{a:'allies',sh:2}]}),
 E('djinn','Djinn de Areia','mago','vento',{rig:'float',main:'#e6b868',sec:'#a05a2a',core:'storm',eye:'#fff'},{k:.85},{fx:'tornado',fxs:[{a:'aoe',r:2.2,k:1.6,st:['slow',3,.3]}]}),
 E('gelatina','Gelatina Gélida','tanque','agua',{rig:'blob',main:'#8fdcf5',sec:'#3f8fc0',top:'ice',eye:'#123a5a'},{k:.95},{fx:'ice',fxs:[{a:'one',k:1.4,st:['freeze',1.5]}]}),
 E('loboglacial','Lobo Glacial','assassino','agua',{rig:'beast',main:'#dce9f2',sec:'#6fa3c4',trim:'#8fe6ff',eye:'#2fd0ff'},{k:.92},{fx:'ice',fxs:[{a:'low',k:2.3}]}),
 E('naufrago','Náufrago Gélido','guerreiro','trevas',{head:'skull',skin:'#cfe3ea',main:'#3f5a6e',sec:'#7a5a3c',trim:'#9fd8ea',top:'leather',cape:'#2f4454',hat:'horns',R:'axe',L:'shield',shc:'#6b4a30',eye:'#7ff0ff',atk:'slash',ult:'leap'},{k:1.02},{fx:'slash',fxs:[{a:'one',k:2.3,st:['slow',3,.3]}]}),
 E('floco','Floco-Vivo','mago','agua',{rig:'float',main:'#c9f3ff',sec:'#5fb4e0',core:'crystal',eye:'#1a4a7a'},{k:.88},{fx:'ice',fxs:[{a:'aoe',r:2,k:1.5,st:['slow',3,.3]}]}),
 E('salamandra','Salamandra','assassino','fogo',{rig:'beast',main:'#d8451f',sec:'#3a2020',trim:'#ffc23a',eye:'#ffe96a',low:1,frill:1},{k:.92,st:['burn',2,.12]},{fx:'meteor',fxs:[{a:'one',k:2.2,st:['burn',4,.3]}]}),
 E('ferreiro','Ferreiro Cinzento','tanque','fogo',{b:'big',head:'robot',skin:'#4a4448',main:'#3a3438',sec:'#7a2f1c',trim:'#ff8a2a',gl:'#ff7a1a',top:'boiler',sh:'spike',R:'hammer',atk:'slash',ult:'slam',idle:'heavy'},{k:1.05},{fx:'quake',fxs:[{a:'aoe',r:2.4,k:1.5,st:['stun',1.2]}]}),
 E('brasa','Brasa Errante','mago','fogo',{rig:'float',main:'#ff9a3a',sec:'#a8301a',core:'flame',eye:'#3a0f08'},{k:.9},{fx:'meteor',fxs:[{a:'aoe',r:2.2,k:1.6,st:['burn',3,.25]}]}),
 E('diabrete','Diabrete','arqueiro','fogo',{b:'small',head:'imp',skin:'#c23a30',main:'#4a1f26',sec:'#e8902a',trim:'#f3d27a',top:'tunic',hat:'horns',tail:'#c23a30',R:'wand',gl:'#ffb02a',eye:'#ffe46a',atk:'cast',ult:'raise',idle:'bouncy'},{k:.9},{fx:'nova',fxs:[{a:'rand',n:4,k:.6}]}),
 E('eco','Eco Perdido','guerreiro','trevas',{head:'void',skin:'#3a3654',main:'#2b2842',sec:'#5a5488',trim:'#b9b4ff',top:'robe',hat:'hood',hoodc:'#2b2842',R:'sword',bl:'#b9b4ff',eye:'#e6e2ff',atk:'slash',ult:'spin'},{k:1.05},{fx:'void',fxs:[{a:'one',k:2.2,st:['silence',3]}]}),
 E('olho','Olho-Vazio','mago','trevas',{rig:'float',main:'#4a3f7a',sec:'#1c1830',core:'eye',eye:'#ff5a7a'},{k:.92},{fx:'void',fxs:[{a:'aoe',r:2.2,k:1.7,st:['defDn',4,.25]}]}),
 E('cao','Cão do Vazio','assassino','trevas',{rig:'beast',main:'#2a2740',sec:'#514a86',trim:'#c9a6ff',eye:'#ff5a7a',spikes:1},{k:.95},{fx:'slash',fxs:[{a:'back',k:2.4}]}),
 E('oco','Cavaleiro Oco','tanque','luz',{b:'big',head:'helm',skin:'#111',main:'#8d8fa6',sec:'#3b3a55',trim:'#d9d6f0',top:'plate',sh:'spike',cape:'#3b3a55',plume:'#6a64a0',R:'greatsword',hollow:'#b9b4ff',atk:'slash',ult:'leap',idle:'heavy'},{k:1.05},{fx:'shield',fxs:[{a:'me',sh:4},{a:'around',r:9,st:['taunt',3]}]}),
 // Chefes de mundo
 E('raizgor','Raizgor, o Bosque Faminto','tanque','terra',{b:'big',s:1.55,head:'bark',skin:'#5a3d24',main:'#4a3220',sec:'#3f6a2c',trim:'#b6e04a',top:'bark',sh:'tree',hat:'antlers',fist:1,crack:'#b6ff4a',eye:'#d6ff4a',atk:'punch',ult:'slam',idle:'heavy'},{k:1.2,a:'aoe',r:1.6},{fx:'thorns',fxs:[{a:'all',k:1}]},{boss:1,mech:'summon',minion:'broto'}),
 E('khepur','Khepur, o Rei-Escaravelho','tanque','fogo',{b:'big',s:1.5,head:'beetle',skin:'#1f5a5e',main:'#17646a',sec:'#d99a2a',trim:'#ffd35a',top:'plate',sh:'shell',shellback:'#17646a',cape:null,R:'staff',tip:'sun',gl:'#ffd35a',eye:'#ffb02a',atk:'slash',ult:'raise',idle:'heavy'},{k:1.15,a:'aoe',r:1.5},{fx:'tornado',fxs:[{a:'aoe',r:2.8,k:1.5,st:['slow',4,.3]}]},{boss:1,mech:'shell'}),
 E('ysgrim','Ysgrim, a Serpe do Gelo','mago','agua',{rig:'beast',s:1.9,main:'#bfe2f2',sec:'#3d7fb0',trim:'#e9fbff',eye:'#2fe0ff',dragon:1,wings:1},{k:1.1,a:'aoe',r:1.6},{fx:'ice',fxs:[{a:'all',k:1.05,st:['slow',4,.3]}]},{boss:1,mech:'freeze',hpm:2}),
 E('magnar','Magnar, o Colosso','guerreiro','fogo',{b:'big',s:1.65,head:'rock',skin:'#3c3034',main:'#33292d',sec:'#5a3a34',trim:'#ff7a1a',top:'rock',sh:'rock',fist:1,crack:'#ff7a1a',eye:'#ffd23a',atk:'punch',ult:'slam',idle:'heavy'},{k:1.25,a:'aoe',r:1.8},{fx:'meteor',fxs:[{a:'aoe',r:3,k:1.7,st:['stun',1]}]},{boss:1,mech:'meteor',hpm:1.35}),
 E('semnome','O Sem-Nome','mago','trevas',{b:'n',s:1.6,head:'void',skin:'#1a1828',main:'#e9e6f5',sec:'#1f1c30',trim:'#c9b4ff',top:'robe',hat:'broken',cape:'#1f1c30',hair:'#e9e6f5',hs:'long',R:'scythe',gl:'#c9b4ff',eye:'#fff',moon:1,atk:'slash',ult:'raise',win:'raise',idle:'float'},{k:1.15,a:'aoe',r:1.6},{fx:'eclipse',fxs:[{a:'all',k:1.2,st:['defDn',4,.25]}]},{boss:1,mech:'void',hpm:2})
].map(e=>[e.id,e]));
export const NPC={ilena:{id:'ilena',n:'Oráculo Ilena',look:{f:1,skin:'#ecd3bd',main:'#f3ead6',sec:'#2f7f86',trim:'#e2b04a',hair:'#dfe3ea',hs:'long',hat:'veil',top:'robe',R:'staff',tip:'sun',gl:'#bff5ff',idle:'calm'}},
 elian:{id:'elian',n:'Elian',look:{skin:'#e2b48e',main:'#f3ead6',sec:'#5a5488',trim:'#e2b04a',hair:'#dfe3ea',hs:'long',top:'robe',idle:'calm'}}};
export const defOf=id=>HERO[id]||ENEMIES[id]||NPC[id];

// ---------------- Texto automático das habilidades (sempre fiel aos números reais)
const ST={stun:'atordoa',freeze:'congela',burn:'queima',poison:'envenena',slow:'deixa lento',silence:'silencia',taunt:'provoca',defDn:'reduz a defesa',atkUp:'aumenta o ataque',defUp:'aumenta a defesa',haste:'acelera',hot:'regenera'};
const TG={one:'o alvo',aoe:'uma área em torno do alvo',around:'os inimigos ao redor',all:'todos os inimigos',low:'o inimigo mais ferido',back:'o inimigo mais distante',rand:'inimigos aleatórios',allies:'todos os aliados',ally:'o aliado mais ferido',me:'si mesmo',line:'todos em linha reta'};
const pc=v=>Math.round(v*100)+'%';
export function describe(fxs,mul=1){return fxs.map(f=>{const o=[];
 if(f.k)o.push(`causa ${f.n?f.n+'× ':''}${pc(f.k*mul)} do ATQ em ${TG[f.a]}`);
 if(f.heal)o.push(`cura ${pc(f.heal*mul)} do ATQ em ${TG[f.a]}`);
 if(f.sh)o.push(`dá escudo de ${pc(f.sh*mul)} do ATQ a ${TG[f.a]}`);
 if(f.kb)o.push('derruba');
 if(f.en)o.push(`dá ${f.en} de energia a ${TG[f.a]}`);
 if(f.st){const [s,d,v]=f.st;o.push(`${ST[s]}${v?' ('+pc(v)+(s=='burn'||s=='poison'||s=='hot'?' do ATQ/s':'')+')':''} por ${String(d).replace('.',',')}s${o.length?'':' '+TG[f.a]}`)}
 return o.join(' e ')}).join('; ').replace(/\bem (os?) /g,'n$1 ').replace(/ a (os?) /g,' a$1 ').replace(/^./,c=>c.toUpperCase())+'.'}
const SN={atk:'ataque',hp:'vida',def:'defesa',spd:'velocidade de ataque',crit:'chance crítica'};
export function descPas(p){const v=pc(p.v);return{stat:`+${v} de ${SN[p.s]}.`,lowAtk:`Até +${v} de dano conforme perde vida.`,regen:`Regenera ${(p.v*100).toFixed(1).replace('.',',')}% da vida por segundo.`,startEn:`Começa a batalha com ${p.v} de energia.`,healUp:`+${v} de cura.`,thorns:`Devolve ${v} do dano recebido.`,execute:`+${v} de dano contra alvos abaixo de 40% de vida.`,revive:`Uma vez por batalha, volta com ${v} da vida.`,auraSpd:`Equipe ganha +${v} de velocidade de ataque.`,auraDef:`Equipe ganha +${v} de defesa.`,auraRegen:`Equipe regenera ${(p.v*100).toFixed(1).replace('.',',')}% da vida por segundo.`,dot:`Venenos e queimaduras causam +${v}.`,startSh:`Começa com escudo de ${v} da vida.`,vamp:`Recupera ${v} do dano causado.`,killEn:`Ganha ${p.v} de energia extra ao derrotar um inimigo.`,killHeal:`Cura ${v} da vida ao derrotar um inimigo.`}[p.p]}

// Heróis com modelo do Meshy (arquivos em js/m/<id>.js e .webp). Os demais usam o modelo montado pelo jogo.
export const MESHY=HEROES.map(h=>h.id);
export const CENARIO=['x_castelo','x_fonte','x_estatua','x_mercado','x_guilda2','x_torre2','x_arvore2','x_dirigivel','x_farol','x_arvore','x_arena','x_torre','x_loja','x_guilda','x_baleia'];

// glifo de cada habilidade (imagens ui/h-*.webp)
export const glifo=l=>{const t=l.map(f=>f.st?.[0]).filter(Boolean),a=l.map(f=>f.a),h=(...x)=>x.some(k=>t.includes(k));return l.some(f=>f.heal)||h('hot')?'cura':h('burn')?'chama':h('freeze','slow')?'gelo':h('poison')?'veneno':l.some(f=>f.sh)||h('defUp','taunt')?'escudo':h('haste','atkUp')?'subir':h('stun','silence')?'raio':a.includes('line')?'linha':a.some(x=>['aoe','around','all','rand'].includes(x))?'area':'golpe'};
export const glifoP=p=>p.p=='stat'?{atk:'golpe',hp:'coracao',def:'escudo',crit:'olho',spd:'linha'}[p.s]||'subir':{lowAtk:'chama',regen:'coracao',startEn:'raio',healUp:'cura',thorns:'escudo',execute:'olho',revive:'coracao',auraSpd:'subir',auraDef:'escudo',auraRegen:'cura',dot:'veneno',startSh:'escudo',vamp:'coracao',killEn:'raio',killHeal:'cura'}[p.p]||'subir';
