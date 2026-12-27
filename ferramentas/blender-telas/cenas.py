from foto import *;from itens import asa
R=np.random.RandomState(3)
def arvore(B,x,z,h=1,c=('#3f7a34','#5a9a3e','#7fbb4a')):
    B.tubo('root',[(x,0,z),(x+.02,.35*h,z),(x,.7*h,z)],[.07*h,.05*h,.03*h],'#6a4426')
    for i in range(3):B.torno('root',[(.001,.42),(.2,.16),(.32,0),(.001,.02)],c[i],(x,(.35+.27*i)*h,z),(0,i,0),9,h*(1-.2*i),plano=0)
def pinho(B,x,z,h):arvore(B,x,z,h,('#2f6a4a','#3f8558','#5aa56a'))
def pedras(B,L,c='#8a8f9a'):
    for x,z,r in L:B.pedra('root',(x,r*.4,z),(r,r*.8,r),c,(x*3,z*5,1))
def chao(B,rx,rz,c,c2,h=.35):
    B.torno('root',[(1,0),(1.03,-.06),(.86,-h),(.4,-h*1.7),(.001,-h*2)],lambda P:np.where((P[:,1:2]>-.05),hx(c)*(.9+.2*ruido(P,2.5))[:,None],hx(c2)*(.8+.4*ruido(P,4))[:,None]),(0,0,0),n=26,e=(rx,1,rz))
def bandeira(B,x,y,z,h,c,c2=OU,s=1,w=.34):
    B.tubo('root',[(x,y,z),(x,y+h,z)],[.022,.018],'#7a5230');B.esf('root',(x,y+h+.02,z),(.04,.04,.04),c2);B.placa('root',[(0,0),(s*w,-.03),(s*w*.72,-.13),(s*w,-.24),(0,-.26)][::s],.018,c,(x,y+h-.02,z),(0,.15,0),bev=0,curva=.6)
