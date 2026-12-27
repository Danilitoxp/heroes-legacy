from m2 import *
def lava(p,c,cor='#ff7a1a',f=4.5,w=.09,s=1):
    p=p+.1*np.stack([ruido(p,3,i) for i in(1,2,3)],-1);d=celula(p,f,s);t=np.clip(1-d/w,0,1)[:,None];return c*(1-t)+mx(cor,'#ffe27a',np.clip(1-d[:,None]/(w*.45),0,1))*t
def salamandra():
    y=.36;b=quad(.24,pes=.2,pesz=.28);B=Bicho('salamandra','quad',.95,b,tris=5000,vox=125);m,e,ba='#e04a22','#4a2026','#ffbe5a'
    B.el('hips',(0,y+.02,.14),(.23,.18,.28),m).el('hips',(0,y,-.2),(.2,.16,.28),m,k=.1).cap('neck',(0,y+.08,.3),(0,y+.16,.46),.16,.15,m,.08).el('head',(0,y+.24,.6),(.26,.17,.23),m,k=.06).el('head',(0,y+.17,.78),(.2,.1,.17),m,k=.07).el('jaw',(0,y+.08,.74),(.18,.055,.18),ba,k=.02);B.el('head',(0,y+.115,.82),(.2,.018,.16),'#4a0c14',k=.01,neg=1)
    for s,a in((1,'l'),(-1,'r')):
        for q,z in(('f',.28),('b',-.34)):B.cap(q+a,(s*.17,y-.02,z),(s*.33,y-.04,z+.02),.085,.07,m).cap(q+a+'2',(s*.33,y-.05,z+.02),(s*.35,.07,z+.05),.065,.055,e,.03);[B.cap(q+a+'2',(s*.35,.045,z+.07),(s*(.35+(i-1)*.08),.03,z+.17),.04,.03,e,.03) for i in range(3)]
        B.el('head',(s*.15,y+.36,.62),(.09,.09,.09),m,k=.04)
    B.cad(['tail1','tail2','tail3'],[(0,y,-.44),(0,y+.04,-.68),(0,y+.16,-.9),(0,y+.36,-1.02)],[.13,.1,.07,.04],[m,m,e],.05)
    def pt(p,n,c):
        t=np.clip(-n[:,1]*1.6+.1,0,1)[:,None];c=c*(1-t)+hx(ba)*t;d=celula(p*np.array([1,1,.7],'f4'),6,2);s=(d>.42)&(n[:,1]>.15)&(p[:,1]>.25);c[s]=hx('#2c161c');r=(d>.36)&~s&(n[:,1]>.15)&(p[:,1]>.25);c[r]=hx('#ffb03a');return c*(.92+.14*ruido(p,20))[:,None]
    B.pt=pt;sim(lambda s,k:B.olho('head',(s*.175,y+.375,.68),.082,'#c8201a','#ffe46a',dr=(s*.5,.15,1),fenda=1,palp=e,ang=-s*.4,ab=.42))
    for i in range(9):a=(i-4)*.36;B.folha('head',(sin(a)*.22,y+.26+cos(a)*.13,.47),(sin(a)*1.0,cos(a)*.95+.15,-.45),.36-.03*abs(i-4),.085,'#ff7a1a' if i%2 else '#ffc83a','#ffe88a' if i%2 else '#ff5a1a',curva=.1)
    for i in range(8):B.tubo('neck' if i<1 else('hips' if i<5 else 'tail1'),[(0,y+.17-.004*i*i*.5,.32-.11*i),(0,y+.36-.02*i,.26-.115*i)],[.045,.003],'#ff8a1a','#ffe27a',glow=1,n=5,seg=3)
    for i in range(6):a=i*1.05;B.tubo('tail3',[(sin(a)*.03,y+.34,-1.02+cos(a)*.03),(sin(a)*.12,y+.5,-1.06+cos(a)*.1),(sin(a)*.04,y+.68+.05*(i%2),-1.08)],[.05,.06,.003],'#ff6a1a','#fff0a0',glow=1,n=6)
    B.tubo('jaw',[(0,y+.12,.8),(0,y+.1,.96),(.03,y+.13,1.06)],[.035,.025,.012],'#ff5a8a',n=6);[B.tubo('head',[(s*.13,y+.13,.88),(s*.13,y+.06,.89)],[.02,.003],'#fff6e0',n=5,seg=3) for s in(1,-1)];B.salva()
