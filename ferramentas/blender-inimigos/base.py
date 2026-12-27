# Escultura de criaturas: corpo por volumes que se fundem (campo de distância) -> malha refeita e simplificada no Blender,
# cores, sombra de contato e pesos de osso calculados no próprio campo. Peças duras (chifres, placas, folhas) por bmesh.
import bpy,bmesh,math,json,base64,sys,os
import numpy as np
from mathutils import Vector,Matrix,Euler,noise as mn
from skimage.measure import marching_cubes
pi=math.pi;sin=math.sin;cos=math.cos;V=lambda *a:np.array(a,'f4')
def hx(h):
    if not isinstance(h,str):return np.array(h,'f4')
    return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],'f4')
def mx(a,b,t):return hx(a)*(1-t)+hx(b)*t
def rot(r):
    return np.array(Euler(r,'YXZ').to_matrix(),'f4')
_P=np.random.RandomState(5).permutation(256).astype('i4');_G=np.random.RandomState(6).rand(256).astype('f4')
def ruido(p,f=1.,s=0):# ruído de valor suave, 0..1
    q=p*f+s*17.3+100.;i=np.floor(q).astype('i4');t=q-i;t=t*t*(3-2*t);r=0
    h=lambda a,b,c:_G[(_P[(_P[(_P[a&255]+b)&255]+c)&255])]
    x,y,z=i[...,0],i[...,1],i[...,2];u,v,w=t[...,0],t[...,1],t[...,2]
    a=h(x,y,z)*(1-u)+h(x+1,y,z)*u;b=h(x,y+1,z)*(1-u)+h(x+1,y+1,z)*u;c=h(x,y,z+1)*(1-u)+h(x+1,y,z+1)*u;d=h(x,y+1,z+1)*(1-u)+h(x+1,y+1,z+1)*u
    return (a*(1-v)+b*v)*(1-w)+(c*(1-v)+d*v)*w
def celula(p,f=1.,s=0):# distância à borda de células (rachaduras): 0 na borda
    q=p*f+s*9.1+50.;i=np.floor(q).astype('i4');fr=q-i;a=np.full(p.shape[:-1],9.,'f4');b=a.copy()
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for dz in(-1,0,1):
                j=i+np.array([dx,dy,dz]);h=_P[(_P[(_P[j[...,0]&255]+j[...,1])&255]+j[...,2])&255]
                o=np.stack([_G[h],_G[(h+57)&255],_G[(h+131)&255]],-1)*.8+.1+np.array([dx,dy,dz])-fr;d=np.sqrt((o**2).sum(-1));b=np.minimum(b,np.maximum(a,d));a=np.minimum(a,d)
    return b-a
OSS=lambda s:'L' if s>0 else 'R'
def sim(f):
    for s in(1,-1):f(s,OSS(s))