def moeda(B,x,y,z,ro=(0,0,0),e=1):B.torno('root',[(.001,.02),(.085,.02),(.1,.03),(.105,0),(.1,-.03),(.001,-.03)],OU,(x,y,z),ro,14,e,);B.parts[-1]['met']=1
def bau(B,x,y,z,e=1,c='#9a5a2c',m=OU,ab=0,ry=0,brilho=1):
    n=len(B.parts);M=lambda p:p;B.bloco('root',(0,.2,0),(.4,.2,.26),.04,c);[B.bloco('root',(s*.25,.2,0),(.045,.215,.275),.02,m) for s in(1,-1)];B.bloco('root',(0,.38,0),(.42,.035,.28),.015,m);k=len(B.parts)
    B.torno('root',[(.27,-.4),(.27,.4)],c,(0,0,0),(0,0,pi/2),20);B.parts[-1]['P'][:,1]=np.maximum(B.parts[-1]['P'][:,1],0);[B.torno('root',[(.285,-.045),(.285,.045)],m,(s*.25,0,0),(0,0,pi/2),20) for s in(1,-1)]
    for g in B.parts[-2:]:g['P'][:,1]=np.maximum(g['P'][:,1],0)
    B.bloco('root',(0,.02,.28),(.075,.09,.03),.02,m);B.esf('root',(0,.02,.315),(.035,.035,.02),'#ff5a4a')
    q=rot((-ab,0,0))
    for g in B.parts[k:]:g['P']=((g['P']+V(0,0,.26))@q.T+V(0,.41,-.26)).astype('f4');g['N']=(g['N']@q.T).astype('f4')
    if ab:
        B.esf('root',(0,.38,0),(.36,.1,.22),'#ffd84a',glow=1);[moeda(B,-.26+.13*(i%5)+.02*i%.1,.43+.03*(i//5),-.1+.1*(i%3),(R.rand()*.8,0,R.rand()*.8-.4)) for i in range(11)]
    q=rot((0,ry,0))
    for g in B.parts[n:]:
        g['P']=((g['P']*e)@q.T+V(x,y,z)).astype('f4');g['N']=(g['N']@q.T).astype('f4')
# ================= cartões das expedições (com céu)
def ex0():# patrulha: farol e trilha
    B=novo();chao(B,2.6,1.7,'#6aa84a','#8a6a44');[B.esf('root',(x,.05,z),(.2+.03*(k%2),.05,.13),'#d8bf8a') for k,(x,z) in enumerate(((.0,1.55),(.16,1.22),(.02,.92),(-.18,.62),(-.08,.32),(.14,.06),(.3,-.2),(.45,-.42)))]
    B.torno('root',[(.3,0),(.27,.1),(.2,1.0),(.25,1.04),(.25,1.1),(.001,1.1)],lambda P:np.where(((P[:,1]*3.2)%1<.5)[:,None],hx('#f4ead6'),hx('#d8553a')),(1.0,0,-.5),n=20);B.torno('root',[(.13,1.1),(.13,1.32)],'#ffe27a',(1,0,-.5),glow=1);B.torno('root',[(.23,1.3),(.2,1.36),(.001,1.6)],'#a83a2a',(1,0,-.5));B.esf('root',(1,1.2,-.5),(.3,.2,.3),'#fff0a0',glow=1) if 0 else 0
    [pinho(B,x,z,h) for x,z,h in((-1.7,-.7,1.3),(-1.25,-1.0,1.6),(-.8,-.8,1.1),(1.8,-.5,1.2),(-1.9,.1,.9),(1.9,.3,.8))];pedras(B,((-.9,.6,.18),(.9,.8,.13),(1.5,.6,.2),(-1.4,.7,.12)));bandeira(B,-.35,0,.35,.85,'#2f8fc8');bandeira(B,.7,0,.75,.7,'#2f8fc8',s=-1)
    [B.folha('root',(x,.0,z),(R.rand()-.5,1,.2),.16,.03,'#8fd050') for x,z in R.rand(40,2)*V(4,2.2)-V(2,1.0)];foto([B],'ex0',560,300,(0,.55,-.1),9.2,.0,.24,fundo=('#6fb8e8','#cdeaf6','#e8f4d0'),linha=2,amostras=32,q=82)
def ex1():# escolta: caravana no desfiladeiro
    B=novo();chao(B,2.7,1.7,'#e0b468','#a8703a')
    for x,z,h in((-1.9,-.9,1.7),(-1.2,-1.25,1.2),(1.7,-1.0,1.5),(2.2,-.4,1.0),(1.1,-1.3,.9)):B.torno('root',[(.42,0),(.36,h*.3),(.38,h*.55),(.3,h*.8),(.32,h),(.001,h*1.02)],lambda P:mx('#c8743a','#eab070',((P[:,1:2]*3.5)%1>.5)*1.),(x,0,z),(0,x,0),9)
    B.bloco('root',(.1,.42,.1),(.62,.16,.34),.04,'#9a5a2c');B.torno('root',[(.36,-.62),(.38,0),(.36,.62)],lambda P:np.where(((np.abs(P[:,0])*4.5)%1<.5)[:,None],hx('#f4e6c8'),hx('#d8453a')),(.1,.56,.1),(0,0,pi/2),18);B.parts[-1]['P'][:,1]=np.maximum(B.parts[-1]['P'][:,1],.56)
    for s in(1,-1):
        for x in(-.32,.52):B.aro('root',(x,.25,.1+s*.38),.21,.045,'#6a3f22',(pi/2,0,0),n=18);[B.tubo('root',[(x,.25,.1+s*.38),(x+.2*cos(i*pi/3),.25+.2*sin(i*pi/3),.1+s*.38)],[.02,.02],'#c98a4a',n=5) for i in range(6)];B.esf('root',(x,.25,.1+s*.42),(.05,.05,.04),OU)
    # camelo
    C=novo(tris=1800,vox=80);C.el('root',(-1.05,.62,.15),(.3,.2,.17),'#d8a05a').el('root',(-1.05,.8,.15),(.13,.14,.12),'#c88a48').cad('root',[(-1.3,.65,.15),(-1.45,.72,.15),(-1.5,1.0,.15)],[.1,.075,.07],'#d8a05a').el('root',(-1.6,1.05,.15),(.13,.075,.07),'#d8a05a');[C.cap('root',(-1.05+x,.55,.15+z),(-1.05+x,.05,.15+z),.06,.045,'#c88a48') for x in(-.2,.2) for z in(-.09,.09)];pronto(C);C.bloco('root',(-1.05,.84,.15),(.16,.05,.2),.03,'#b03a5a');C.esf('root',(-1.68,1.08,.22),(.02,.02,.02),'#1a1218')
    B.tubo('root',[(-.5,.45,.12),(-.8,.6,.14)],[.02,.02],'#6a3f22');bau(B,.95,0,.6,.7,ry=-.4);pedras(B,((-1.7,.8,.16),(1.7,.7,.22),(1.4,1.0,.12)),'#c88a58')
    for x,z,h in((-2.1,.4,.8),(1.95,.2,.7)):B.tubo('root',[(x,0,z),(x,h,z)],[.1,.09],'#4f9a4a');[B.tubo('root',[(x,h*.4,z),(x+s*.2,h*.45,z),(x+s*.2,h*.75,z)],[.06,.06,.05],'#5fae55') for s in(1,-1)]
    foto([B,C],'ex1',560,300,(-.1,.55,0),9.0,-.05,.22,fundo=('#f0a860','#fbdc9a','#f6e4b8'),linha=2,amostras=32,q=82)
def ex2():# ruínas: templo tomado pelo bosque, com cristal
    B=novo();chao(B,2.7,1.7,'#4a7a5a','#4a4a6a');pe='#9a9cb8';pt=lambda P:hx(pe)*(.78+.4*ruido(P,5))[:,None]
    for i in range(4):B.bloco('root',(0,.06+.12*i,-.3-.1*i),(1.25-.12*i,.06,.75-.12*i),.02,pt)
    for i,x in enumerate((-.95,-.5,.5,.95)):
        h=1.15 if i!=3 else .6;B.torno('root',[(.13,0),(.13,.06),(.095,.09),(.085,h),(.13,h+.05),(.13,h+.1),(.001,h+.1)],pt,(x*.85,.45,-.35),n=12)
    B.placa('root',[(-1.0,0),(.62,0),(.55,.16),(-.1,.5),(-1.0,.16)],.5,pt,(-.0,1.7,-.4),bev=.03);cristal(B,'root',(0,.6,-.35),(0,1,0),.75,.17,'#6a4ae0','#e0d0ff',glow=1);cristal(B,'root',(.2,.55,-.3),(.3,1,0),.4,.09,'#6a4ae0','#e0d0ff',glow=1);cristal(B,'root',(-.18,.55,-.28),(-.35,1,.1),.36,.08,'#6a4ae0','#e0d0ff',glow=1)
    B.torno('root',[(.13,-.4),(.12,.4)],pt,(1.35,.13,.55),(0,.5,pi/2),12);B.bloco('root',(-1.4,.14,.6),(.24,.14,.18),.03,pt,(0,.5,.15));[B.tubo('root',[(x,1.75,-.12),(x+.05,1.4,-.08),(x-.04,1.05+.1*i,-.1)],[.03,.025,.005],'#5a9a4a') for i,x in enumerate((-.8,-.55,-.2,.3))]
    [pinho(B,x,z,h) for x,z,h in((-2.0,-.6,1.5),(2.0,-.7,1.6),(1.6,-1.1,1.2),(-1.6,-1.1,1.3))];[B.folha('root',(x,0,z),(R.rand()-.5,1,.2),.18,.035,'#6ab86a') for x,z in R.rand(40,2)*V(4.2,2.2)-V(2.1,.9)];[B.esf('root',(x,y,z),(.03,.03,.03),'#d8ffb0',glow=1,n=1) for x,y,z in R.rand(14,3)*V(4,1.4,1.6)-V(2,-.3,.6)]
    foto([B],'ex2',560,300,(0,.85,0),9.2,.12,.2,fundo=('#2a2458','#6a4a9a','#b07ab0'),linha=2,amostras=32,q=82,sol=2.6,ceu=.8)
# ================= portais das masmorras
def portal(n,c,c2,f):
    B=novo();pt=lambda P:hx(c)*(.8+.35*ruido(P,4))[:,None]
    for i in range(3):B.bloco('root',(0,.05+.1*i,.25-.12*i),(.95-.1*i,.05,.4-.06*i),.02,pt)
    for s in(1,-1):
        for i in range(5):B.bloco('root',(s*(.72+.01*(i%2)),.42+.24*i,0),(.17-.015*(i%2),.118,.2),.03,pt)
    for i in range(7):a=-pi/2+(i+.5)*pi/7;B.placa('root',[(-.17,.62),(.17,.62),(.22,.92),(-.22,.92)],.4,pt,(0,1.5,0),(0,0,-a),bev=.03)
    B.placa('root',[(-.56,-1.2)]+[(-.6*cos(i*pi/12),.0+.6*sin(i*pi/12)) for i in range(13)]+[(.56,-1.2)],.05,c2,(0,1.5,-.12),bev=0,glow=1);f(B);foto([B],n,300,360,(0,1.18,0),6.2,-.32,.13,fov=26,amostras=28,q=84)
def mo():
    def f(B):
        bau(B,0,.3,.28,1.15,ab=1.2);[moeda(B,x,.33+.02*i%.1,.45+.12*(i%2),(R.rand()*.5,0,R.rand()*.5),1.3) for i,x in enumerate(np.linspace(-.75,.75,11))];[B.esf('root',(s*.72,1.72,.2),(.13,.13,.1),OU) for s in(1,-1)];B.placa('root',[(-.2,0),(-.24,.2),(-.1,.1),(0,.28),(.1,.1),(.24,.2),(.2,0)],.08,OU,(0,2.36,.08));B.parts[-1]['met']=1
    portal('ma-ouro','#a8794a','#ffd24a',f)
def mt():
    def f(B):
        for i,(x,y,z,ry) in enumerate(((-.62,.36,.42,.3),(-.6,.47,.42,-.1),(-.63,.58,.4,.4),(.6,.36,.45,-.3),(.62,.47,.43,.1))):B.bloco('root',(x,y,z),(.2,.05,.15),.02,['#c8453a','#3f7ac8','#4aa85a','#8a4ac0','#e0a03a'][i],(0,ry,0));B.bloco('root',(x,y,z+.012),(.185,.035,.15),.005,'#fff4d8',(0,ry,0))
        for s in(1,-1):B.placa('root',[(0,0),(s*.34,.05),(s*.34,.5),(0,.44)][::s],.05,'#fff4d8',(0,.95,.12),(-.25,-s*.35,0),curva=.3);B.placa('root',[(0,-.03),(s*.37,.02),(s*.37,.53),(0,.47)][::s],.04,'#3f7ac8',(0,.95,.07),(-.25,-s*.35,0),curva=.3);asa(B,s*.42,1.2,.02,s,'#ffffff',4,.8)
        [B.esf('root',(sin(i*2.4)*.45,1.0+.09*i,.1),(.035,.035,.035),'#d8f4ff',glow=1,n=1) for i in range(10)]
    portal('ma-tomo','#6a72b8','#7ad0ff',f)
def me():
    def f(B):
        for i,(x,z,d,h,r) in enumerate(((0,.1,0,1.0,.2),(-.28,.18,-.35,.7,.14),(.3,.18,.4,.75,.15),(-.62,.42,-.3,.5,.11),(.64,.42,.35,.55,.12),(.12,.36,.1,.4,.1))):cristal(B,'root',(x,.3,z),(d,1,.05),h,r,'#1fb0a0','#d8fff4',glow=1 if i<3 else 0)
        [cristal(B,'root',(s*.75,1.7+.1*i,.1),(s*.7,1,0),.35,.08,'#3fd0b8','#eafff8') for s in(1,-1) for i in(0,2)];B.torno('root',[(.001,.36),(.08,.17),(.13,.02),(.09,-.1),(.001,-.14)],'#5ff0d8',(0,2.52,.1),n=14)
    portal('ma-ess','#5a7a80','#5ff0d0',f)
# ================= ícones de missão
def base_ic(B,c='#6a4426'):B.torno('root',[(.55,0),(.6,.05),(.55,.12),(.001,.12)],c,(0,-.12,0),n=24);B.aro('root',(0,-.05,0),.58,.035,OU);B.parts[-1]['met']=1
def ic_(n,f,al=(0,.45,0),d=3.6,az=-.35,el=.22):B=novo();f(B);foto([B],n,160,160,al,d,az,el,amostras=22,q=86)
def trofeu(B):
    base_ic(B,'#8a3a2a');n=len(B.parts);B.torno('root',[(.2,0),(.2,.06),(.07,.1),(.06,.28),(.12,.32),(.34,.5),(.4,.85),(.36,.87),(.3,.55),(.001,.45)],OU,n=24);[B.tubo('root',[(s*.36,.8,0),(s*.6,.78,0),(s*.56,.55,0),(s*.28,.45,0)],[.04,.04,.04,.04],OU) for s in(1,-1)];met(B,n);cristal(B,'root',(0,.55,.36),(0,1,0),.2,.07,'#ff5a4a','#ffffff')
def fonte(B):base_ic(B,'#5a6a9a');B.torno('root',[(.45,0),(.5,.2),(.44,.22),(.4,.1),(.001,.1)],'#b8c4d8',n=22);B.torno('root',[(.4,.16),(.001,.17)],'#5fd0ff',glow=1);n=0;B.placa('root',[(0,.5)]+[((.5 if i%2==0 else .21)*sin(i*pi/5),(.5 if i%2==0 else .21)*cos(i*pi/5)) for i in range(1,10)],.16,'#ffd24a',(0,.75,0),bev=.05);B.parts[-1]['met']=1
def livro(B):
    base_ic(B)
    for s in(1,-1):B.placa('root',[(0,0),(s*.45,.04),(s*.45,.62),(0,.55)][::s],.06,'#3f6ac8',(0,.05,.0),(-.2,-s*.4,0));B.placa('root',[(0,.03),(s*.41,.07),(s*.41,.59),(0,.52)][::s],.07,'#fff4d8',(0,.05,.03),(-.2,-s*.4,0))
    B.placa('root',[(-.08,0),(.08,0),(.08,.25),(.2,.25),(0,.52),(-.2,.25),(-.08,.25)],.1,'#6ad04a',(0,.45,.25),bev=.03)
def bigorna(B):base_ic(B);B.bloco('root',(0,.14,0),(.28,.12,.2),.03,'#5a6472');B.bloco('root',(0,.32,0),(.16,.1,.13),.03,'#5a6472');B.bloco('root',(0,.5,0),(.36,.11,.2),.04,'#7a8696');B.torno('root',[(.13,0),(.001,.34)],'#7a8696',(-.34,.52,0),(0,0,pi/2),12);cristal(B,'root',(.08,.6,0),(.1,1,0),.42,.13,'#ff8a2a','#fff0a0',glow=1);[B.esf('root',(sin(i*2)*.4,.8+.05*i,cos(i*2)*.2),(.03,.03,.03),'#ffd24a',glow=1,n=1) for i in range(7)]
def louro(B):
    base_ic(B,'#7a2a3a');pl=lambda s:[B.folha('root',(s*.44*sin(.25+i*.33),.52-.44*cos(.25+i*.33),0),(s*(sin(i*.33+1.0)),-cos(i*.33+1.0)+.0,.25),.26,.07,'#e8b83a','#fff0a0',cima=(0,0,1)) for i in range(8)];pl(1);pl(-1);B.placa('root',[(-.22,.2),(0,.3),(.22,.2),(.2,-.08),(0,-.26),(-.2,-.08)],.12,'#d8453a',(0,.52,0),bev=.03);B.placa('root',[(0,.13)]+[((.13 if i%2==0 else .055)*sin(i*pi/5),(.13 if i%2==0 else .055)*cos(i*pi/5)) for i in range(1,10)],.06,OU,(0,.53,.08));B.parts[-1]['met']=1
def energia(B):base_ic(B,'#3a4a7a');B.torno('root',[(.3,0),(.36,.1),(.36,.55),(.22,.68),(.22,.78)],'#6fb8e8',n=22);B.torno('root',[(.26,.74),(.27,.86),(.001,.87)],'#a8703a');B.placa('root',[(.08,.42),(-.2,-.02),(-.02,-.02),(-.1,-.36),(.2,.1),(.03,.1),(.14,.42)],.12,'#ffe24a',(0,.36,.36),bev=.02,glow=1)
def mapa(B):base_ic(B);B.placa('root',[(-.5,-.34),(-.17,-.26),(.17,-.36),(.5,-.28),(.5,.3),(.17,.22),(-.17,.32),(-.5,.24)],.05,'#f0dcaa',(0,.42,0),(-.3,0,0));B.tubo('root',[(-.35,.25,.13),(-.1,.45,.08),(.1,.35,.1),(.28,.55,.04)],[.025]*4,'#d8453a');bandeira(B,.26,.5,.06,.5,'#d8453a',s=-1)
def bustos(B):
    base_ic(B)
    for x,z,c,e in((-.3,-.08,'#3f8fe0',.8),(.3,-.08,'#4fae62',.8),(0,.14,'#f0a83a',1)):B.torno('root',[(.27,0),(.25,.16),(.12,.3),(.001,.32)],c,(x,0,z),n=16,e=e);B.esf('root',(x,.46*e,z),(.17*e,.18*e,.17*e),'#f0c89a')
def caveira(B):
    C=B;base_ic(B,'#3a2a5a');B.esf('root',(0,.48,0),(.36,.34,.32),'#f0ead8',n=3);B.bloco('root',(0,.2,.1),(.18,.1,.16),.05,'#f0ead8');[B.esf('root',(s*.14,.45,.27),(.1,.1,.08),'#2a1a2a') for s in(1,-1)];[B.esf('root',(s*.14,.45,.33),(.035,.035,.03),'#ff5a3a',glow=1) for s in(1,-1)];[B.bloco('root',((i-1.5)*.075,.16,.26),(.028,.05,.02),.01,'#ffffff') for i in range(4)];B.placa('root',[(-.28,0),(-.32,.26),(-.14,.12),(0,.34),(.14,.12),(.32,.26),(.28,0)],.1,OU,(0,.72,.08),curva=1);B.parts[-1]['met']=1
def estrela(B):base_ic(B,'#5a2a7a');[B.placa('root',[(0,r)]+[((r if i%2==0 else r*.45)*sin(i*pi/5),(r if i%2==0 else r*.45)*cos(i*pi/5)) for i in range(1,10)],.14,c,(x,y,z),bev=.05) for x,y,z,r,c in((0,.6,.1,.44,'#ffd24a'),(-.42,.3,-.05,.22,'#c86aff'),(.42,.3,-.05,.22,'#c86aff'))]
def mini(B):
    base_ic(B)
    for i in range(3):B.torno('root',[(.3-.05*i,0),(.27-.05*i,.26),(.32-.05*i,.28),(.32-.05*i,.33),(.001,.33)],['#8a86b8','#9c98cc','#aeb0de'][i],(0,.0+.3*i,0),n=14)
    B.torno('root',[(.24,0),(.001,.36)],'#5a3fa8',(0,.92,0),n=14);[B.bloco('root',(0,.15+.3*i,.27-.05*i),(.045,.07,.03),.02,'#ffe27a',glow=1) for i in range(3)]
def coisas():
    for n,f in dict(wins=trofeu,pulls=fonte,ups=livro,enh=bigorna,arena=louro,energy=energia,prog=mapa,col=bustos,bosses=caveira,evo=estrela,tower=mini).items():ic_('m-'+n,f,(0,.5 if n!='tower' else .6,0),3.7 if n!='tower' else 4.1)
    for n,c,m,ab in(('bau1','#a8622e','#c4d0dc',0),('bau2','#3a6ab8',OU,0),('bau3','#8a3ac0',OU,1.1)):B=novo();bau(B,0,0,0,1.2,c,m,ab);foto([B],n,220,200,(0,.38 if ab else .3,0),4.0,-.45,.3,amostras=28,q=86)
def ligas():
    for i,(a,b,m) in enumerate((('#a8703a','#6a4020','#c89a6a'),('#d8844a','#8a4420','#f0b080'),('#b8c8d8','#6a7c90','#f0f6fc'),('#f0b43a','#a8641a','#ffe08a'),('#4ad0d8','#1a7a90','#d8fcff'),('#c04ae0','#6a1a9c','#ffd24a'))):
        B=novo();P=[(-.42,.42),(0,.55),(.42,.42),(.4,-.05),(.24,-.38),(0,-.58),(-.24,-.38),(-.4,-.05)]
        if i>1:[B.folha('root',(s*.52*sin(.35+j*.36),.02-.62*cos(.35+j*.36),-.06),(s*sin(j*.36+1.1),-cos(j*.36+1.1),.1),.3,.085,m if i!=5 else OU,'#ffffff',cima=(0,0,1)) for s in(1,-1) for j in range(6)]
        if i>3:asa(B,.35,-.05,-.1,1,m,4,1.05);asa(B,-.35,-.05,-.1,-1,m,4,1.05)
        B.placa('root',P,.14,m,curva=.3,bev=.05);B.placa('root',[(x*.8,y*.8) for x,y in P],.13,a,(0,0,.05),curva=.3,bev=.03);B.placa('root',[(x*.62,y*.62) for x,y in P],.1,b,(0,0,.1),curva=.3,bev=.02);met(B,0)
        q=max(1,min(3,i));[B.placa('root',[(0,.15)]+[((.15 if k%2==0 else .065)*sin(k*pi/5),(.15 if k%2==0 else .065)*cos(k*pi/5)) for k in range(1,10)],.07,'#fff0a8' if i else '#e8d0a8',(((j-(q-1)/2)*.2),-.02+(.1 if q==3 and j==1 else 0),.17),bev=.02) for j in range(q)]
        if i>2:n=len(B.parts);B.placa('root',[(-.26,0),(-.3,.24),(-.13,.12),(0,.32),(.13,.12),(.3,.24),(.26,0)],.1,OU,(0,.5,.04));met(B,n);B.esf('root',(0,.6,.1),(.05,.05,.04),'#ff5a4a')
        foto([B],f'liga{i}',240,240,(0,.06,0),4.2 if i>3 else 3.7,-.25,.12,amostras=28,q=88)
# ================= cenários vivos (malha para o jogo)
PEd=lambda c,f=3.2:(lambda P:hx(c)*(.76+.42*ruido(P,f))[:,None]*np.where(((np.floor(P[:,1]/.32)%2)==0)[:,None],1,.93))
def tijolos(B,r0,r1,y0,h,n,c,j=.05):
    k=int(h/.32)
    for i in range(k):
        r=r0+(r1-r0)*i/k
        for q in range(n):
            if B.rnd.rand()<.32:a=(q+.5*(i%2))*2*pi/n;B.bloco('root',(sin(a)*r,y0+.16+.32*i,cos(a)*r),(r*pi/n*.86,.13,.05),.03,hx(c)*(1+B.rnd.uniform(-.16,.2)),(0,a,0),seg=1)
def torre():
    p,p2,ou,az='#8d8ac0','#6d69a6','#f0b84a','#4a3f9c'
    B=novo('c_torre_base');B.torno('root',[(2.9,0),(2.95,.15),(2.7,.2),(2.7,.42),(2.4,.46),(2.3,.6),(2.0,.7),(1.9,2.3),(2.1,2.4),(2.1,2.6),(.001,2.6)],PEd(p),n=36);tijolos(B,1.96,1.88,.7,1.6,22,p)
    B.placa('root',[(-.55,0),(-.55,1.0)]+[(-.55*cos(i*pi/10),1.0+.55*sin(i*pi/10)) for i in range(1,10)]+[(.55,1.0),(.55,0)],.25,ou,(0,.6,1.86),bev=.04);B.placa('root',[(-.42,0),(-.42,1.0)]+[(-.42*cos(i*pi/10),1.0+.42*sin(i*pi/10)) for i in range(1,10)]+[(.42,1.0),(.42,0)],.3,'#5a3420',(0,.6,1.87),bev=.02)
    for i in range(4):B.bloco('root',(0,.08+.12*i,3.0-.22*i),(.75,.07,.16),.03,p)
    for s in(1,-1):B.torno('root',[(.28,0),(.3,.1),(.2,.2),(.18,.9),(.28,1.0),(.28,1.08),(.001,1.08)],PEd(p2),(s*1.25,.4,2.4),n=14);B.torno('root',[(.001,.45),(.12,.18),(.17,.0),(.001,-.05)],'#b8a0ff',(s*1.25,1.5,2.4),glow=1);pinho(B,s*2.9,.6,2.0);pinho(B,s*2.5,-1.6,2.6);B.pedra('root',(s*2.5,.2,1.7),(.4,.35,.35),p2)
    B.salva()
    for id,ch in(('c_torre_andar',0),('c_torre_chefe',1)):# módulo de 2.6 de altura com sacada
        B=novo(id);m='#b06a8a' if ch else p;m2='#7a3a5a' if ch else p2;B.torno('root',[(1.75,0),(1.7,.5),(1.68,2.1),(1.95,2.25),(2.0,2.45),(1.95,2.6),(.001,2.6)],PEd(m),n=36);tijolos(B,1.74,1.7,.35,1.75,20,m)
        B.torno('root',[(1.6,-.28),(2.5,-.02),(2.62,.04),(2.62,.16),(2.4,.18),(.001,.18)],PEd(m2),n=36);B.aro('root',(0,.1,0),2.63,.05,ou,n=44)
        for i in range(13):a=(i-6)*.3+pi;B.torno('root',[(.05,0),(.075,.08),(.04,.2),(.075,.32),(.001,.34)],ou if i%3==0 else m2,(sin(a)*2.45,.18,cos(a)*2.45),n=8)
        B.aro('root',(0,.52,0),2.45,.045,m2,(0,pi-1.95,0),n=40,arco=3.9)
        for a in(-1.15,1.15,2.3,-2.3,pi):
            M=(sin(a)*1.7,1.1,cos(a)*1.7);B.placa('root',[(-.27,-.4),(-.27,.25)]+[(-.27*cos(i*pi/8),.25+.27*sin(i*pi/8)) for i in range(1,8)]+[(.27,.25),(.27,-.4)],.16,m2,M,(0,a,0),bev=.03);B.placa('root',[(-.18,-.32),(-.18,.25)]+[(-.18*cos(i*pi/8),.25+.18*sin(i*pi/8)) for i in range(1,8)]+[(.18,.25),(.18,-.32)],.2,'#ff9a5a' if ch else '#ffe27a',M,(0,a,0),bev=0,glow=1);B.bloco('root',(sin(a)*1.8,1.12,cos(a)*1.8),(.018,.36,.02),.005,m2,(0,a,0));B.bloco('root',(sin(a)*1.8,1.2,cos(a)*1.8),(.18,.018,.02),.005,m2,(0,a,0))
        B.placa('root',[(-.5,0),(-.5,.95)]+[(-.5*cos(i*pi/10),.95+.5*sin(i*pi/10)) for i in range(1,10)]+[(.5,.95),(.5,0)],.2,ou if not ch else '#d8453a',(0,.18,1.66),bev=.04);B.placa('root',[(-.38,0),(-.38,.95)]+[(-.38*cos(i*pi/10),.95+.38*sin(i*pi/10)) for i in range(1,10)]+[(.38,.95),(.38,0)],.25,'#1c1430',(0,.18,1.67),bev=.01)
        for s in(1,-1):B.placa('root',[(-.2,0),(.2,0),(.2,-.95),(0,-1.15),(-.2,-.95)],.03,'#c83a4a' if ch else az,(sin(s*.62)*1.82,2.1,cos(s*.62)*1.82),(0,s*.62,0),bev=0,curva=.4);B.esf('root',(sin(s*.62)*1.86,1.55,cos(s*.62)*1.86),(.1,.1,.03),ou,(0,s*.62,0));B.tubo('root',[(sin(s*.95)*2.35,.18,cos(s*.95)*2.35),(sin(s*.95)*2.35,.75,cos(s*.95)*2.35)],[.05,.04],m2);B.torno('root',[(.13,-.05),(.16,.1),(.001,.1)],ou,(sin(s*.95)*2.35,.78,cos(s*.95)*2.35),n=10);B.torno('root',[(.001,.36),(.09,.12),(.12,0),(.001,-.04)],'#ff9a3a' if ch else '#b8a0ff',(sin(s*.95)*2.35,.92,cos(s*.95)*2.35),n=10,glow=1)
        if ch:B.esf('root',(0,1.95,1.72),(.22,.2,.14),'#f0ead8',n=2);[B.esf('root',(s*.08,1.96,1.83),(.055,.055,.04),'#ff5a3a',glow=1) for s in(1,-1)];[B.tubo('root',[(s*.16,2.08,1.72),(s*.36,2.22,1.72),(s*.36,2.42,1.74)],[.07,.05,.005],'#e8d8b8') for s in(1,-1)]
        B.salva()
def coliseu():
    p,p2,ou='#c9a878','#9a7850','#f0b84a';B=novo('c_coliseu');B.torno('root',[(8.4,-.02),(4.2,0),(.001,0)],lambda P:hx('#e0bf88')*(.86+.24*ruido(P,1.6))[:,None]*np.where((np.abs(np.hypot(P[:,0],P[:,2])-4.4)<.2)[:,None],.8,1),n=48)
    for i in range(-6,7):
        a=pi+i*.27;x,z=sin(a),cos(a);r=6.6
        for q,(y,h) in enumerate(((0,2.2),(2.2,1.9))):
            rr=r+.7*q;B.placa('root',[(-.92,0),(-.92,h),(.92,h),(.92,0),(.55,0),(.55,h*.45)]+[(.55*cos(k*pi/8),h*.45+.5*sin(k*pi/8)) for k in range(1,8)]+[(-.55,h*.45),(-.55,0)],.6,hx(p)*(1+.05*(i%2)),(x*rr,y,z*rr),(0,a+pi,0),bev=.04);B.bloco('root',(x*(rr+.15),y+h*.35,z*(rr+.15)),(.6,h*.4,.05),.01,'#4a2f2a' if q else '#3a2430',(0,a+pi,0));B.bloco('root',(x*(rr-.1),y+h,z*(rr-.1)),(.98,.09,.42),.04,ou if q else p2,(0,a+pi,0))
        B.torno('root',[(.22,0),(.24,.1),(.17,.2),(.15,1.8),(.24,1.95),(.24,2.1),(.001,2.1)],p,(sin(a+.135)*6.25,0,cos(a+.135)*6.25),n=12)
        if i%2==0:B.placa('root',[(-.34,0),(.34,0),(.34,-1.3),(0,-1.65),(-.34,-1.3)],.03,['#c83a4a','#3a5ab8'][(i//2)%2],(x*6.2,4.0,z*6.2),(0,a+pi,0),bev=0,curva=-.2);B.esf('root',(x*6.1,3.3,z*6.1),(.16,.16,.05),ou,(0,a,0))
    # multidão: fileira de cabeças coloridas acima do muro
    for i in range(64):a=pi+(i-31.5)*.054;r=6.9+.5*(i%2);B.esf('root',(sin(a)*r,4.42+.28*(i%2),cos(a)*r),(.17,.2,.16),['#e8b48a','#8a5a3a','#c98a5e'][i%3],n=1);B.esf('root',(sin(a)*r,4.15+.28*(i%2),cos(a)*r),(.24,.2,.18),['#c83a4a','#3f8fe0','#4fae62','#f0a83a','#8a4ac0'][i%5],n=1)
    for s in(1,-1):
        B.torno('root',[(.3,0),(.34,.12),(.16,.25),(.13,1.3),(.4,1.55),(.44,1.7),(.001,1.62)],p2,(s*4.3,0,-1.6),n=14);[B.tubo('root',[(s*4.3+dx,1.6,-1.6),(s*4.3+dx*1.6,2.0,-1.6),(s*4.3+dx*.4,2.5,-1.6)],[.18,.14,.005],'#ff8a2a','#fff0a0',glow=1) for dx in(-.12,.12,0)]
    B.salva()
    B=novo('c_podio')
    for x,h,c,c2 in((-2.05,.62,'#b8c8d8','#8494a8'),(0,1.05,'#f0b84a','#b87820'),(2.05,.38,'#d8844a','#96502a')):
        B.torno('root',[(1.0,0),(1.02,.08),(.92,.13),(.9,h-.12),(.98,h-.08),(.98,h),(.84,h),(.84,h+.02),(.001,h+.02)],lambda P,c=c,c2=c2:np.where((P[:,1:2]>h-.13)|(P[:,1:2]<.14),hx(c),hx('#6a5a8a'))*(.9+.2*ruido(P,4))[:,None],(x,0,0),n=28);B.placa('root',[(-.24,.2),(0,.28),(.24,.2),(.2,-.1),(0,-.24),(-.2,-.1)],.08,c,(x,h*.5+.02,.93),(0,0,0),bev=.02) if h>.5 else B.esf('root',(x,h*.5+.02,.93),(.14,.12,.05),c)
    B.salva()
if __name__=='__main__':
    q=sys.argv[1:] or ['ex0','ex1','ex2','mo','mt','me','coisas','ligas','torre','coliseu']
    for f in q:bpy.ops.wm.read_factory_settings(use_empty=True);globals()[f]()
