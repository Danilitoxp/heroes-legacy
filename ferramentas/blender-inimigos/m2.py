from m0 import *;from m1 import *
def cristal(B,b,c,d,comp,r,col,col2='#ffffff',n=6,**o):
    d=V(*d);d/=np.linalg.norm(d);c=V(*c);u=np.cross(d,V(0,0,1) if abs(d[2])<.8 else V(1,0,0));u/=np.linalg.norm(u);w=np.cross(d,u);P=[];C=[];T=[]
    for t,q in((0,.75),(.62,1.)):
        for j in range(n):a=j/n*2*pi;P.append(c+d*comp*t+(u*cos(a)+w*sin(a))*r*q);C.append(mx(col,col2,t*.6))
    P+=[c+d*comp+u*r*.15,c-d*r*.3];C+=[hx(col2),hx(col)]
    for j in range(n):k=(j+1)%n;T+=[(j,k,n+j),(k,n+k,n+j),(n+j,n+k,2*n),(k,j,2*n+1)]
    T=np.array(T);A=np.array(P);q=A.mean(0);vol=(np.cross((A-q)[T[:,0]],(A-q)[T[:,1]])*(A-q)[T[:,2]]).sum();B._part(P,T if vol>0 else T[:,::-1],C,b,plano=1,**o)
def gelatina():
    B=Bicho('gelatina','gelatina',1.15,[('root',None,0,0,0),('hips','root',0,.05,0),('head','hips',0,.6,0),('brL','hips',.42,.38,.1),('brR','hips',-.42,.38,.1)],tris=3600)
    a,b,c='#7fd6f4','#3a8fcb','#d8f7ff'
    B.el('hips',(0,.3,0),(.47,.36,.42),a,k=.05).cx('hips',(0,.4,0),(.36,.34,.33),.16,a,k=.12).el('head',(0,.74,-.02),(.3,.2,.28),a,k=.12);[B.el('hips',(sin(i*.9)*.42,.06,cos(i*.9)*.38),(.13,.07,.12),b,k=.08) for i in range(7)]
    sim(lambda s,k:B.el('br'+k,(s*.47,.36,.12),(.13,.1,.12),a,k=.1));B.cx('hips',(0,.33,.42),(.13,.05,.09),.045,'#123a5a',k=.02,neg=1)
    def pt(p,n,co):
        g=ruido(p,7);t=np.clip((p[:,1]-.25)*1.3,0,1)[:,None]*.55;co=co*(1-t)+hx(c)*t;bo=np.array([celula(p,5,3)<.1]).T*1.;d=celula(p,3.2,8);bb=(d>.62)[:,None]*.6;return (co*(1-bb)+hx('#ffffff')*bb)*(.9+.16*g)[:,None]*(co.sum(1)>.8)[:,None]+co*(co.sum(1)<=.8)[:,None]
    B.pt=pt;sim(lambda s,k:(B.olho('hips',(s*.155,.53,.35),.1,'#123a5a','#f4feff',dr=(s*.25,.1,1),pup=.62,palp=b,ang=-s*.45,ab=.45),B.tubo('hips',[(s*.07,.385,.405),(s*.07,.31,.42)],[.028,.003],'#ffffff',n=5,seg=3),cristal(B,'br'+k,(s*.53,.42,.12),(s*1,.8,.1),.24,.055,'#8fe0ff'),cristal(B,'br'+k,(s*.5,.45,.02),(s*.7,1,-.3),.2,.045,'#bff0ff')))
    for i,(x,z,h,r,dx,dz) in enumerate(((0,-.02,.5,.12,.05,-.05),(.16,.04,.34,.085,.6,.2),(-.16,.02,.38,.09,-.6,.1),(.07,-.17,.33,.08,.3,-.8),(-.09,-.18,.28,.07,-.4,-.8),(.0,.17,.22,.06,.0,.7))):cristal(B,'head',(x,.82,z),(dx,1.2,dz),h,r,['#6fcdf5','#9fe4ff','#4fb0e6'][i%3])
    # peixinho congelado aparecendo na barriga
    B.placa('hips',[(-.12,0),(-.06,.05),(.03,.045),(.08,.01),(.14,.05),(.13,-.05),(.08,-.01),(.02,-.045),(-.06,-.045)],.03,'#ff9a5a',(.2,.2,.37),(.05,.5,.2),bev=.01);B.esf('hips',(.12,.215,.405),(.012,.012,.01),'#1a2a3a',n=1);B.salva()