def ferreiro():
    b=humano('big');B=Bicho('ferreiro','human',2.0,b,tris=5600,vox=125);f,f2,fe,co='#4e464c','#352f36','#8a7f86','#b0603a';H=1.5
    pessoa(B,'big',f,f,f2,f2,manga=1,luva=co);B.el('spine',(0,.98,.03),(.45,.4,.4),f,k=.06).cx('head',(0,H,.06),(.25,.21,.23),.09,fe,k=.02).cx('head',(0,H-.17,.16),(.23,.09,.2),.05,f2,k=.02)
    B.cx('spine',(0,.96,.42),(.2,.16,.1),.05,'#ff8a1a',k=.02,neg=1).cx('head',(0,H+.05,.29),(.19,.055,.07),.03,'#1a1014',k=.015,neg=1);sim(lambda s,k:B.el('hand'+k,(s*.54,.52,.02),(.18,.17,.18),co,k=.04))
    def pt(p,n,c):c=c*(.78+.36*ruido(p,9))[:,None];r=((ruido(p,5,3)>.62)[:,None]*.5);return c*(1-r)+c*hx('#ffb48a')*r*1.1
    B.pt=pt
    for i in range(4):B.bloco('spine',((i-1.5)*.095,.96,.415),(.018,.17,.02),.008,f2)
    B.esf('spine',(0,.93,.32),(.19,.13,.06),'#ff7a1a',glow=1);[B.tubo('spine',[((i-2)*.07,.86,.37),((i-2)*.075,.98+.04*(i%2),.375),((i-2)*.07,1.07+.04*(i%2),.37)],[.035,.03,.003],'#ffb02a','#fff0a0',glow=1,n=5) for i in range(5)];B.aro('spine',(0,.96,.4),.235,.035,co,(pi/2,0,0),n=20)
    sim(lambda s,k:(B.esf('head',(s*.095,H+.05,.27),(.052,.036,.03),'#ffb02a',glow=1),B.bloco('head',(s*.1,H+.13,.29),(.1,.03,.035),.012,f2,(0,0,s*.3)),B.torno('head',[(.05,-.03),(.06,.02),(.001,.03)],co,(s*.26,H+.02,.06),(0,0,-s*pi/2),10),B.torno('spine',[(.09,0),(.085,.36),(.12,.37),(.12,.44),(.08,.45),(.07,.4)],f2,(s*.22,1.24,-.26),(-.18,0,-s*.12),12),B.esf('spine',(s*.265,1.68,-.33),(.075,.02,.075),'#ff8a1a',glow=1)))
    [B.bloco('head',((i-2)*.07,H-.15,.365),(.022,.05,.015),.008,fe) for i in range(5)]
    for i in range(14):a=(i-6.5)*.26;B.tubo('head',[(sin(a)*.2,H-.22,cos(a)*.14+.17),(sin(a)*.24,H-.4-.05*cos(a),cos(a)*.16+.19),(sin(a)*.2,H-.52-.12*cos(a),cos(a)*.13+.17)],[.05,.045,.004],['#ff6a1a','#ffa02a'][i%2],'#ffe27a',glow=1,n=5,seg=5)
    def om(s,k):
        B.torno('arm'+k,[(.25,-.09),(.26,-.03),(.2,.1),(.08,.17),(.001,.18)],f2,(s*.56,1.25,0),(0,0,-s*.3),16);B.aro('arm'+k,(s*.54,1.18,0),.25,.026,co,(0,0,-s*.3))
        for i in range(3):B.tubo('arm'+k,[(s*(.56+.07*i),1.4-.05*i,(i-1)*.08),(s*(.62+.1*i),1.58-.07*i,(i-1)*.12)],[.05,.004],co,'#ffcf8a',n=6,seg=3)
        for j in range(3):B.aro('fore'+k,(s*.54,.78-.07*j,0),.135+.012*j,.022,f2)
        for i in range(6):a=i*1.047;B.esf('arm'+k,(s*.56+sin(a)*.25*.95,1.2,cos(a)*.25),(.02,.02,.02),'#ffcf8a',n=1)
    sim(om);B.placa('hips',[(-.26,0),(.26,0),(.3,-.34),(.12,-.42),(-.12,-.42),(-.3,-.34)],.05,'#6a3a24',(0,.66,.27),(-.08,0,0),curva=.7);[B.esf('hips',(x,.6,.3),(.022,.022,.014),'#ffcf8a',n=1) for x in(-.2,.2)];B.salva()
