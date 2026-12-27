# Peças da tela de heróis: relevos esculpidos no Blender (altura a partir de desenho próprio), renderizados no Cycles.
import bpy,sys,io,math,cairosvg,cv2,numpy as np
from PIL import Image
only=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
rng=np.random.default_rng(5)
def lin(h):
    f=lambda v:((v/12.92) if v<=.04045 else ((v+.055)/1.055)**2.4);return tuple(f(int(h[i:i+2],16)/255) for i in(1,3,5))
def ras(svg,vb,W,H):
    p=cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb[0]} {vb[1]}" fill="#fff" stroke-linejoin="round" stroke-linecap="round">{svg}</svg>'.encode(),output_width=W,output_height=H)
    return np.array(Image.open(io.BytesIO(p)).convert('RGBA'))[...,3].astype(np.float32)/255
def noise(W,H,s):
    n=np.zeros((H,W),np.float32);a=1
    for k in range(4):
        q=max(2,int(s/2**k));n+=a*cv2.resize(rng.random((H//q+3,W//q+3)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC);a*=.5
    return n/1.9-.5
def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=28;s.cycles.use_denoising=True;s.render.film_transparent=True;s.view_settings.view_transform='Standard';s.cycles.max_bounces=4
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];g=nt.nodes.new('ShaderNodeTexGradient');tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');cr=nt.nodes.new('ShaderNodeValToRGB')
    # céu em degradê: claro em cima (y+), quente embaixo — dá o reflexo "pintado" no metal
    mp.inputs['Rotation'].default_value=(0,0,math.pi/2);mp.inputs['Location'].default_value=(.5,0,0);mp.inputs['Scale'].default_value=(.5,.5,.5);nt.links.new(tc.outputs['Generated'],mp.inputs[0]);nt.links.new(mp.outputs[0],g.inputs[0]);nt.links.new(g.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0])
    e=cr.color_ramp;e.elements[0].color=(.95,.98,1,1);e.elements[0].position=.25;e.elements[1].color=(.10,.07,.09,1);e.elements[1].position=.8;bg.inputs[1].default_value=.85
    def sun(rot,en,c,a):
        l=bpy.data.lights.new('s','SUN');l.energy=en;l.color=c;l.angle=a;o=bpy.data.objects.new('s',l);o.rotation_euler=rot;s.collection.objects.link(o)
    sun((-.85,-.42,0),3.1,(1,.95,.86),.12);sun((.9,.5,0),.5,(.6,.75,1),.5)
    return s
def rel(s,svg,vb,W,H,col,h=.1,r=.08,prof='ch',z=0,metal=0,rough=.5,ns=0,nsz=60,carve=None,cd=.02,cr=.01,emit=0,vc=.0,k=2):
    gw,gh=int(W*k),int(H*k);m=ras(svg,vb,gw,gh);b=(m>.5).astype(np.uint8);px=vb[0]/100/gw # 100 un svg = 1 BU
    d=cv2.distanceTransform(cv2.copyMakeBorder(b,1,1,1,1,cv2.BORDER_CONSTANT),cv2.DIST_L2,5)[1:-1,1:-1]*px;t=np.clip(d/r,0,1)
    Z=h*(t if prof=='ch' else np.sqrt(np.clip(1-(1-t)**2,0,1)));Z=cv2.GaussianBlur(Z,(0,0),1.6 if prof=='ch' else 2.4)
    if ns:Z+=ns*noise(gw,gh,nsz*k)*np.clip(d/.03,0,1)
    if carve:
        c=(ras(carve,vb,gw,gh)>.5).astype(np.uint8);dc=cv2.distanceTransform(c,cv2.DIST_L2,5)*px;Z-=cv2.GaussianBlur(cd*np.clip(dc/cr,0,1),(0,0),1.2)
    ys,xs=np.nonzero(b);idx=-np.ones((gh,gw),np.int64);idx[ys,xs]=np.arange(len(ys))
    X=(xs+.5-gw/2)*px;Y=-(ys+.5-gh/2)*px;P=np.stack([X,Y,z+Z[ys,xs]],1).astype(np.float32)
    q=np.stack([idx[:-1,:-1],idx[1:,:-1],idx[1:,1:],idx[:-1,1:]],-1).reshape(-1,4);q=q[(q>=0).all(1)]
    me=bpy.data.meshes.new('r');me.vertices.add(len(P));me.vertices.foreach_set('co',P.ravel());me.loops.add(q.size);me.loops.foreach_set('vertex_index',q.ravel().astype(np.int32));me.polygons.add(len(q));me.polygons.foreach_set('loop_start',np.arange(0,q.size,4,dtype=np.int32));me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',np.ones(len(q),bool))
    mt=bpy.data.materials.new('m');mt.use_nodes=True;nt=mt.node_tree;p=nt.nodes['Principled BSDF'];c=lin(col);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough;p.inputs['Specular IOR Level'].default_value=.12 if rough>=.75 else .5
    if vc: # variação pintada: mais claro em cima, manchas
        f=(1+vc*noise(gw,gh,40*k)*2+vc*.8*(.5-np.arange(gh)[:,None]/gh))[ys,xs];a=me.color_attributes.new('C','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([np.clip(np.array(c)[None]*f[:,None],0,1),np.ones((len(f),1))],1).astype(np.float32).ravel());v=nt.nodes.new('ShaderNodeVertexColor');v.layer_name='C';nt.links.new(v.outputs[0],p.inputs['Base Color'])
    else:p.inputs['Base Color'].default_value=(*c,1)
    if emit:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emit
    me.materials.append(mt);o=bpy.data.objects.new('r',me);s.collection.objects.link(o);return o
OUT='/home/claude/heroes-legacy/ui/'
import os;os.makedirs(OUT,exist_ok=True)
HD=2 # arte em Full HD: o dobro do tamanho desenhado
def out(s,name,vb,W,H,linha=3,q=88):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(vb)/100;o=bpy.data.objects.new('c',c);o.location=(0,0,5);s.collection.objects.link(o);s.camera=o;linha*=HD;s.render.resolution_x=W*HD;s.render.resolution_y=H*HD;s.render.filepath='/home/claude/bl/ui/'+name+'.png';bpy.ops.render.render(write_still=True)
    im=np.array(Image.open(s.render.filepath).convert('RGBA')).astype(np.float32)/255
    # reforço de cor + contorno escuro, como a arte do jogo
    g=im[...,:3].mean(-1,keepdims=True);im[...,:3]=np.clip(g+(im[...,:3]-g)*1.22,0,1)
    if linha:
        a=im[...,3:];d=cv2.dilate(im[...,3],cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(linha*2+1,)*2))[...,None];d=cv2.GaussianBlur(d,(0,0),.7*HD)[...,None];oa=np.maximum(a,d);rgb=(im[...,:3]*a+np.array([.085,.04,.025])*(oa-a))/np.maximum(oa,1e-4);im=np.concatenate([rgb,oa],-1)
    Image.fromarray((im*255+.5).astype(np.uint8)).save(OUT+name+'.webp',quality=q,alpha_quality=95,method=6);print('ok',name,flush=True)
A={}
BR='#c98b45';BR2='#8a5526';OU='#f0b43c';FE='#8796a6';MAD='#4a2917'
def oc(x,y,w,h,c):return f'M{x+c} {y}H{x+w-c}L{x+w} {y+c}V{y+h-c}L{x+w-c} {y+h}H{x+c}L{x} {y+h-c}V{y+c}Z'
def anel(a,b):return f'<path fill-rule="evenodd" d="{a}{b}"/>'
def rb(x,y,r=2.6):return f'<circle cx="{x}" cy="{y}" r="{r}"/>'
# ---- quadro grande (9 partes, borda 60 de 300)
def quadro(s,furo=0):
    vb=(300,300);W=H=300;a=(vb,W,H)
    if not furo:rel(s,f'<path d="{oc(9,9,282,282,18)}"/>',*a,'#40210f',h=.04,r=.03,rough=.75,z=0,vc=.12)
    rel(s,anel(oc(5,5,290,290,20),oc(20,20,260,260,13)),*a,BR,h=.13,r=.055,metal=.55,rough=.36,z=.05,vc=.12)
    rel(s,anel(oc(20,20,260,260,13),oc(25,25,250,250,11)),*a,BR2,h=.05,r=.02,metal=.5,rough=.4,z=.05)
    # cantoneiras com cravo
    for sx,sy in((1,1),(-1,1),(1,-1),(-1,-1)):
        T=f'translate({150-150*sx} {150-150*sy}) scale({sx} {sy})'
        rel(s,f'<g transform="{T}"><path d="M3 24L24 3H52L46 12L52 21H31L21 31V52L12 46L3 52Z"/></g>',*a,'#e2a24c',h=.13,r=.045,metal=.6,rough=.3,z=.12,carve=f'<g transform="{T}" fill="none" stroke="#fff" stroke-width="2"><path d="M10 40V27L27 10H40"/></g>',cd=.03)
        rel(s,f'<g transform="{T}">{rb(20.5,20.5,5.2)}</g>',*a,'#5fd0d8',h=.09,r=.05,prof='r',rough=.12,z=.22,metal=.1)
    out(s,'moldura' if furo else 'quadro',vb,W,H,2)
A['quadro']=quadro;A['moldura']=lambda s:quadro(s,1)
# ---- cartão de ferro (borda 36 de 180)
def cartao(s):
    vb=(180,180);a=(vb,180,180)
    rel(s,f'<path d="{oc(6,6,168,168,12)}"/>',*a,'#4a2f1c',h=.03,r=.03,rough=.8,vc=.12)
    rel(s,anel(oc(4,4,172,172,13),oc(14,14,152,152,8)),*a,FE,h=.1,r=.04,metal=.5,rough=.4,z=.04,vc=.14)
    for sx,sy in((1,1),(-1,1),(1,-1),(-1,-1)):
        T=f'translate({90-90*sx} {90-90*sy}) scale({sx} {sy})';rel(s,f'<g transform="{T}"><path d="M3 17L17 3H31L25 15L15 25L3 31Z"/></g>',*a,'#aebccb',h=.1,r=.04,metal=.55,rough=.33,z=.1)
    out(s,'cartao',vb,180,180,2)
A['cartao']=cartao
def placa(s): # placa do nome (borda 24 de 120x72)
    vb=(120,72);a=(vb,240,144)
    rel(s,f'<path d="{oc(4,4,112,64,7)}"/>',*a,'#c9966c',h=.07,r=.05,rough=.7,ns=.012,nsz=26,vc=.14,carve='<g fill="none" stroke="#fff" stroke-width="1"><path d="M8 20l7 4 2 7M112 50l-8-3-3-6"/></g>',cd=.02)
    out(s,'placa',vb,240,144,3)
A['placa']=placa
# ---- laje de pedra do destaque
def pedra(s): # laje de pedra (borda 40 de 200)
    vb=(200,200);a=(vb,200,200)
    rel(s,f'<path d="{oc(3,3,194,194,15)}"/>',*a,'#5d626c',h=.12,r=.05,rough=.85,ns=.02,nsz=60,vc=.12)
    out(s,'pedra',vb,200,200,2)
A['pedra']=pedra
def engre(s):
    vb=(130,130);a=(vb,200,200);c=(65,65);d=''.join(f'<rect x="59" y="3" width="12" height="14" rx="2" transform="rotate({i*30} 65 65)"/>' for i in range(12))
    rel(s,f'<path fill-rule="evenodd" d="M65 11a54 54 0 100 108 54 54 0 100-108zM65 22a43 43 0 110 86 43 43 0 110-86z"/>{d}',*a,'#7d8594',h=.13,r=.035,rough=.7,z=.08,ns=.012,nsz=24,vc=.16)
    rel(s,'<circle cx="65" cy="65" r="44"/>',*a,'#1d1f29',h=.01,r=.02,rough=.9,z=.09);out(s,'engrenagem',vb,200,200,2)
A['engrenagem']=engre
def hexp(cx,cy,r):return 'M'+'L'.join(f'{cx+r*math.sin(i*math.pi/3):.2f} {cy-r*math.cos(i*math.pi/3):.2f}' for i in range(6))+'Z'
def hexa(nome,ar,mi,lu):
    def f(s):
        vb=(100,108);a=(vb,170,184);cx,cy=50,54
        rel(s,f'<path d="{hexp(cx,cy,50)}"/>',*a,ar,h=.14,r=.075,metal=.45 if lu else .1,rough=.36 if lu else .8,ns=0 if lu else .02,nsz=22,vc=.12)
        rel(s,anel(hexp(cx,cy,42),hexp(cx,cy,37)),*a,OU if lu else BR2,h=.05,r=.022,metal=.6,rough=.3,z=.13)
        rel(s,f'<path d="{hexp(cx,cy,37)}"/>',*a,mi,h=.03,r=.2,prof='r',rough=.28 if lu else .9,z=.135 if lu else .215,metal=.1,vc=.25,carve=None if lu else f'<path d="{hexp(cx,cy,30)}"/>',cd=.05,cr=.03)
        out(s,nome,vb,170,184,3)
    A[nome]=f
hexa('hex0','#5b5450','#30221b',0)
for n,(c1,c2) in enumerate([('#8c98a4','#6c7884'),('#5fae6a','#2f8a4a'),('#4f93d8','#1f62b4'),('#a566d8','#6d2fae'),('#e8a03a','#c25e14')],1):hexa(f'hex{n}',c1,c2,1)
# ---- medalhões do menu (viewBox 100)
def med(s,a):
    rel(s,'<path fill-rule="evenodd" d="M50 5a45 45 0 100 90 45 45 0 100-90zM50 13a37 37 0 110 74 37 37 0 110-74z"/>',*a,BR,h=.1,r=.035,metal=.55,rough=.34,vc=.1)
    rel(s,'<circle cx="50" cy="50" r="38"/>',*a,'#46200f',h=.02,r=.3,prof='r',rough=.6)
Z=.16
def icone(n,f,m=1):
    def g(s):
        vb=(100,100);a=(vb,200,200)
        if m:med(s,a)
        f(s,a);out(s,n,vb,200,200,4)
    A[n]=g
def livro(s,a):
    R='<g transform="rotate(-9 50 50)">%s</g>';r=lambda d,c,**k:rel(s,R%d,*a,c,**k)
    r('<path d="M24 14h50l6 6v62H30l-6-6z"/>','#3b2f8f',h=.12,r=.05,z=Z,rough=.5)
    r('<path d="M29 76h50v9H33z"/>','#f6e4bd',h=.1,r=.03,z=Z+.02,carve='<g stroke="#fff" stroke-width="1"><path d="M25 87l52-8M25 90l54-8"/></g>')
    r('<rect x="24" y="12" width="52" height="64" rx="4"/>','#6a58d8',h=.13,r=.05,z=Z+.1,rough=.42,vc=.15,carve='<g transform="rotate(-9 50 50)" fill="none" stroke="#fff" stroke-width="1.6"><rect x="35" y="18" width="36" height="52" rx="3"/></g>')
    r('<path d="M24 12h9v64h-9zM76 12v14L62 12zM76 76V62L62 76z"/>',OU,h=.09,r=.03,z=Z+.17,metal=.6,rough=.28)
    r('<path d="M53 26l14 18-14 18-14-18z"/>',OU,h=.08,r=.03,z=Z+.17,metal=.6,rough=.28);r('<path d="M53 33l8.500 11-8.500 11-8.500-11z"/>','#4fe0ea',h=.1,r=.08,z=Z+.22,rough=.1)
icone('i-atributos',livro)
def chama(s,a):
    r=lambda d,c,**k:rel(s,d,*a,c,**k)
    r('<path d="M50 4C56 18 76 28 76 52C76 70 64 80 50 80S24 70 24 52C24 42 29 36 34 28C36 36 39 38 42 38C40 26 44 12 50 4Z"/>','#1583d8',h=.18,r=.16,prof='r',z=Z,rough=.3,emit=.35)
    r('<path d="M52 24C56 34 67 40 67 55C67 67 60 74 50 74S33 67 33 56C33 50 36 46 39 42C41 47 44 49 47 48C45 40 48 30 52 24Z"/>','#35d4ff',h=.14,r=.12,prof='r',z=Z+.15,rough=.25,emit=.5)
    r('<path d="M52 46C54 52 59 55 59 62C59 69 55 72 50 72S42 69 42 63C42 59 46 57 48 56C50 53 51 50 52 46Z"/>','#eaffff',h=.1,r=.08,prof='r',z=Z+.27,rough=.2,emit=.7)
    r('<path d="M20 68C28 76 38 79 50 79S72 76 80 68L73 85C66 92 58 95 50 95S34 92 27 85Z"/>',OU,h=.16,r=.1,prof='r',z=Z+.2,metal=.6,rough=.28,carve='<g fill="none" stroke="#fff" stroke-width="2"><path d="M29 81c12 7 30 7 42 0"/></g>')
    r(rb(50,87,4.5),'#ff5a7a',h=.09,r=.04,prof='r',z=Z+.36,rough=.12)
icone('i-poderes',chama)
def peito(s,a):
    r=lambda d,c,**k:rel(s,d,*a,c,**k)
    r('<path d="M34 16L40 24Q50 32 60 24L66 16L78 24L74 46Q76 58 70 72Q60 84 50 88Q40 84 30 72Q24 58 26 46L22 24Z"/>','#8fa6bd',h=.24,r=.24,prof='r',z=Z,metal=.55,rough=.3,vc=.1,carve='<g fill="none" stroke="#fff" stroke-width="1.8"><path d="M50 32V84M30 44Q40 58 49 54M70 44Q60 58 51 54M32 64q9 6 17 4M68 64q-9 6-17 4"/></g>',cd=.045)
    for t in('','translate(100 0) scale(-1 1)'):
        T=f'<g transform="{t}">%s</g>' if t else '%s';r(T%'<path d="M10 40C8 24 18 12 34 14C36 26 34 38 26 46Z"/>','#b9cadb',h=.24,r=.14,prof='r',z=Z+.1,metal=.55,rough=.26,carve=T%'<path fill="none" stroke="#fff" stroke-width="1.8" d="M14 34C16 26 22 20 32 19"/>',cd=.04);r(T%'<path d="M10 40L26 46L25 50L9 44Z"/>',OU,h=.12,r=.02,z=Z+.16,metal=.6,rough=.28)
    r('<path d="M50 36l9 9-9 12-9-12z"/>',OU,h=.08,r=.03,z=Z+.24,metal=.6,rough=.28);r('<path d="M50 40l5.500 5.500L50 53l-5.500-7.500z"/>','#ff6a4a',h=.08,r=.05,z=Z+.29,rough=.1)
    r('<path d="M31 72Q50 82 69 72L71 79Q50 90 29 79Z"/>',OU,h=.1,r=.03,z=Z+.17,metal=.6,rough=.28)
icone('i-itens',peito)
def manto(s,a):
    r=lambda d,c,**k:rel(s,d,*a,c,**k)
    r('<path d="M34 24Q50 32 66 24Q80 50 84 82Q74 92 66 84Q58 94 50 85Q42 94 34 84Q26 92 16 82Q20 50 34 24Z"/>','#c23a6a',h=.2,r=.14,prof='r',z=Z,rough=.5,vc=.12,carve='<g fill="none" stroke="#fff" stroke-width="3"><path d="M40 34Q34 58 34 82M60 34Q66 58 66 82M50 36V83"/></g>',cd=.07,cr=.015)
    r('<path d="M28 26Q34 10 50 10T72 26Q66 38 50 38T28 26Z"/>','#e05a88',h=.2,r=.12,prof='r',z=Z+.12,rough=.5);r('<ellipse cx="50" cy="22" rx="14" ry="8"/>','#3a0e22',h=.02,r=.05,z=Z+.31)
    r('<path d="M36 33Q50 42 64 33L66 38Q50 48 34 38Z"/>',OU,h=.08,r=.025,z=Z+.28,metal=.6,rough=.28);r(rb(50,41,6.5),OU,h=.1,r=.04,prof='r',z=Z+.3,metal=.6,rough=.25);r(rb(50,41,3.8),'#5fe0a0',h=.07,r=.04,prof='r',z=Z+.38,rough=.1)
icone('i-trajes',manto)
def perg(s,a):
    R='<g transform="rotate(8 50 50)">%s</g>';r=lambda d,c,**k:rel(s,R%d,*a,c,**k)
    r('<path d="M26 20H74V80H26Z"/>','#f2dcae',h=.06,r=.02,z=Z,rough=.7,ns=.02,nsz=30,vc=.12,carve=R%'<g fill="none" stroke="#fff" stroke-width="2.4"><path d="M34 34h32M34 43h32M34 52h24"/></g>',cd=.03)
    for y in(18,82):
        r(f'<rect x="20" y="{y-8}" width="60" height="16" rx="7"/>','#dcbb82',h=.2,r=.08,prof='r',z=Z,rough=.6);r(f'<rect x="12" y="{y-5.500}" width="11" height="11" rx="4"/><rect x="77" y="{y-5.500}" width="11" height="11" rx="4"/>',OU,h=.18,r=.05,prof='r',z=Z,metal=.6,rough=.28)
    r('<circle cx="63" cy="65" r="9.500"/>','#d8362e',h=.12,r=.05,prof='r',z=Z+.06,rough=.35,carve=R%'<path d="M63 59l1.800 4 4.200.400-3.200 2.800 1 4.200-3.800-2.300-3.800 2.300 1-4.200-3.200-2.800 4.200-.400z"/>',cd=.03)
icone('i-historia',perg)
# ---- emblemas de classe (vb 100, sem medalhão)
def base(s,a,c):
    rel(s,f'<path d="{oc(4,4,92,92,12)}"/>',*a,BR,h=.12,r=.06,metal=.55,rough=.36);rel(s,f'<path d="{oc(13,13,74,74,8)}"/>',*a,c,h=.02,r=.3,prof='r',z=.125,rough=.6,vc=.2)
def cls(n,c,f):
    def g(s):
        vb=(100,100);a=(vb,120,120);base(s,a,c);f(lambda d,c,**k:rel(s,d,*a,c,**{'z':.15,**k}));out(s,'c-'+n,vb,120,120,3)
    A['c-'+n]=g
M=dict(metal=.55,rough=.28);D=dict(h=.18,r=.14,prof='r')
def elmo(r):r('<path d="M50 16C70 16 78 32 78 50V78L60 84V58L78 50H22L40 58V84L22 78V50C22 32 30 16 50 16Z"/>','#b8c6d6',**D,**M);r('<path d="M45 10H55V52L50 60L45 52Z"/>',OU,h=.12,r=.04,z=.28,**M)
def torre(r):r('<path d="M50 14L80 22V52C80 70 66 82 50 88C34 82 20 70 20 52V22Z"/>',OU,h=.12,r=.05,**M);r('<path d="M50 23L72 29V52C72 65 62 74 50 79C38 74 28 65 28 52V29Z"/>','#3f8fd0',h=.12,r=.12,prof='r',z=.22,rough=.35);r('<path d="M45 34H55V46H66V56H55V69H45V56H34V46H45Z"/>','#eef6ff',h=.07,r=.03,z=.33)
def cristal(r):r('<path d="M50 10L70 38L58 74H42L30 38Z"/>','#b06af0',h=.22,r=.18,rough=.1,emit=.12);r('<path d="M50 10L58 40L50 74L42 40Z"/>','#e2c0ff',h=.06,r=.05,z=.32,rough=.1);r('<path d="M26 70H74L68 86H32Z"/>',OU,h=.14,r=.05,z=.24,**M)
def alvo(r):r('<path fill-rule="evenodd" d="M50 14a36 36 0 100 72 36 36 0 100-72zM50 24a26 26 0 110 52 26 26 0 110-52z"/>',OU,h=.12,r=.04,**M);r(rb(50,50,26),'#f4ead2',h=.03,r=.05);r('<path fill-rule="evenodd" d="M50 31a19 19 0 100 38 19 19 0 100-38zM50 40a10 10 0 110 20 10 10 0 110-20z"/>','#3aa85a',h=.05,r=.03,z=.17);r(rb(50,50,8),'#ff5a3a',h=.08,r=.05,prof='r',z=.18)
def masc(r):r('<path d="M16 34Q32 24 50 32Q68 24 84 34Q86 58 70 68Q58 72 50 60Q42 72 30 68Q14 58 16 34Z"/>','#8a4fd8',**D,rough=.35,carve='<path d="M26 44Q36 40 44 50Q36 58 29 54ZM74 44Q64 40 56 50Q64 58 71 54Z"/>',cd=.16,cr=.02);r('<path d="M50 30L56 40L50 50L44 40Z"/>',OU,h=.08,r=.03,z=.3,**M)
def estr(r):r('<path d="M50 12L60 38L88 40L66 57L74 84L50 69L26 84L34 57L12 40L40 38Z"/>','#ffcf4a',h=.2,r=.13,rough=.25,metal=.3);r(rb(50,52,9),'#4fe0ea',h=.1,r=.07,prof='r',z=.3,rough=.1)
def folha(r):r('<path d="M50 82C20 62 14 46 16 34C20 18 40 16 50 32C60 16 80 18 84 34C86 46 80 62 50 82Z"/>','#ff6f8a',**D,rough=.28);r('<path d="M45 34H55V43H64V53H55V62H45V53H36V43H45Z"/>','#fff6f0',h=.08,r=.03,z=.3)
for n,c,f in(('guerreiro','#8a3a22',elmo),('tanque','#26486a',torre),('mago','#3f2568',cristal),('arqueiro','#2a5a36',alvo),('assassino','#2c2040',masc),('suporte','#1f5a66',estr),('curandeiro','#7a2540',folha)):cls(n,c,f)
def seta(s):
    vb=(60,100);a=(vb,108,180);rel(s,'<path d="M46 5L56 14V40L34 50L56 60V86L46 95L6 54V46Z"/>',*a,'#f0a33a',h=.2,r=.09,metal=.45,rough=.3,vc=.1);out(s,'seta',vb,108,180,4)
A['seta']=seta
def xis(s):
    vb=(100,100);a=(vb,130,130);rel(s,f'<path d="{oc(4,4,92,92,14)}"/>',*a,FE,h=.12,r=.06,rough=.45,metal=.4,ns=.01,nsz=20);rel(s,f'<path d="{oc(15,15,70,70,9)}"/>',*a,'#c22a1c',h=.1,r=.07,z=.1,rough=.4,vc=.25);rel(s,'<path d="M36 27L50 41L64 27L73 36L59 50L73 64L64 73L50 59L36 73L27 64L41 50L27 36Z"/>',*a,'#ffe2c4',h=.08,r=.04,z=.2,rough=.5);out(s,'fechar',vb,130,130,3)
A['fechar']=xis
def divi(s):
    vb=(300,30);a=(vb,600,60);d='<path d="M4 15L96 11.500L104 15L96 18.500Z"/><path d="M108 15L119 6L130 15L119 24Z"/>'
    rel(s,d+f'<g transform="translate(300 0) scale(-1 1)">{d}</g>',*a,'#f29a2e',h=.08,r=.04,metal=.4,rough=.3,emit=.25);out(s,'divisor',vb,600,60,2)
A['divisor']=divi

# ---- glifos de habilidade (fundo do elemento vem do CSS)
def gli(n,L):
    def g(s):
        vb=(100,100);a=(vb,120,120)
        for i,(d,c,k) in enumerate(L):rel(s,d if d[0]=='<' else f'<path d="{d}"/>',*a,c,**{'h':.2,'r':.13,'prof':'r','rough':.32,'z':.12*i,**k})
        out(s,'h-'+n,vb,120,120,4)
    A['h-'+n]=g
IV='#fff0cc'
def estrela(cx,cy,R,r,n,o=0):return 'M'+'L'.join(f'{cx+(R if i%2==0 else r)*math.sin(i*math.pi/n+o):.1f} {cy-(R if i%2==0 else r)*math.cos(i*math.pi/n+o):.1f}' for i in range(2*n))+'Z'
an=lambda cx,cy,R,r:f'<path fill-rule="evenodd" d="M{cx} {cy-R}a{R} {R} 0 100 {2*R} {R} {R} 0 100-{2*R}zM{cx} {cy-r}a{r} {r} 0 110 {2*r} {r} {r} 0 110-{2*r}z"/>'
gli('golpe',[(estrela(50,50,44,19,8),'#ff9a2a',{}),(estrela(50,50,29,13,8,.2),'#ffe07a',{}),(estrela(50,50,15,8,6),'#ffffff',{'h':.12})])
gli('area',[(an(50,50,43,34),'#ffb03a',{'r':.05,'h':.12}),(an(50,50,28,19),'#ffd35a',{'r':.05,'h':.12}),(rb(50,50,12),'#ffffff',{'h':.16})])
gli('linha',[('M8 20H34L56 50L34 80H8L28 50Z','#ffb03a',{}),('M44 20H68L92 50L68 80H44L66 50Z','#ffe9a8',{'z':.06})])
gli('cura',[('M38 10H62V38H90V62H62V90H38V62H10V38H38Z','#7be07a',{}),(estrela(50,50,20,8,4),'#ffffff',{'h':.12})])
gli('escudo',[('M50 8L86 20V48C86 72 70 84 50 94C30 84 14 72 14 48V20Z','#ffc04a',{'metal':.5}),('M50 20L75 29V49C75 66 64 75 50 81C36 75 25 66 25 49V29Z','#dff0ff',{'h':.16})])
gli('chama',[('M52 4C56 20 80 32 80 60C80 82 66 95 50 95S20 82 20 60C20 46 28 38 34 28C36 40 40 44 44 44C42 30 44 16 52 4Z','#ff6a1a',{}),('M52 40C56 50 66 56 66 70C66 82 60 88 50 88S34 82 34 70C34 62 40 58 43 52C45 56 48 56 49 55C48 50 49 44 52 40Z','#ffe05a',{})])
gli('gelo',[('<g fill="none" stroke="#fff" stroke-width="10">'+''.join(f'<path transform="rotate({i*60} 50 50)" d="M50 50V9M50 24L37 13M50 24L63 13"/>' for i in range(6))+'</g>','#bfeaff',{'r':.05,'h':.14}),(estrela(50,50,17,11,6),'#ffffff',{'h':.12})])
gli('veneno',[('M50 5C62 26 80 42 80 62C80 82 66 94 50 94S20 82 20 62C20 42 38 26 50 5Z','#8adf3a',{}),(rb(41,62,8)+rb(61,58,6)+rb(53,77,5),'#eaffc0',{'h':.1})])
gli('raio',[('M58 4L18 54H44L34 96L82 40H54L68 4Z','#ffd83a',{'r':.09}),])
gli('olho',[('M4 50Q50 4 96 50Q50 96 4 50Z',IV,{}),(rb(50,50,20),'#e0483a',{'h':.14}),('M50 34L55 50L50 66L45 50Z','#2a0c10',{'h':.05,'z':.36})])
gli('coracao',[('M50 92C16 68 8 48 10 34C14 14 38 10 50 30C62 10 86 14 90 34C92 48 84 68 50 92Z','#ff4f6a',{}),('M22 34Q26 24 36 26Q30 32 28 42Z','#ffd0da',{'h':.05,'z':.2})])
gli('subir',[('M50 6L88 46H66V60H34V46H12Z','#7be07a',{'r':.09}),('M34 66H66V76H34ZM34 82H66V93H34Z','#dfffb0',{'r':.04,'h':.14,'z':.02})])

# ---- glifos das runas
def gr(n,L):
    def g(s):
        vb=(100,100);a=(vb,110,110)
        for i,(d,c,k) in enumerate(L):rel(s,d if d[0]=='<' else f'<path d="{d}"/>',*a,c,**{'h':.16,'r':.08,'rough':.35,'metal':.25,'z':.1*i,**k})
        out(s,'g-'+n,vb,110,110,4)
    A['g-'+n]=g
P1='#eef3f8'
gr('garra',[('M30 6Q8 44 22 92Q36 52 36 10ZM55 4Q36 44 46 96Q62 54 62 8ZM80 8Q66 44 70 86Q88 52 86 12Z',P1,{'r':.06})])
gr('broto',[('M45 94V56Q14 58 8 22Q42 18 50 44Q58 10 94 12Q92 50 55 54V94Z',P1,{'carve':'<g fill="none" stroke="#fff" stroke-width="3"><path d="M18 30Q34 36 44 50M84 20Q66 28 56 46"/></g>','cd':.05})])
gr('casco',[('<path d="M50 6L88 28V68L50 94L12 68V28Z"/>',P1,{'carve':'<g fill="none" stroke="#fff" stroke-width="4"><path d="M50 28L69 40V60L50 72L31 60V40ZM50 28V6M69 40L88 28M69 60L88 70M50 72V94M31 60L12 70M31 40L12 28"/></g>','cd':.07,'cr':.015})])
gr('olho',[('M4 50Q28 14 50 16Q72 14 96 50Q72 86 50 84Q28 86 4 50Z',P1,{'carve':rb(50,50,24),'cd':.1,'cr':.03}),(rb(50,50,14),P1,{'h':.1,'z':.08})])
gr('brasa',[('<path fill-rule="evenodd" d="M52 4C58 24 84 34 82 62C80 84 66 96 50 96S20 84 18 62C18 46 28 40 32 26C38 34 40 42 44 42C46 30 46 18 52 4ZM51 52C48 62 38 64 38 74C38 82 44 86 50 86S62 82 62 74C62 64 54 62 51 52Z"/>',P1,{})])
gr('raiz',[('<g fill="none" stroke="#fff" stroke-width="11"><path d="M50 8V56M50 34L24 18M50 34L76 18M50 56Q46 78 20 78M50 56Q54 78 80 78M50 56V94"/></g>',P1,{'r':.05})])
hexa('hex6','#e0584a','#9c1f22',1)
def irunas(s,a):
    rel(s,f'<path d="{hexp(50,50,37)}"/>',*a,'#b9a58c',h=.2,r=.1,z=Z,rough=.8,ns=.02,nsz=20);rel(s,f'<path d="{hexp(50,50,25)}"/>',*a,OU,h=.08,r=.03,z=Z+.17,metal=.6,rough=.28);rel(s,f'<path d="{hexp(50,50,21)}"/>',*a,'#e2511e',h=.08,r=.1,prof='r',z=Z+.2,rough=.15,emit=.2);rel(s,'<path d="M48 64V52Q36 52 34 40Q46 39 50 47Q53 34 66 35Q65 49 53 52V64Z"/>',*a,'#ffe9a8',h=.06,r=.02,z=Z+.27)
icone('i-runas',irunas)
def auto(s):
    vb=(100,108);a=(vb,110,120);rel(s,f'<path d="{hexp(50,54,50)}"/>',*a,FE,h=.12,r=.06,metal=.5,rough=.4);rel(s,f'<path d="{hexp(50,54,39)}"/>',*a,'#4fae1c',h=.08,r=.06,z=.1,rough=.35,vc=.2)
    rel(s,'<g fill="none" stroke="#fff" stroke-width="8"><path d="M30 60A21 21 0 0 1 64 38"/><path d="M70 48A21 21 0 0 1 36 70"/></g><path d="M58 28L76 34L62 48ZM42 80L24 74L38 60Z"/>',*a,'#f4ffb8',h=.09,r=.04,z=.17);out(s,'auto',vb,110,120,3)
A['auto']=auto
def emblema(s):
    vb=(220,140);a=(vb,440,280);c=(110,72)
    rel(s,''.join(f'<path transform="rotate({i*22.5} 110 72)" d="M110 {4 if i%2==0 else 18}L118 40H102Z"/>' for i in range(16)),*a,'#ffb52a',h=.1,r=.05,metal=.3,rough=.35,emit=.15)
    for t in('','translate(220 0) scale(-1 1)'):
        G=f'<g transform="{t}">%s</g>' if t else '%s'
        rel(s,G%''.join(f'<path transform="translate({x} {y}) rotate({r})" d="M0 0Q-9 -14 0 -30Q9 -14 0 0Z"/>' for x,y,r in((92,128,-78),(74,122,-62),(58,110,-46),(46,95,-30),(39,78,-14),(37,61,2),(41,45,20))),*a,'#5fbf4a',h=.12,r=.06,z=.1,rough=.4,vc=.15)
        rel(s,G%''.join(f'<path transform="translate({x} {y}) rotate({r})" d="M0 0Q-8 -11 0 -24Q8 -11 0 0Z"/>' for x,y,r in((82,122,-120),(66,112,-100),(54,99,-82),(47,83,-64),(45,66,-46))),*a,'#8ede5a',h=.12,r=.05,z=.14,rough=.4)
    rel(s,rb(110,72,36),*a,OU,h=.2,r=.08,z=.15,metal=.6,rough=.26);rel(s,rb(110,72,27),*a,'#7a2a1a',h=.02,r=.1,z=.34,rough=.6)
    rel(s,'<path d="M110 46L134 72H121V96H99V72H86Z"/>',*a,'#ffe9a8',h=.14,r=.06,z=.36,metal=.3,rough=.25);rel(s,'<path d="M34 118L110 128L186 118L176 128L186 140H34L44 128Z" transform="translate(0 -8)"/>',*a,'#8a4fd8',h=.12,r=.04,z=.36,rough=.5,vc=.15)
    out(s,'emblema',vb,440,280,3)
A['emblema']=emblema

def conta(s):
    vb=(220,130);a=(vb,440,260)
    for t in('','translate(220 0) scale(-1 1)'):
        G=f'<g transform="{t}">%s</g>' if t else '%s'
        for i,(d,c) in enumerate((('M92 88C60 96 30 84 8 40C34 56 58 58 90 60Z','#8fb0cc'),('M92 78C62 80 38 66 22 26C44 44 66 46 92 48Z','#b8d2e6'),('M94 64C70 62 52 48 42 14C60 32 76 34 96 36Z','#e4f1fa'))):rel(s,G%f'<path d="{d}"/>',*a,c,h=.14,r=.08,z=.05+i*.06,metal=.3,rough=.35)
    rel(s,'<path d="M110 14L160 34V72C158 98 134 114 110 124C86 114 62 98 60 72V34Z"/>',*a,OU,h=.2,r=.08,z=.2,metal=.6,rough=.27);rel(s,'<path d="M110 26L149 42V72C147 91 128 104 110 111C92 104 73 91 71 72V42Z"/>',*a,'#2a5fae',h=.06,r=.2,prof='r',z=.38,rough=.35,vc=.15)
    rel(s,'<path d="M110 36L138 66H122V94H98V66H82Z"/>',*a,'#8be04a',h=.14,r=.06,z=.42,rough=.3);out(s,'conta',vb,440,260,3)
A['conta']=conta
def play(s):
    vb=(100,100);a=(vb,140,140);rel(s,'<path fill-rule="evenodd" d="M50 4a46 46 0 100 92 46 46 0 100-92zM50 14a36 36 0 110 72 36 36 0 110-72z"/>',*a,'#eef3f8',h=.12,r=.05,metal=.4,rough=.3);rel(s,rb(50,50,37),*a,'#26384a',h=.02,r=.1,z=.02,rough=.5);rel(s,'<path d="M38 28L74 50L38 72Z"/>',*a,'#ffffff',h=.16,r=.07,z=.08,rough=.3);out(s,'play',vb,140,140,3)
A['play']=play

def est(n,L):
    def g(s):
        vb=(100,100);a=(vb,72,72)
        for i,(d,c,k) in enumerate(L):rel(s,d if d[0]=='<' else f'<path d="{d}"/>',*a,c,**{'h':.18,'r':.1,'rough':.32,'z':.12*i,**k})
        out(s,'e-'+n,vb,72,72,4)
    A['e-'+n]=g
est('tonto',[(estrela(30,36,26,12,5),'#ffd83a',{}),(estrela(72,30,20,9,5,.3),'#ffe88a',{'z':0}),(estrela(60,72,25,11,5,.2),'#ffb52a',{'z':0})])
est('provoca',[('M20 12L46 34H54L80 12L86 40Q92 70 50 94Q8 70 14 40Z','#e0342a',{}),('M24 44L44 54L38 64L26 60ZM76 44L56 54L62 64L74 60Z','#fff0a0',{'h':.08}),('M34 76L50 70L66 76L50 82Z','#fff0a0',{'h':.08})])
est('silencio',[('<path d="M12 16H88V66H54L36 88V66H12Z"/>','#8a5ad8',{}),('M34 26L50 36L66 26L74 34L62 42L74 50L66 58L50 48L34 58L26 50L38 42L26 34Z','#ffe0e8',{'h':.1})])
est('lento',[('M50 94L12 52H34V38H66V52H88Z','#4a9ae8',{}),('M34 24H66V32H34ZM34 8H66V16H34Z','#a8d8ff',{'z':.02,'r':.04})])
est('fraco',[('M46 10L16 20V48C16 70 30 84 44 92L52 66L38 52L54 36Z','#a8b4c4',{'metal':.4}),('M58 12L84 20V48C84 70 72 82 58 90L64 64L52 50L66 34Z','#c05a4a',{'metal':.2,'z':0})])
for n,f in A.items():
    if not only or any(n.startswith(x) for x in only):f(scene())
