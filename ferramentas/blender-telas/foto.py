# Fotografa no Cycles as peças esculpidas com base.py (mesma luz das outras peças pintadas da interface)
from m2 import *;import cv2
from PIL import Image
OUTU='/home/claude/heroes-legacy/ui/'
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def novo(id='x',**o):return Bicho(id,'cena',1,[('root',None,0,0,0)],**o)
def pronto(B):
    if B.p:B.corpo();B.p_=B.p;
    return B
def foto(L,nome,W,H,alvo,dist,az=.0,el=.35,fov=26,fundo=None,linha=3,amostras=40,sol=3.4,q=88,ceu=.9):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=amostras;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.7,.9,1);w.node_tree.nodes['Background'].inputs[1].default_value=ceu
    X=lambda P:np.stack([P[:,0],-P[:,2],P[:,1]],-1)
    def mt(em,met=0,ru=.55):
        m=bpy.data.materials.new('m');m.use_nodes=True;nt=m.node_tree;p=nt.nodes['Principled BSDF'];a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='C';nt.links.new(a.outputs[0],p.inputs['Base Color']);p.inputs['Roughness'].default_value=ru;p.inputs['Metallic'].default_value=met
        if em:nt.links.new(a.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=em
        return m
    M0,M1,M2=mt(0),mt(1.6),mt(0,.55,.28)
    for B in L:
        for i,g in enumerate(B.parts):
            me=bpy.data.meshes.new('p');me.from_pydata(X(g['P']).tolist(),[],g['T'].tolist());a=me.color_attributes.new('C','FLOAT_COLOR','POINT');c=np.concatenate([lin(np.clip(g['C'],0,1)),np.ones((len(g['C']),1))],1).astype('f4');a.data.foreach_set('color',c.ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.normals_split_custom_set_from_vertices(X(g['N']).tolist());me.materials.append(M1 if g['g'] else M2 if g.get('met') else M0);o=bpy.data.objects.new('p',me);s.collection.objects.link(o)
    def sun(r,e,c,a):l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=c;l.angle=a;o=bpy.data.objects.new('s',l);o.rotation_euler=r;s.collection.objects.link(o)
    sun((.75,-.35,.25),sol,(1,.93,.8),.12);sun((1.15,.8,0),.8,(.55,.7,1),.6)
    c=bpy.data.cameras.new('c');c.angle=math.radians(fov);o=bpy.data.objects.new('c',c);t=Vector((alvo[0],-alvo[2],alvo[1]));d=Vector((sin(az)*cos(el),-cos(az)*cos(el),sin(el)))*dist;o.location=t+d;o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o);s.camera=o
    W*=2;H*=2;linha*=2;s.render.resolution_x=W;s.render.resolution_y=H;s.render.filepath=f'/tmp/f_{nome}.png';import contextlib,io
    bpy.ops.render.render(write_still=True);im=np.array(Image.open(s.render.filepath).convert('RGBA')).astype('f4')/255;g=im[...,:3].mean(-1,keepdims=True);im[...,:3]=np.clip(g+(im[...,:3]-g)*1.2,0,1)
    if linha:
        a=im[...,3:];d=cv2.dilate(im[...,3],cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(linha*2+1,)*2));d=cv2.GaussianBlur(d,(0,0),1.3)[...,None];oa=np.maximum(a,d);im=np.concatenate([(im[...,:3]*a+np.array([.085,.04,.03])*(oa-a))/np.maximum(oa,1e-4),oa],-1)
    if fundo is not None:
        y=np.linspace(0,1,H)[:,None,None];c0,c1,c2=[hx(x) for x in fundo];f=np.where(y<.6,c0*(1-y/.6)+c1*y/.6,c1*(1-(y-.6)/.4)+c2*(y-.6)/.4);im=np.concatenate([im[...,:3]*im[...,3:]+f*(1-im[...,3:]),np.ones((H,W,1))],-1)
    Image.fromarray((np.clip(im,0,1)*255+.5).astype('u1')).save(OUTU+nome+'.webp',quality=q,alpha_quality=95,method=6);print('ok',nome,flush=True)
def met(B,n0):# marca como metal as peças criadas desde n0
    for g in B.parts[n0:]:g['met']=1
OU,OU2,FE,FE2='#ffc94a','#c98322','#c4d0dc','#7d8da0'
# cores por raridade: principal, sombra, metal, gema
RA=[None,('#8f9aa6','#5c6672','#b8c2cc','#e8eef4'),('#4fae62','#26743c','#d0dcc8','#a8ffb0'),('#3f8fe0','#1c559c','#dfe8f2','#8fe0ff'),('#a457e0','#5f2a9c','#ffd98a','#ff9af0'),('#f08a1e','#b03a14','#ffd24a','#fff0a0')]