def brasa():
    B=Bicho('brasa','brasa',1.55,[('root',None,0,0,0),('hips','root',0,.9,0),('head','hips',0,.98,0),('jaw','hips',0,.8,.05),('orbA','hips',0,.9,0),('orbB','hips',0,.9,0)],tris=1500,vox=80,plano=1,ao=.35)
    B.el('head',(0,.98,0),(.36,.3,.34),'#4a3034',k=.01).el('jaw',(0,.74,.03),(.29,.14,.28),'#3a2428',k=.01);B.el('head',(0,.83,.16),(.4,.07,.3),'#ff8a1a',k=.01,neg=1);sim(lambda s,k:B.el('head',(s*.14,1.0,.3),(.1,.085,.1),'#ffb02a',k=.01,neg=1))
    B.dp=lambda x:.05*(ruido(x,6)-.5);B.pt=lambda p,n,c:lava(p,c*(.8+.4*ruido(p,5))[:,None],f=4,w=.11)
    B.esf('hips',(0,.86,0),(.3,.2,.28),'#ff9a2a',glow=1);sim(lambda s,k:(B.esf('head',(s*.14,1.0,.27),(.07,.055,.04),'#ffe27a',glow=1),B.esf('head',(s*.13,.995,.305),(.025,.035,.02),'#5a1008',n=1,th=0),B.pedra('head',(s*.14,1.105,.31),(.13,.045,.07),'#2c1a1e',(0,0,s*.4),n=1,j=.12)))
    for i in range(9):a=(i-4)*.27;B.pedra('head' if i%2 else 'jaw',(sin(a)*.27,.855 if i%2 else .81,cos(a)*.24+.06),(.035,.05,.03),'#2c1a1e',n=1)
    for i in range(12):a=i*2.4;r=.03+.018*i;B.tubo('head',[(sin(a)*r,1.2-.006*i,cos(a)*r-.02),(sin(a)*(r+.06),1.4-.01*i,cos(a)*(r+.05)-.06),(sin(a+.5)*r*.7,1.66-.03*i,cos(a+.5)*r-.13)],[.075,.06,.003],'#ff5a1a' if i%2 else '#ff8a1a','#fff0a0',glow=1,n=6)
    for i in range(8):a=i*pi/4;q=B.pedra('orbA' if i%2 else 'orbB',(sin(a)*.62,.9+(.18 if i%2 else -.2),cos(a)*.62),(.085,.07,.075),'#4a3034');B.pedra('orbA' if i%2 else 'orbB',(sin(a)*.62,.9+(.16 if i%2 else -.22),cos(a)*.62),(.06,.075,.055),'#ff8a1a',glow=1)
    [B.tubo('jaw',[(x,.66,z),(x*1.2,.52,z*1.1),(x*.6,.36,z)],[.05,.035,.003],'#ff6a1a','#ffd04a',glow=1,n=6) for x,z in((0,0),(.12,.05),(-.12,.04),(.04,-.1))];B.salva()