class Bicho:
    def __init__(s,id,kind,h,bones,tris=5200,vox=100,plano=0,ao=.6):
        s.id,s.kind,s.h,s.tris,s.vox,s.plano,s.aoF=id,kind,h,tris,vox,plano,ao;s.b=[(b[0],b[1],V(*b[2:5])) for b in bones];s.n=[b[0] for b in bones];s.p=[];s.parts=[];s.pt=None;s.dp=None;s.gr=0;s.rnd=np.random.RandomState(len(id)*7+ord(id[0]))
    def bi(s,n):return s.n.index(n)
    # ---- volumes
    def _a(s,t,b,col,k,neg,**o):s.p.append(dict(gr=s.gr,t=t,b=s.bi(b),c=hx(col),k=k,neg=neg,**o));return s
    def el(s,b,c,r,col,ro=None,k=.05,neg=0):return s._a('e',b,col,k,neg,o=V(*c),r=V(*r) if hasattr(r,'__len__') else V(r,r,r),R=None if ro is None else rot(ro))
    def cap(s,b,a,c,ra,rb,col,k=.05,neg=0):return s._a('c',b,col,k,neg,o=V(*a),q=V(*c),ra=ra,rb=rb)
    def cx(s,b,c,m,r,col,ro=None,k=.05,neg=0):return s._a('b',b,col,k,neg,o=V(*c),r=V(*m),z=r,R=None if ro is None else rot(ro))
    def an(s,b,c,Ra,r,col,ro=None,k=.03,neg=0):return s._a('t',b,col,k,neg,o=V(*c),r=(Ra,r),R=None if ro is None else rot(ro))
    def cad(s,bs,pts,rs,col,k=.05):# corrente de cápsulas; bs = osso de cada trecho
        for i in range(len(pts)-1):s.cap(bs[min(i,len(bs)-1)] if isinstance(bs,(list,tuple)) else bs,pts[i],pts[i+1],rs[i],rs[i+1],col[min(i,len(col)-1)] if isinstance(col,list) else col,k)
        return s
    def _d(s,p,x):
        q=x-p['o']
        if p.get('R') is not None and p['t']!='c':q=q@p['R']
        if p['t']=='e':
            a=np.sqrt(((q/p['r'])**2).sum(-1));b=np.sqrt(((q/p['r']**2)**2).sum(-1));return a*(a-1)/np.maximum(b,1e-5)
        if p['t']=='b':
            d=np.abs(q)-(p['r']-p['z']);return np.sqrt((np.maximum(d,0)**2).sum(-1))+np.minimum(d.max(-1),0)-p['z']
        if p['t']=='t':return np.hypot(np.hypot(q[...,0],q[...,2])-p['r'][0],q[...,1])-p['r'][1]
        ba=p['q']-p['o'];t=np.clip((q@ba)/max(1e-6,ba@ba),0,1);return np.sqrt(((q-t[...,None]*ba)**2).sum(-1))-(p['ra']*(1-t)+p['rb']*t)
    def campo(s,x,tudo=0):
        G={};L=[]
        for p in s.p:
            d=s._d(p,x);g=p['gr']
            if tudo:L.append(d)
            if g not in G:G[g]=d;continue
            k=max(p['k'],1e-4);D=G[g]
            if p['neg']:h=np.maximum(k-np.abs(D+d),0)/k;G[g]=np.maximum(D,-d)+h*h*k*.25
            else:h=np.maximum(k-np.abs(D-d),0)/k;G[g]=np.minimum(D,d)-h*h*k*.25
        D=None
        for d in G.values():
            if D is None:D=d
            else:h=np.maximum(.012-np.abs(D-d),0)/.012;D=np.minimum(D,d)-h*h*.003
        if s.dp is not None:D=D+s.dp(x)
        return(D,L)if tudo else D
    def corpo(s):
        lo=[];hi=[]
        for p in s.p:
            if p['neg']:continue
            m=max(p['r']) if p['t'] in'eb' else (sum(p['r']) if p['t']=='t' else max(p['ra'],p['rb']));P=[p['o']]+([p['q']] if p['t']=='c' else [])
            for q in P:lo.append(q-m*1.05);hi.append(q+m*1.05)
        lo=np.min(lo,0)-.06;hi=np.max(hi,0)+.06;v=float((hi-lo).max()/s.vox);n=np.ceil((hi-lo)/v).astype(int)+1
        gx=[lo[i]+np.arange(n[i])*v for i in range(3)];F=np.empty(n,'f4')
        for i in range(0,n[0],16):
            X=np.stack(np.meshgrid(gx[0][i:i+16],gx[1],gx[2],indexing='ij'),-1).astype('f4');F[i:i+16]=s.campo(X)
        ve,fa,_,_=marching_cubes(F,0,spacing=(v,v,v));ve=ve+lo
        me=bpy.data.meshes.new(s.id);me.from_pydata(ve.tolist(),[],fa[:,::-1].tolist());o=bpy.data.objects.new(s.id,me);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o
        m=o.modifiers.new('s','SMOOTH');m.factor=.5;m.iterations=2;m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,s.tris/max(1,len(fa)));m.use_collapse_triangulate=True
        e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();P=np.array([q.co for q in e.vertices],'f4');T=np.array([list(f.vertices) for f in e.polygons if len(f.vertices)==3],'i4')
        def grad(p,h=.006):
            g=np.stack([s.campo(p+np.eye(3,dtype='f4')[i]*h)-s.campo(p-np.eye(3,dtype='f4')[i]*h) for i in range(3)],-1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-6)
        for _ in range(2):P=P-grad(P)*np.clip(s.campo(P),-.02,.02)[:,None]
        fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
        if (fn*grad(P[T].mean(1))).sum()<0:T=T[:,::-1];fn=-fn
        if s.plano:
            fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-9);P2=P[T].reshape(-1,3);N=np.repeat(fn,3,0);Pc=np.repeat(P[T].mean(1),3,0);T=np.arange(len(P2)).reshape(-1,3);P=P2;E=Pc
        else:N=grad(P);E=P
        D,L=s.campo(E,1);pos=[i for i,p in enumerate(s.p) if not p['neg']];A=np.stack([L[i] for i in pos],-1);m=A.min(1,keepdims=True)
        w=np.exp(-(A-m)/.011);w/=w.sum(1,keepdims=True);C=w@np.stack([s.p[i]['c'] for i in pos])
        for i,p in enumerate(s.p):
            if p['neg']:t=np.clip((L[i]*-1-D+.02)/.02,0,1)*(L[i]<.012);C=C*(1-t[:,None])+p['c']*t[:,None]
        Ab=np.stack([s.campo_b(P,i) for i in pos],-1) if s.plano else A;mb=Ab.min(1,keepdims=True);w=np.exp(-(Ab-mb)/.035);W=np.zeros((len(P),len(s.b)),'f4')
        for j,i in enumerate(pos):W[:,s.p[i]['b']]+=w[:,j]
        ao=np.ones(len(P),'f4')
        for h,g in((.04,.35),(.1,.4),(.22,.35)):ao-=g*np.clip((h-s.campo(E+N*h))/h,0,1)
        if s.pt:C=s.pt(E,N,C)
        yk=(E[:,1]-E[:,1].min())/max(1e-3,np.ptp(E[:,1]));C=C*(1-s.aoF+s.aoF*np.clip(ao,.12,1))[:,None]*(.86+.2*yk)[:,None]
        s.parts.insert(0,dict(P=P,N=N,C=np.clip(C,0,1),W=W,T=T,g=0,th=np.ones(len(P))));bpy.data.objects.remove(o)
    def campo_b(s,P,i):return s._d(s.p[i],P)
    # ---- peças
    def _part(s,P,T,C,b,glow=0,plano=0,th=1,W=None,ao=1):
        P=np.array(P,'f4');T=np.array(T,'i4');C=np.array(C,'f4')
        if C.ndim==1:C=np.repeat(C[None],len(P),0)
        if W is None:W=np.zeros((len(P),len(s.b)),'f4');W[:,s.bi(b)]=1
        fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
        if plano:N=np.repeat(fn/np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-9),3,0);P,C,W=P[T].reshape(-1,3),C[T].reshape(-1,3),W[T].reshape(-1,W.shape[1]);T=np.arange(len(P)).reshape(-1,3)
        else:
            N=np.zeros_like(P)
            for i in range(3):np.add.at(N,T[:,i],fn)
            N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
        s.parts.append(dict(P=P,N=N,C=C,W=W,T=T,g=glow,th=np.full(len(P),th,'f4'),ao=ao and not glow));return s
    def _bm(s,bm,b,col,M=None,**o):
        if M is not None:bm.transform(M)
        bmesh.ops.triangulate(bm,faces=bm.faces[:]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        if bm.calc_volume(signed=True)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
        bm.verts.ensure_lookup_table();P=[tuple(v.co) for v in bm.verts];T=[[v.index for v in f.verts] for f in bm.faces];bm.free()
        c=col(np.array(P,'f4')) if callable(col) else hx(col);return s._part(P,T,c,b,**o)
    def M(s,c=(0,0,0),ro=(0,0,0),e=1):
        e=e if hasattr(e,'__len__') else(e,)*3;return Matrix.Translation(Vector([float(x) for x in c]))@Euler(ro,'YXZ').to_matrix().to_4x4()@Matrix.Diagonal((*e,1))
    def esf(s,b,c,r,col,ro=(0,0,0),n=2,**o):
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=n,radius=1);return s._bm(bm,b,col,s.M(c,ro,r),**o)
    def pedra(s,b,c,r,col,ro=(0,0,0),n=1,j=.22,**o):
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=n,radius=1)
        for v in bm.verts:v.co*=1+s.rnd.uniform(-j,j)
        return s._bm(bm,b,col,s.M(c,ro,r),plano=1,**o)
    def bloco(s,b,c,m,bev,col,ro=(0,0,0),seg=2,**o):
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=2);bmesh.ops.scale(bm,vec=m,verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,affect='EDGES',profile=.6);return s._bm(bm,b,col,s.M(c,ro),**o)
    def placa(s,b,pts,esp,col,c=(0,0,0),ro=(0,0,0),bev=.012,curva=0,**o):# contorno em XY, espessura em Z
        bm=bmesh.new();f=bm.faces.new([bm.verts.new((x,y,-esp/2)) for x,y in pts]);r=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,0,esp),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)])
        if bev:bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle(0)>.7],offset=min(bev,esp*.45),segments=2,affect='EDGES',profile=.6)
        if curva:
            bmesh.ops.triangulate(bm,faces=bm.faces[:]);bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.09],cuts=2)
            for v in bm.verts:v.co.z-=curva*(v.co.x**2+.4*v.co.y**2)
        return s._bm(bm,b,col,s.M(c,ro),**o)
    def torno(s,b,prof,col,c=(0,0,0),ro=(0,0,0),n=16,e=1,**o):# perfil (raio,y)
        P=[];T=[]
        for r,y in prof:P+= [(r*sin(i/n*2*pi),y,r*cos(i/n*2*pi)) for i in range(n)]
        bm=bmesh.new();v=[bm.verts.new(p) for p in P]
        for j in range(len(prof)-1):
            for i in range(n):
                q=[v[j*n+i],v[j*n+(i+1)%n],v[(j+1)*n+(i+1)%n],v[(j+1)*n+i]]
                try:bm.faces.new(q)
                except ValueError:pass
        bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-4);bmesh.ops.holes_fill(bm,edges=[x for x in bm.edges if x.is_boundary],sides=99);return s._bm(bm,b,col,s.M(c,ro,e),**o)
    def aro(s,b,c,Ra,r,col,ro=(0,0,0),n=22,m=7,arco=2*pi,**o):
        P=[];T=[];k=n if arco>6.2 else n+1
        for i in range(k):
            a=i/n*arco
            for j in range(m):q=j/m*2*pi;P.append(((Ra+r*cos(q))*sin(a),r*sin(q),(Ra+r*cos(q))*cos(a)))
        for i in range(n):
            for j in range(m):a,b2=i*m+j,((i+1)%k)*m+j;c2,d=i*m+(j+1)%m,((i+1)%k)*m+(j+1)%m;T+=[(a,b2,c2),(c2,b2,d)]
        A=np.array(P,'f4')@rot(ro).T+V(*c);C=hx(col);T=np.array(T);fn=np.cross(A[T[:,1]]-A[T[:,0]],A[T[:,2]]-A[T[:,0]]);ce=A[T].mean(1)
        an=np.arctan2(*( ((ce-V(*c))@rot(ro))[:,[0,2]].T));ei=(np.stack([np.sin(an)*Ra,0*an,np.cos(an)*Ra],-1)@rot(ro).T+V(*c));
        if ((ce-ei)*fn).sum()<0:T=T[:,::-1]
        return s._part(A,T,C,b,**o)
    def tubo(s,b,pts,rs,col,col2=None,n=7,seg=None,anel=None,**o):# curva suave; b pode ser lista de ossos ao longo
        P=np.array(pts,'f4');m=len(P);seg=seg or max(6,(m-1)*4);R=np.interp(np.linspace(0,m-1,seg+1),range(m),rs)
        def cr(t):
            i=min(int(t),m-2);f=t-i;a,q,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,m-1)];return .5*((2*q)+(c-a)*f+(2*a-5*q+4*c-d)*f*f+(3*q-a-3*c+d)*f**3)
        Q=np.array([cr(t) for t in np.linspace(0,m-1,seg+1)]);tg=np.gradient(Q,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True)+1e-9;u=np.cross(tg[0],V(0,0,1) if abs(tg[0][2])<.8 else V(1,0,0));vs=[];cs=[];ts=[]
        for i in range(seg+1):
            u=u-tg[i]*(u@tg[i]);u/=np.linalg.norm(u)+1e-9;w=np.cross(tg[i],u);rr=R[i]*(1+(anel*(1 if i%2 else -1) if anel else 0))
            for j in range(n):a=j/n*2*pi;vs.append(Q[i]+(u*cos(a)+w*sin(a))*rr);cs.append(mx(col,col2 or col,i/seg));ts.append(i/seg)
        T=[]
        for i in range(seg):
            for j in range(n):a,d=i*n+j,(i+1)*n+j;c,e=i*n+(j+1)%n,(i+1)*n+(j+1)%n;T+=[(a,c,d),(c,e,d)]
        for k,i in((0,0),(1,seg)):
            z=len(vs);vs.append(Q[i]+tg[i]*(R[i]*.6 if k else -R[i]*.3));cs.append(mx(col,col2 or col,i/seg));ts.append(i/seg)
            for j in range(n):a,c=i*n+j,i*n+(j+1)%n;T.append((a,z,c) if not k else(a,c,z))
        W=None
        if isinstance(b,(list,tuple)):
            W=np.zeros((len(vs),len(s.b)),'f4');L=[s.bi(x) for x in b]
            for i,t in enumerate(ts):f=np.clip(t*len(L)-.5,0,len(L)-1);a=int(f);W[i,L[a]]+=1-(f-a);W[i,L[min(a+1,len(L)-1)]]+=f-a
            b=b[0]
        return s._part(vs,T,cs,b,W=W,**o)
    def folha(s,b,c,dr,comp,larg,col,col2=None,cima=(0,1,0),curva=.25,esp=.02,**o):
        d=V(*dr);d/=np.linalg.norm(d);u=np.cross(d,V(*cima));u/=np.linalg.norm(u)+1e-6;n=np.cross(u,d);vs=[];cs=[];T=[];m=6
        for i in range(m+1):
            t=i/m;w=larg*sin(pi*min(1,t**.75))*(1-.15*t)+.004;ce=V(*c)+d*comp*t+n*(-curva*comp*t*t)
            for j,(a,z) in enumerate(((-1,0),(0,esp),(1,0),(0,-esp))):vs.append(ce+u*w*a+n*(z*(1-t*.7)-abs(a)*-.12*w));cs.append(mx(col,col2 or col,t)*(1.0 if j!=1 else 1.1))
        for i in range(m):
            for j in range(4):a,b2=i*4+j,i*4+(j+1)%4;T+=[(a,b2,a+4),(b2,b2+4,a+4)]
        T+=[(0,3,1),(1,3,2),(m*4,m*4+1,m*4+3),(m*4+1,m*4+2,m*4+3)];T=np.array(T);A=np.array(vs,'f4');vol=(np.cross(A[T[:,0]],A[T[:,1]])*A[T[:,2]]).sum()
        q=A.mean(0);B=A-q;vol=(np.cross(B[T[:,0]],B[T[:,1]])*B[T[:,2]]).sum()
        return s._part(vs,T if vol>0 else T[:,::-1],np.clip(cs,0,1),b,**o)
    # olho: branco, íris, pupila, brilho e pálpebra. dr = para onde olha
    def olho(s,b,c,r,iris='#3a2a1a',branco='#fffdf0',dr=(0,0,1),pup=.5,fenda=0,palp=None,ang=0,glow=0,ab=.35,ir=.68):
        d=V(*dr);d/=np.linalg.norm(d);c=V(*c);ry=math.atan2(d[0],d[2]);rx=-math.asin(d[1]);ro=(rx,ry,0);R=rot(ro);at=lambda x,y,z:tuple(c+R@V(x,y,z)*r)
        s.esf(b,c,(r,r,r*.62),branco,ro,n=2,glow=glow,th=.5)
        s.esf(b,at(0,0,.36),(r*ir,r*ir,r*.34),iris,ro,n=2,th=0,glow=glow);s.esf(b,at(0,0,.5),(r*(pup*.35 if fenda else pup),r*pup*(1.25 if fenda else 1),r*.24),'#0d0a12',ro,n=2,th=0)
        s.esf(b,at(.24,.3,.66),(r*.17,r*.17,r*.1),'#ffffff',ro,n=1,th=0,glow=1)
        if palp:
            bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1.13);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,ab,0),plane_no=(0,1,0),clear_inner=True);bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=99)
            s._bm(bm,b,palp,Matrix.Translation(Vector([float(x) for x in c]))@Euler(ro,'YXZ').to_matrix().to_4x4()@Euler((0,0,-ang)).to_matrix().to_4x4()@Matrix.Diagonal((r*1.03,r*1.03,r*.72,1)),th=.6)
        return s
    # ---- saída
    def salva(s):
        if s.p:s.corpo()
        R={}
        for g in(0,1):
            L=[q for q in s.parts if q['g']==g]
            if not L:continue
            if s.p:
                for q in L[1:] if g==0 else []:
                    if q.get('ao'):a=np.clip((.07-(-s.campo(q['P']+q['N']*.07)+.07))/.07+1,0,1);d=np.clip(s.campo(q['P']+q['N']*.08)/.08,0,1);q['C']=q['C']*(.55+.45*d)[:,None]
            P=np.concatenate([q['P'] for q in L]);N=np.concatenate([q['N'] for q in L]);C=np.concatenate([np.clip(q['C'],0,1) for q in L]);W=np.concatenate([q['W'] for q in L]);th=np.concatenate([q['th'] for q in L]);T=[];o=0
            for q in L:T.append(q['T']+o);o+=len(q['P'])
            T=np.concatenate(T);assert len(P)<65535,len(P);k=np.argsort(-W,1)[:,:2];w=np.take_along_axis(W,k,1);w/=np.maximum(w.sum(1,keepdims=True),1e-9);e=float(np.abs(P).max())
            b=lambda a:base64.b64encode(a.tobytes()).decode()
            R['mg'[g]]=dict(n=len(P),e=round(e/32000,9),p=b(np.round(P/e*32000).astype('<i2')),N=b(np.concatenate([np.round(N*127),np.round(th*127)[:,None]],1).astype('i1')),c=b(np.round(C*255).astype('u1')),i=b(k.astype('u1')),w=b(np.round(w*255).astype('u1')),t=b(T.astype('<u2')));print(s.id,'mg'[g],len(P),'v',len(T),'t')
        abs_={n:p for n,_,p in s.b};bn=[[n,p,*[round(float(x),4) for x in (q-(abs_[p] if p else 0))]] for n,p,q in s.b]
        open(f'out/{s.id}.js','w').write('// Modelado no Blender (bl/bi).\nexport default '+json.dumps(dict(k=s.kind,h=s.h,b=bn,**R),separators=(',',':'))+'\n')
def humano(b='n',lt=None):
    D=dict(n=(.52,.5,.31,.25,.23,.1,.05,0),big=(.5,.66,.54,.34,.32,.15,.2,.06),small=(.26,.36,.3,.19,.17,.09,.05,0))[b];leg,to,sx,ua,fa,l,hd,hz=D;h=leg+.1;sp=h+.06;y=sp+to-.09;l=(lt or l)*1.25
    return[('root',None,0,0,0),('hips','root',0,h,0),('spine','hips',0,sp,0),('head','spine',0,sp+to+hd,hz)]+[x for s,k in((-1,'R'),(1,'L')) for x in(('arm'+k,'spine',s*sx,y,0),('fore'+k,'arm'+k,s*sx,y-ua,0),('hand'+k,'fore'+k,s*sx,y-ua-fa,0),('w'+k,'hand'+k,s*sx,y-ua-fa-.03,0),('leg'+k,'hips',s*l,h,0),('shin'+k,'leg'+k,s*l,h-leg*.5,0))]
CAPA=lambda y,z:[('cape1','spine',0,y,z),('cape2','cape1',0,y-.32,z-.02),('cape3','cape2',0,y-.62,z-.04)]
