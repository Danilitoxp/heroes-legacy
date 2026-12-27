// DADOS: 5 mundos x 10 capítulos x 5 fases = 250 fases, chefes e cenas.
export const WORLDS=[
 {id:'bosque',n:'Bosque de Lumária',el:'terra',foes:['broto','lobomusgo','casca','fatuo'],boss:'raizgor',
  d:'Onde as folhas sussurravam nomes. Agora só sussurram.',
  ch:['A Chama Vacila','Trilha dos Nomes','O Moinho Calado','Cartas em Branco','Clareira Partida','Lobos de Musgo','Sob as Raízes','O Primeiro Selo','Coração Oco','Bosque Faminto']},
 {id:'dunas',n:'Dunas de Ocar',el:'fogo',foes:['escorpim','saqueador','enfaixado','djinn'],boss:'khepur',
  d:'Uma cidade se enterrou para não ser lembrada.',
  ch:['Areia e Sede','A Encapuzada','Mercado Sem Vozes','O Portão de Bruna','Tempestade de Vidro','Rainhas de Pó','Labirinto Soterrado','O Segundo Selo','Câmara Dourada','O Rei-Escaravelho']},
 {id:'nevaria',n:'Fiorde de Nevária',el:'agua',foes:['gelatina','loboglacial','naufrago','floco'],boss:'ysgrim',
  d:'O gelo guarda tudo. Inclusive o que mentiram a você.',
  ch:['Mar de Cacos','Velas Congeladas','A Caçadora','Ecos no Gelo','Aldeia Suspensa','Ponte dos Uivos','A Galeria Azul','O Terceiro Selo','O Rosto Apagado','A Serpe do Gelo']},
 {id:'caldeira',n:'Caldeira de Ignar',el:'fogo',foes:['salamandra','ferreiro','brasa','diabrete'],boss:'magnar',
  d:'Aqui foram forjados os selos. Aqui alguém se arrependeu.',
  ch:['Rio de Brasa','Os Sinos da Forja','Correntes Velhas','O Mestre Vulkar','Fornalha Negra','A Sexta Bigorna','Confissão','O Quarto Selo','Montanha Desperta','O Colosso']},
 {id:'cidadela',n:'Cidadela do Silêncio',el:'trevas',foes:['eco','olho','cao','oco'],boss:'semnome',
  d:'No centro do esquecimento, alguém ainda espera.',
  ch:['Escada Sem Som','Ruas ao Avesso','O Jardim Cinzento','Mil Portas','Sala dos Retratos','Cavaleiros Ocos','O Irmão','O Último Selo','Trono Vazio','O Nome']}
];
const S=(...l)=>l.map(([w,t])=>({w,t}));
// chave: mundo-capítulo (0-based), exibida antes da 1ª fase do capítulo. 'fim-m' = depois do chefe do mundo.
export const SCENES={
'0-0':S(['kaena','O Farol da Memória tremeu esta noite. Em cem anos, a chama nunca tinha piscado.'],['ilena','E em cem anos ninguém tinha esquecido o próprio nome, Guardiã. Hoje foram dezessete, só na aldeia.'],['grumo','Soldado Grumo se apresentando. Eu lembro do meu nome. É Grumo.'],['ilena','O Silêncio está vazando. Alguém quebrou o primeiro selo. Vão ao Bosque de Lumária antes que ele aprenda os seus.']),
'0-3':S(['pipa','Quarenta cartas na bolsa e todas em branco! Eu mesma vi escreverem!'],['kaena','A tinta não sumiu, Pipa. O que sumiu foi a lembrança de quem escreveu.'],['pipa','Então entrego do mesmo jeito. Alguém precisa bater na porta.']),
'0-7':S(['kaena','O selo está partido. Corte limpo, uma lâmina só.'],['vesper','Bonito, não é? Levei três noites.'],['kaena','Você! Tem ideia do que soltou?'],['vesper','Tenho. E você, tem ideia do que está prendendo?']),
'0-9':S(['grumo','Senhora, a floresta está olhando para nós.'],['kaena','Raizgor. Ele guardava este bosque. Esqueceu o que era e só sobrou a fome.'],['grumo','Então vamos lembrar por ele. Com firmeza.']),
'fim-0':S(['raizgor','...sombra... ninho... criança dormindo... eu... guardava...'],['kaena','Guardava, sim. Pode descansar, velho amigo.'],['ilena','Selo restaurado. Mas a mulher de preto fugiu para Ocar. Não a escutem. Ela mente.']),
'1-1':S(['vesper','Ainda me seguindo? Vocês têm pés teimosos.'],['kaena','E você tem uma dívida com dezessete pessoas sem nome.'],['vesper','Cada selo que você fecha aperta uma corrente. Pergunte ao seu Oráculo quem está na outra ponta.']),
'1-3':S(['bruna','Alto lá. Este portão está fechado há trinta anos e eu com ele.'],['kaena','Bruna Rochedo? As canções dizem que você salvou Ocar.'],['bruna','Salvei. Depois eles esqueceram quem eu era. E eu continuei aqui, vai que lembram.']),
'1-7':S(['lume','Esta cidade não caiu, minha filha. Ela se enterrou.'],['kaena','Por que alguém faria isso?'],['lume','Vergonha. Está nas paredes: "aqui assinamos". Assinaram o quê, eu já não consigo ler.']),
'1-9':S(['khepur','VOLTEM. O QUE ESTÁ ENTERRADO FOI ENTERRADO POR AMOR.'],['kaena','Amor não precisa de cadeado.'],['khepur','ESTE PRECISOU.']),
'fim-1':S(['khepur','Éramos seis cidades... seis assinaturas... condenamos um só...'],['kaena','Seis? Todos os livros falam em cinco.'],['ilena','Delírio de um rei morto. Sigam para o norte, depressa.'],['grumo','A Oráculo respondeu rápido demais. Anotei.']),
'2-2':S(['selka','Mais um passo e você vira estátua.'],['kaena','Procuramos o terceiro selo.'],['selka','Todos procuram algo aqui. O gelo de Nevária guarda lembranças. Cuidado com as que não são suas.']),
'2-6':S(['mirela','Vejam! A parede mostra a fundação do Farol.'],['kaena','Um, dois, três... seis fundadores. E o rosto do sexto foi raspado.'],['mirela','Ao lado dele, de mãos dadas... Kaena, aquela é Ilena.']),
'2-8':S(['vesper','Agora você viu. Eu tentei contar, mas ninguém escuta quem veste preto.'],['kaena','O Silêncio não é um monstro. É uma pessoa.'],['vesper','Era. Faz cem anos que ele chora lá dentro. Eu só fui a primeira a ouvir.']),
'2-9':S(['ysgrim','EU GUARDO O QUE ELA PEDIU QUE NINGUÉM VISSE.'],['selka','Essa serpe levou minha irmã. A flecha é minha, Kaena.'],['kaena','Então mire bem. Nós seguramos o resto.']),
'fim-2':S(['ysgrim','Ela pediu... chorando... "apague o rosto dele"...'],['kaena','Oráculo. Chega. Quem é o sexto?'],['ilena','...Encontrem-me na Caldeira de Ignar. Onde tudo foi forjado. Eu conto lá.']),
'3-3':S(['vulkar','Reconheço esse olhar. É de quem descobriu.'],['kaena','Você forjou os selos, Vulkar.'],['vulkar','Seis. Cinco para o mundo ver e um para o pescoço de um rapaz. Não durmo desde então.']),
'3-6':S(['ilena','O Silêncio era um buraco no mundo, engolia tudo. Precisava de alguém que o segurasse por dentro.'],['ilena','Ele se ofereceu. Meu irmão. Vinte anos, e fazia piada a caminho.'],['kaena','E por que apagar o nome dele?'],['ilena','Porque se alguém lembrasse, tentaria salvá-lo. Eu tentaria. E o mundo acabaria.']),
'3-7':S(['vesper','Então não fechamos o quarto selo.'],['kaena','Fechamos. Se ele se partir agora, o Silêncio cai sobre as aldeias. Depois entramos e o tiramos de lá.'],['vesper','Entrar no Silêncio. Gostei de você, Guardiã. Vai morrer, mas gostei.']),
'3-9':S(['vulkar','Magnar foi minha primeira obra. Não me obedece mais.'],['cacareco','PRIMO?'],['kaena','Todos em posição. A montanha está de pé.']),
'fim-3':S(['vulkar','Tome. O sexto martelo. O que ele prendeu, ele solta.'],['ilena','Eu vou com vocês. Cem anos atrasada, mas vou.'],['kaena','Você ainda lembra o nome dele?'],['ilena','Não. Foi esse o preço.']),
'4-0':S(['kaena','Não ouço meus passos.'],['lume','Fale sempre que puder, minha filha. Aqui, o que não é dito some.'],['grumo','Eu sou Grumo. Aquela é Kaena. O céu é azul. Continuo?'],['kaena','Continue, soldado. Por favor.']),
'4-4':S(['mirela','São retratos de todo mundo que foi esquecido. Ele guardou cada um.'],['kaena','O Silêncio não estava roubando nomes...'],['vesper','Ele estava juntando. Um homem sozinho no escuro, colecionando gente para não ficar louco.']),
'4-6':S(['ilena','Irmão! Sou eu!'],['semnome','NÃO TENHO IRMÃ. NÃO TENHO ROSTO. TENHO SÓ O QUE VOCÊS JOGARAM FORA.'],['ilena','Eu tenho cem anos de desculpas. Deixe-me chegar perto.']),
'4-9':S(['semnome','VIERAM ME APAGAR DE NOVO.'],['kaena','Viemos lembrar. Mas para isso você vai ter que parar de lutar.'],['semnome','EU NÃO SEI MAIS COMO.'],['kaena','Então a gente ensina. Heróis, comigo!']),
'fim-4':S(['semnome','Por que... vocês não vão embora?'],['pipa','Porque tenho uma carta! A única da bolsa que nunca ficou em branco. Não tem remetente. Diz: "Para Elian, quando ele voltar para casa".'],['ilena','Minha letra. Escrevi antes de esquecer. Elian. O nome dele é Elian!'],['elian','...Elian. É. Eu fazia piadas.'],['kaena','Bem-vindo de volta. O Farol tem lugar para mais um.'],['vesper','E o buraco no mundo, que ele segurava? Quem segura agora?'],['kaena','Todos nós. É para isso que serve um legado.'])
};
const rnd=s=>{let a=s*7919+13;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const STAGES=250;
export const stageName=g=>`${(g/50|0)+1}-${(g%50/5|0)+1}-${g%5+1}`;
export const enemyLv=g=>Math.max(1,Math.round(1+g*.3));
// Multiplicadores de dificuldade por fase
export function foeMul(g){const s=(.4+Math.min(1,g/40)*.55+Math.max(0,g-30)*.0072)*(1+Math.min(.16,Math.max(0,g-20)*.0008));return{hp:s*1.0,atk:s*.9,def:.8}}
export function stage(g){
 const w=WORLDS[g/50|0],ci=g%50/5|0,f=g%5,r=rnd(g+1),lv=enemyLv(g),[a,b,c,d]=w.foes;
 const boss=f==4,world=boss&&ci==9,elite=f==2;
 const n=g<2?2:g<6?3:Math.min(5,3+(r()*1.6|0)+(g>100?1:0));
 const pick=()=>{const q=r();return q<.32?a:q<.58?b:q<.78?c:d};
 const team=k=>{const t=Array.from({length:k},pick);if(!t.some(x=>x==a||x==c))t[0]=c;return t.map(id=>({id,lv}))};
 const waves=[team(n)];
 if(g>=3)waves.push(team(Math.min(5,n)));
 if(boss)waves[waves.length-1]=[...team(world?2:2),world?{id:w.boss,lv,boss:1}:{id:w.foes[ci%4],lv,boss:.55,mech:['summon','shell','freeze','meteor','void'][g/50|0],minion:w.foes[0]}];
 else if(elite)waves[waves.length-1][0].elite=1;
 const m=foeMul(g);
 return{g,world:g/50|0,w,ci,f,boss,isWorldBoss:world,lv,waves,mul:m,name:stageName(g),title:w.ch[ci],
  rew:{gold:220+g*26+(boss?300+g*20:0),tomes:4+g*.16+(boss?4:0)|0,ess:(boss?4+g*.06:f==2?2+g*.03:0)|0,ref:1+g*.03|0,xp:12+g*.5|0},
  first:{gems:boss?(world?300:80):20,tickets:world?5:boss?1:0}};
}