def loboglacial():
    B=lobo('loboglacial','#dbe8f2','#7ba6c8','#f7fcff','#25c8ff',['#9fd8f2']);R=B.rnd
    for i in range(30):
        a=i*2.4;r=.15+.01*(i%8);z=.4-.03*(i%6);cristal(B,'neck' if i%3 else 'hips',(sin(a)*r,.8+cos(a)*r,z),(sin(a)*.9,cos(a)*.9+.3,-.8),.2+.12*R.rand(),.036,['#9fd4f0','#cfeffb','#6fb2dc'][i%3],n=5)
    for i in range(6):cristal(B,'hips',(0,.84-abs(i-1)*.012,.1-i*.1),(.1*(-1)**i,1,-.7),.26-.02*i,.045,'#6fc6f0',n=5)
    for i in range(9):a=i*2.4;cristal(B,'tail3',(sin(a)*.05,.92+cos(a)*.05,-.95),(sin(a)*.6,cos(a)*.6+.4,-1),.24,.036,['#9fd4f0','#e8faff','#6fb2dc'][i%3],n=5)
    sim(lambda s,k:(cristal(B,'head',(s*.23,.86,.55),(s*1,-.25,-.7),.24,.05,'#cfeffb',n=5),cristal(B,'head',(s*.24,.95,.5),(s*1,.15,-.9),.2,.04,'#9fd4f0',n=5),cristal(B,'f'+('l' if s>0 else 'r'),(s*.22,.62,.28),(s,.7,-.4),.2,.05,'#8fd0f0',n=5)));B.salva()
def naufrago():
    b=humano('n')+CAPA(1.13,-.17);B=Bicho('naufrago','human',1.8,b,tris=5600,vox=125);o,az,az2,lat='#dfeef0','#3a586e','#27404f','#c9a24a';H=1.42
    pessoa(B,'n',o,az,'#4a4038','#2e2a2c',luva=o,manga=1,cint='#5a3a22',barr=.02)
    B.el('head',(0,H+.03,0),(.29,.28,.28),o,k=.04).cx('head',(0,H-.17,.13),(.13,.08,.11),.05,o,k=.06);sim(lambda s,k:(B.el('head',(s*.115,H+.01,.25),(.09,.085,.11),'#12242e',k=.025,neg=1),B.el('head',(s*.2,H-.07,.18),(.06,.05,.06),o,k=.05)));B.el('head',(0,H-.075,.28),(.035,.045,.05),'#12242e',k=.015,neg=1);B.cx('head',(0,H-.19,.24),(.11,.012,.05),.01,'#12242e',k=.01,neg=1)
    def pt(q,n,c):c=c*(.86+.22*ruido(q,16))[:,None];t=np.clip((n[:,1]-.4)*2,0,1)[:,None]*(ruido(q,6)>.45)[:,None]*(q[:,1]<1.2)[:,None];g=((ruido(q,8,4)>.66)&(c.sum(1)<1.6))[:,None]*.7;c=c*(1-g)+hx('#4f8a6a')*g;return c*(1-t)+hx('#e4f6ff')*t
    B.pt=pt;sim(lambda s,k:(B.esf('head',(s*.112,H+.005,.215),(.042,.046,.03),'#4ae6ff',glow=1),B.esf('head',(s*.112,H+.005,.24),(.018,.022,.014),'#f0ffff',glow=1)));[B.bloco('head',((i-2)*.04,H-.17,.25),(.016,.026,.014),.006,'#f7fbf4') for i in range(5)]
    # tricórnio com caranguejo e âncora de latão
    B.torno('head',[(.27,-.04),(.29,0),(.25,.13),(.14,.2),(.001,.21)],'#2a3340',(0,H+.17,-.02),(-.1,0,.05),18)
    for i in range(3):a=i*2.094+pi;B.placa('head',[(-.32,-.02),(.32,-.02),(.2,.17),(0,.22),(-.2,.17)],.04,'#34404e',(sin(a)*.24,H+.17,-.02+cos(a)*.24),(-.32,a,0),curva=1.1,bev=.015)
    for i in range(3):a=i*2.094+pi;B.tubo('head',[(sin(a-.9)*.36,H+.18,-.02+cos(a-.9)*.36),(sin(a)*.32,H+.38,-.02+cos(a)*.32),(sin(a+.9)*.36,H+.18,-.02+cos(a+.9)*.36)],[.016]*3,lat,n=5)
    B.esf('head',(.1,H+.4,.2),(.075,.05,.06),'#e8603a');[B.tubo('head',[(.1+s*.06,H+.4,.22),(.1+s*.13,H+.44,.24),(.1+s*.11,H+.5,.24)],[.018,.025,.01],'#e8603a',n=5) for s in(1,-1)];[B.esf('head',(.1+s*.03,H+.455,.23),(.014,.02,.014),'#1a1218',n=1) for s in(1,-1)]
    for i in range(9):a=(i-4)*.3;B.tubo('head',[(sin(a)*.17,H-.2,cos(a)*.15+.09),(sin(a)*.2,H-.32-.03*(i%2),cos(a)*.17+.09),(sin(a)*.17,H-.4-.06*(i%3),cos(a)*.14+.09)],[.035,.028,.004],'#4f8a7a','#8fd8c0',n=5,seg=5)
    for i in range(3):B.placa(['cape1','cape2','cape3'][i],[(-.24-.035*i,-.18),(.24+.035*i,-.18),(.21+.035*i,.17),(-.21-.035*i,.17)] if i<2 else [(-.31,.17),(.31,.17),(.33,-.1),(.2,-.02),(.12,-.24),(0,-.06),(-.14,-.2),(-.22,-.03),(-.33,-.14)],.035,[az,'#33506a',az2][i],(0,.98-.31*i,-.24-.03*i),curva=-1)
    sim(lambda s,k:(B.placa('spine',[(-.07,-.3),(.05,-.3),(.09,.1),(0,.16),(-.07,.08)],.04,az2,(s*.14,1.0,.17),(-.05,s*.35,s*.05)),[B.esf('spine',(s*.085,.86+.1*i,.215),(.022,.022,.014),lat,n=1) for i in range(3)],B.torno('arm'+k,[(.12,-.04),(.13,0),(.08,.06),(.001,.075)],lat,(s*.32,1.13,0),(0,0,-s*.4),12),[B.tubo('arm'+k,[(s*(.36+.035*i),1.09,.07-.045*i),(s*(.385+.035*i),1.0,.08-.05*i)],[.014,.008],lat,n=5,seg=3) for i in range(4)],B.torno('fore'+k,[(.1,-.05),(.115,.05),(.09,.07)],az2,(s*.31,.72,0),n=12)))
    for i in range(5):a=i*1.3+.4;cristal(B,'spine',(sin(a)*.17,1.12-.06*i,cos(a)*.12-.05),(sin(a),.5,cos(a)-.5),.16,.04,'#9fe0ff',n=5)
    B.salva()