def diabrete():
    b=humano('small')+[('wingL','spine',.1,.64,-.18),('wingR','spine',-.1,.64,-.18),('tail1','hips',0,.36,-.14),('tail2','tail1',0,.3,-.38),('tail3','tail2',0,.42,-.58)];B=Bicho('diabrete','human',1.4,b,tris=5200,vox=120);p,p2,r,ou='#d8402e','#8f2028','#4a2438','#f0b84a';H=.9
    pessoa(B,'small',p,r,r,p2,luva=p,manga=0,cint=ou);B.el('head',(0,H,.0),(.38,.33,.34),p,k=.03).el('head',(0,H-.14,.2),(.21,.12,.16),p,k=.07).el('head',(0,H-.15,.35),(.15,.035,.08),'#3a0810',k=.015,neg=1).cap('head',(0,H-.02,.33),(0,H-.05,.42),.045,.055,p2,.03)
    def pt(q,n,c):t=np.clip((q[:,2]-.12)*2+(H-.02-q[:,1])*2.2,0,.5)[:,None]*(q[:,1]>.6)[:,None]*(c[:,0]>.6)[:,None];return (c*(1-t)+hx('#ff9a5a')*t)*(.92+.14*ruido(q,12))[:,None]
    B.pt=pt
    def f(s,k):
        B.olho('head',(s*.15,H+.05,.29),.105,'#d83a1a','#fff08a',dr=(s*.25,0,1),fenda=1,pup=.6,palp=p2,ang=-s*.55,ab=.45);B.folha('head',(s*.32,H+.03,.0),(s*1,.35,-.15),.42,.13,p,'#ff9a5a',cima=(0,.2,1),curva=.1,esp=.045)
        B.tubo('head',[(s*.16,H+.26,.08),(s*.25,H+.42,.1),(s*.2,H+.58,.16),(s*.1,H+.63,.24)],[.075,.06,.04,.004],'#5a2a34','#f4d8a0',anel=.09,n=8,seg=14);B.tubo('head',[(s*.1,H-.13,.33),(s*.105,H-.04,.355)],[.024,.003],'#fff6e0',n=5,seg=3)
        w='wing'+k;P=[(0,0),(.16,.3),(.42,.42),(.62,.36),(.5,.2),(.52,.04),(.36,.06),(.3,-.1),(.16,-.02)];P=[(s*x,y) for x,y in P];P=P if s>0 else P[::-1];B.placa(w,P,.018,p2,(s*.08,.62,-.19),(.15,s*.45,0),bev=0)
        for q in((.62,.36),(.52,.04),(.3,-.1)):B.tubo(w,[(s*.08,.62,-.19),(s*(.08+.2*.9),.62+.32,-.19-.09),(s*(.08+q[0]*.9),.62+q[1],-.19-q[0]*.43)],[.025,.028,.006],p,n=5)
        B.placa('hips',[(-.07,0),(.07,0),(.05,-.14),(0,-.19),(-.05,-.14)],.03,'#6a3048',(s*.11,.38,.13),(-.15,s*.4,0));B.aro('fore'+k,(s*.3,.36,0),.085,.02,ou)
    sim(f);B.tubo(['tail1','tail2','tail3'],[(0,.36,-.12),(0,.28,-.34),(0,.38,-.56),(0,.62,-.66)],[.05,.04,.03,.022],p,p2);B.placa('tail3',[(0,.17),(.09,.0),(.03,.02),(0,-.03),(-.03,.02),(-.09,0)],.035,p2,(0,.64,-.66),(-.2,0,0));B.tubo('head',[(0,H-.24,.28),(0,H-.36,.32),(0,H-.42,.4)],[.04,.025,.003],'#3a1420');B.salva()
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for f in (sys.argv[1:] or ['salamandra','ferreiro','brasa','diabrete']):globals()[f]()