def floco():
    B=Bicho('floco','floco',1.7,[('root',None,0,0,0),('hips','root',0,.98,0),('head','hips',0,.98,.05),('orbA','hips',0,.98,0),('orbB','hips',0,.98,0),('maL','hips',.5,.86,.16),('maR','hips',-.5,.86,.16)],tris=1700,vox=80,ao=.3)
    B.el('head',(0,.98,.06),(.27,.27,.2),'#d6f5ff',k=.03);B.cx('head',(0,.88,.25),(.055,.02,.05),.018,'#1a4a7a',k=.01,neg=1);B.pt=lambda p,n,c:c*(.86+.2*ruido(p,8))[:,None]
    sim(lambda s,k:(B.olho('head',(s*.1,1.0,.2),.075,'#1a6ac0','#ffffff',dr=(s*.2,0,1),pup=.6,palp='#8fd0ee',ang=-s*.4,ab=.45),B.esf('head',(s*.17,.92,.2),(.035,.02,.015),'#ff9ac0',(0,s*.5,0),n=1,th=0)))
    c=['#7fcbee','#a8e4fb']
    for i in range(6):
        a=i*pi/3;d=V(sin(a),cos(a),0);p=V(0,.98,-.04);e=V(cos(a),-sin(a),0);cristal(B,'orbA',p+d*.2,d,.5,.062,c[i%2],n=6)
        for s in(1,-1):cristal(B,'orbA',p+d*.42,d*.8+e*s,.2,.036,'#d8f6ff',n=5);cristal(B,'orbA',p+d*.26,d*.7+e*s,.14,.03,'#8fd6f5',n=5)
        d2=V(sin(a+pi/6),cos(a+pi/6),0);cristal(B,'orbB',p+V(0,0,-.05)+d2*.16,d2,.34,.045,'#4f9fd8',n=5)
    sim(lambda s,k:(cristal(B,'ma'+k,(s*.5,.78,.16),(s*.15,1,.1),.24,.06,'#8fe0ff'),cristal(B,'ma'+k,(s*.5,.8,.16),(s*.1,-1,0),.12,.05,'#5fb4e0')))
    B.torno('head',[(.13,0),(.15,.03),(.09,.05)],'#5fb4e0',(0,1.22,.03),n=12);[cristal(B,'head',(sin(i*1.257)*.11,1.24,.03+cos(i*1.257)*.09),(sin(i*1.257)*.4,1,cos(i*1.257)*.4),.17 if i else .24,.03,'#ffffff','#a8ecff',n=5) for i in range(5)];B.salva()
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for f in (sys.argv[1:] or ['gelatina','loboglacial','naufrago','floco']):globals()[f]()
