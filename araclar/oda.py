import bpy,math,random,sys,bmesh
from mathutils import noise,Vector,Matrix
import os; S=os.environ['EMUKIL_KAYNAK']+'/'; E=S+'as/env/package/asset/'
mode,W,SPP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); what=sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_denoising=True; cy.max_bounces=7; cy.sample_clamp_indirect=6; cy.use_adaptive_sampling=True
sc.render.use_persistent_data=False; random.seed(11)
col=sc.collection
def img(p,cs='sRGB'):
    i=bpy.data.images.load(p,check_existing=True); i.colorspace_settings.name=cs; return i
def mat(name,color=(1,1,1),rough=.6,diff=None,nor=None,rgh=None,scale=1,box=True,metal=0,nstr=1,mix=None,coat=0,emit=None,estr=1,bump=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=estr
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,)*3; l.new(tc.outputs['Object'],mp.inputs[0])
    def tex(p,cs):
        t=n.new('ShaderNodeTexImage'); t.image=img(p,cs); t.projection='BOX'; t.projection_blend=.25; l.new(mp.outputs[0],t.inputs[0]); return t
    c=None
    if diff:
        t=tex(diff,'sRGB'); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; l.new(t.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(*color,1); c=mx.outputs[2]
    if mix:
        nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=mix[1]; nz.inputs['Detail'].default_value=9; nz.inputs['Roughness'].default_value=.65; l.new(tc.outputs['Object'],nz.inputs[0])
        rp=n.new('ShaderNodeMapRange'); rp.inputs[1].default_value=.36; rp.inputs[2].default_value=.66; l.new(nz.outputs[0],rp.inputs[0])
        m2=n.new('ShaderNodeMix'); m2.data_type='RGBA'; l.new(rp.outputs[0],m2.inputs[0]); m2.inputs[7].default_value=(*mix[0],1)
        if c: l.new(c,m2.inputs[6])
        else: m2.inputs[6].default_value=(*color,1)
        c=m2.outputs[2]
    if c: l.new(c,b.inputs['Base Color'])
    if rgh: l.new(tex(rgh,'Non-Color').outputs[0],b.inputs['Roughness'])
    if nor:
        nm=n.new('ShaderNodeNormalMap'); nm.inputs[0].default_value=nstr; l.new(tex(nor,'Non-Color').outputs[0],nm.inputs[1]); l.new(nm.outputs[0],b.inputs['Normal'])
    elif bump:
        nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=14; nz.inputs['Detail'].default_value=8; l.new(tc.outputs['Object'],nz.inputs[0]); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; l.new(nz.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal'])
    return m
def obj(name,verts,faces,m,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update(); o=bpy.data.objects.new(name,me); col.objects.link(o); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def box(cx,cy_,cz,sx,sy,sz,m,bev=.02,rot=(0,0,0)):
    v=[(x*sx/2,y*sy/2,z*sz/2) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
    o=obj('b',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m); o.location=(cx,cy_,cz); o.rotation_euler=rot
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    return o
def lathe(pts,m,x,y,z,seg=56,wob=.012,th=.03,dn=0):
    v=[];f=[];n=len(pts);s=random.random()*99
    for i,(r,h) in enumerate(pts):
        for j in range(seg):
            a=j/seg*math.tau; d=1+wob*noise.noise((math.cos(a)*1.3,math.sin(a)*1.3,h*2+s))+dn*noise.fractal((math.cos(a)*2,math.sin(a)*2,h*3+s),1,2,5)
            v.append((r*d*math.cos(a),r*d*math.sin(a),h))
    for i in range(n-1):
        for j in range(seg): k=(j+1)%seg; f.append((i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j))
    o=obj('l',v,f,m,True); o.location=(x,y,z)
    if th: q=o.modifiers.new('s','SOLIDIFY'); q.thickness=th; q.offset=-1
    return o
def spline(a,n=40):
    out=[]
    for i in range(n+1):
        t=i/n*(len(a)-1);k=min(len(a)-2,int(t));f=t-k;g=lambda q:a[max(0,min(len(a)-1,q))];A,B,C,D=g(k-1),g(k),g(k+1),g(k+2)
        out.append(.5*(2*B+(C-A)*f+(2*A-5*B+4*C-D)*f*f+(3*B-A-3*C+D)*f**3))
    return out
F=S+'tx/pl_'
# --- oda
wall=mat('wall',(.16,.36,.38),.9,F+'diff.png',F+'nor.png',None,.32,nstr=.9,mix=((.09,.25,.28),.55))
plain=mat('plain',(.62,.55,.45),.95,F+'diff.png',F+'nor.png',None,.3)
stone=mat('stone',(.8,.82,.82),.9,E+'sandstone_cracks_2k_jpg/sandstone_cracks_diff_2k.jpg',E+'sandstone_cracks_2k_jpg/sandstone_cracks_nor_2k.jpg',None,.45,mix=((.72,.6,.47),1.5))
P=E+'brown_planks_04_2k_jpg/brown_planks_04_'; WF=E+'WoodFloor041_2K-JPG/WoodFloor041_2K_'
wood=mat('wood',(1.0,.72,.5),.6,E+'Wood027_2K-JPG/Wood027_2K_Color.jpg',E+'Wood027_2K-JPG/Wood027_2K_Normal.jpg',E+'Wood027_2K-JPG/Wood027_2K_Roughness.jpg',.6); 
wood.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.4
for n in wood.node_tree.nodes:
    if n.type=='MIX': n.inputs[7].default_value=(2.6,2.2,1.8,1)
Y=4.0; hw=1.75; sp=2.6; sill=-.4
def archpts(r,s=40): return [(-r,sill)]+[(-r*math.cos(math.pi*i/s),sp+r*math.sin(math.pi*i/s)) for i in range(s+1)]+[(r,sill)]
def wallmesh():
    a=archpts(hw); n=len(a); X=11; top=7; bot=-4
    out=[(-X,sill)]
    for i in range(1,n-1):
        x,z=a[i]; dx,dz=x,z-sp; k=min(X/abs(dx) if abs(dx)>1e-6 else 9e9,(top-sp)/dz if dz>1e-6 else 9e9); out.append((dx*k,sp+dz*k))
    out.append((X,sill)); v=[]
    for y in (Y,Y+.7): v+= [(x,y,z) for x,z in a]+[(x,y,z) for x,z in out]
    f=[]; 
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(i,2*n+i,2*n+i+1,i+1)]
    b=len(v); v+=[(-X,Y,bot),(X,Y,bot),(-X,Y,sill),(X,Y,sill)]; f.append((b,b+1,b+3,b+2)); 
    v2=[(-X,Y,top),(X,Y,top)]
    return v,f
v,f=wallmesh(); obj('wall',v,f,wall)
# köşe boşlukları için arkaya düz duvar parçaları
for sx in(-1,1): box(sx*7.2,Y+.36,2.5,9,.7,13,wall,0)
box(0,Y+.36,6.2,8,.7,3,wall,0)
box(0,Y-.05,sill-.09,4.7,.95,.18,stone,.03)
# taş kemer ve çiniler
N=15
for i in range(N):
    a0=math.pi*i/N;a1=math.pi*(i+1)/N; g=.006
    r0,r1=hw-.03,hw+.36+random.uniform(-.015,.015); vv=[]
    for y in(Y-.13+random.uniform(-.015,.015),Y+.3):
        for r in(r0,r1):
            for a in(a0+g,(a0+a1)/2,a1-g): vv.append((-r*math.cos(a),y,sp+r*math.sin(a)))
    ff=[(0,3,4,1),(1,4,5,2),(6,7,10,9),(7,8,11,10),(0,1,7,6),(1,2,8,7),(3,9,10,4),(4,10,11,5),(0,6,9,3),(2,5,11,8)]
    o=obj('v',vv,ff,stone); b=o.modifiers.new('b','BEVEL'); b.width=.016; b.segments=2
for sx in(-1,1):
    z=sill
    while z<sp-.05:
        h=min(random.uniform(.36,.5),sp-z); 
        if sp-z-h<.2: h=sp-z
        box(sx*(hw+.165),Y+.08+random.uniform(-.015,.015),z+h/2,.4+random.uniform(-.02,.02),.42,h-.012,stone,.016); z+=h
cob=mat('cob',(.012,.05,.26),.12,coat=1,mix=((.03,.12,.42),6)); tur=mat('tur',(.0,.26,.29),.12,coat=1,mix=((.03,.4,.42),6)); wht=mat('wht',(.72,.74,.7),.14,coat=1,mix=((.6,.63,.6),5)); red=mat('red',(.45,.03,.012),.15,coat=1)
def tile(x,z,a,i):
    r=random.uniform(-.012,.012); y=Y-.03+random.uniform(-.006,.006); R=Matrix.Rotation(a+r,4,'Y')
    def put(o,dy): o.matrix_world=Matrix.Translation((x,y+dy,z))@R
    put(box(0,0,0,.255,.06,.255,wht,.012),0)
    d=box(0,0,0,.155,.02,.155,[cob,tur][i%2],.006); d.matrix_world=Matrix.Translation((x,y-.034,z))@R@Matrix.Rotation(math.pi/4,4,'Y')
    e=box(0,0,0,.05,.02,.05,red,.008); e.matrix_world=Matrix.Translation((x,y-.045,z))@R@Matrix.Rotation(math.pi/4,4,'Y')
rt=hw+.52; n=round(math.pi*rt/.265)
for i in range(n): a=math.pi*(i+.5)/n; tile(-rt*math.cos(a),sp+rt*math.sin(a),math.pi/2-a if 0 else a-math.pi/2,i)
for k in range(12):
    z=sp-.133-k*.265
    if z>sill:
        for sx in(-1,1): tile(sx*rt,z,0,k+1)
# diğer duvarlar, tavan, zemin (yansıma ve sekme ışığı için)
box(-11,-4,2,.3,18,14,plain,0); box(11,-4,2,.3,18,14,plain,0); box(0,-13,2,24,.3,14,plain,0); box(0,-4,7.4,24,18,.3,plain,0); box(0,-4,-4,24,18,.3,wood,0)
# --- raflar, çömlekler
clayR=mat('cr',(.52,.22,.11),.85,mix=((.4,.15,.07),4),bump=.12); clayG=mat('cg',(.42,.36,.3),.9,mix=((.55,.48,.4),3),bump=.1); cream=mat('cream',(.75,.68,.54),.3,coat=.6,mix=((.6,.5,.36),3)); teal=mat('teal',(.01,.2,.22),.15,coat=1,mix=((.05,.33,.32),4)); blue=mat('blue',(.015,.05,.22),.15,coat=1,mix=((.04,.12,.35),4))
SH=[[.5,.62,.6,.42,.3,.34],[.34,.6,.72,.6,.36,.26,.34],[.42,.46,.5,.56,.62],[.3,.52,.62,.48,.24,.2,.2,.28],[.55,.75,.7,.5,.42,.46],[.4,.7,.86,.92]]
HS=[1.0,1.35,.9,1.6,.95,.55]; MS=[clayR,clayG,cream,teal,clayR,blue,clayG,clayR]
def pot(k,m,x,y,z,s):
    p=spline(SH[k]); h=HS[k]*s; pts=[(.001,0)]+[(r*s*.72,i/40*h+.004*math.sin(i*2.1)) for i,r in enumerate(p)]; o=lathe(pts,m,x,y,z); o.rotation_euler[2]=random.random()*6; return h
q=0
for sx in(-1,1):
    for r,z in enumerate((.35,2.0,3.55)):
        L=5.6; x0=sx*(2.75+L/2); box(x0,Y-.42,z,L,.8,.11,wood,.015)
        for bx in(-2.1,0,2.1): box(x0+bx,Y-.3,z-.17,.09,.5,.22,wood,.01)
        x=2.75+.32
        while x<2.75+L-.3:
            s=random.uniform(.6,.9); k=random.randrange(6); w=max(SH[k])*s*.72
            if r==2: s*=.85
            pot(k,MS[(q*3+random.randrange(3))%8],sx*(x+w),Y-.42+random.uniform(-.08,.08),z+.055,s); x+=2*w+random.uniform(.06,.2); q+=1
def glb(name,loc,s,rot=0):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=S+'models/'+name+'.glb'); new=[o for o in bpy.data.objects if o not in before]
    e=bpy.data.objects.new('e',None); col.objects.link(e)
    for o in new:
        if o.parent is None: o.parent=e
    e.location=loc; e.scale=(s,)*3; e.rotation_euler=(0,0,rot); return new
pot(1,clayR,-1.38,Y+.0,sill,.62); pot(5,teal,1.32,Y-.05,sill,.62)
glb('plant.table',(1.36,Y+.0,sill+.1),2.2) if 0 else None
glb('plant.floor-02',(-2.95,Y-1.1,-1.6),2.6,.5)
glb('light.pendant-industrial',(-3.1,1.6,4.0),1.9)
bulb=bpy.data.lights.new('bulb','POINT'); bulb.energy=[60,170,300][mode]; bulb.color=(1,.66,.36); bulb.shadow_soft_size=.12; bo=bpy.data.objects.new('bulb',bulb); bo.location=(-3.1,1.6,3.7); col.objects.link(bo)
# --- Kapadokya
tuf=mat('tuf',[(.62,.47,.40),(.5,.48,.47),(.2,.24,.4)][mode],.95,E+'sandstone_cracks_2k_jpg/sandstone_cracks_diff_2k.jpg',E+'sandstone_cracks_2k_jpg/sandstone_cracks_nor_2k.jpg',None,.09,mix=([(.42,.27,.22),(.33,.31,.3),(.12,.15,.28)][mode],.25))
cap=mat('cap',[(.42,.27,.22),(.28,.25,.24),(.07,.08,.15)][mode],.95,mix=([(.28,.17,.14),(.2,.18,.17),(.04,.05,.1)][mode],.4))
def ground(x,y): return -13+y*.045+3.2*noise.fractal((x*.05,y*.045,3),1,2,5)+max(0,(y-95))*.02+ (3*abs(noise.noise((x*.03,y*.02,9))) if y>95 else 0)
gx,gy=110,90; vv=[((i/gx-.5)*(60+j*1.6),14+j*1.9,0) for j in range(gy+1) for i in range(gx+1)]; vv=[(x,y,ground(x,y)) for x,y,_ in vv]
obj('land',vv,[(j*(gx+1)+i,j*(gx+1)+i+1,(j+1)*(gx+1)+i+1,(j+1)*(gx+1)+i) for j in range(gy) for i in range(gx)],tuf,True)
def chim(x,y,h):
    z=ground(x,y)-1; w=h*random.uniform(.17,.24); pr=[(w*(1.25*(1-t)**1.5+.42*(1-t*.35)),h*t) for t in [i/34 for i in range(35)]]
    lathe(pr,tuf,x,y,z,44,0,0,.13)
    r=pr[-1][0]; lathe([(.01,-.05*h),(r*1.25,-.03*h),(r*1.5,.03*h),(r*1.2,.1*h),(r*.7,.17*h),(.01,.21*h)],cap,x+r*.1,y,z+h,36,0,0,.16)
for row,(y,n,sp2,h0) in enumerate([(34,7,3.3,7),(50,9,3.6,9.5),(70,11,4.2,11),(92,12,5.6,12)]):
    for i in range(n): chim((i-(n-1)/2)*sp2+random.uniform(-1.1,1.1),y+random.uniform(-5,5),h0*random.uniform(.6,1.15))
def balloon(x,y,z,r,c1,c2):
    ms=[mat('b',c1,.6),mat('b',c2,.6)]
    pr=[]
    for i in range(29): t=i/28; a=t*math.pi; rr=r*math.sin(a)*(1 if t>.45 else (.62+.38*(t/.45))); pr.append((max(.17*r if i==0 else .001,rr),-r*1.12*math.cos(a)*(1.18 if t<.5 else 1)))
    o=lathe(pr,ms[0],x,y,z,48,0,0); o.data.materials.append(ms[1])
    for i,p in enumerate(o.data.polygons): p.material_index=(i%48)//4%2
    box(x,y,z-r*1.85,r*.3,r*.3,r*.24,cap,0)
if mode==0:
    balloon(-4.3,68,6.0,1.75,(.62,.05,.03),(.9,.55,.09)); balloon(5.6,84,8.6,1.5,(.04,.16,.45),(.85,.85,.8)); balloon(1.3,120,11.4,1.35,(.7,.24,.03),(.8,.75,.65)); balloon(-7.8,130,12.4,1.3,(.35,.05,.2),(.85,.5,.3))
# gökyüzü
sk=bpy.data.materials.new('sky'); sk.use_nodes=True; n=sk.node_tree.nodes; l=sk.node_tree.links; n.clear(); t=n.new('ShaderNodeTexImage'); t.image=img(S+f'tx/sky{mode}.png'); em=n.new('ShaderNodeEmission'); em.inputs[1].default_value=[.62,.8,.5][mode]; o_=n.new('ShaderNodeOutputMaterial'); l.new(t.outputs[0],em.inputs[0]); l.new(em.outputs[0],o_.inputs[0])
YS=230; o=obj('sky',[(-42,YS,-3),(42,YS,-3),(42,YS,49),(-42,YS,49)],[(0,1,2,3)],sk); uv=o.data.uv_layers.new(); [setattr(uv.data[i],'uv',c) for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)])]; o.visible_diffuse=False; o.visible_shadow=False
if mode==2:
    mo=lathe([(.001,-1.5)]+[(1.5*math.sin(a/20*math.pi),-1.5*math.cos(a/20*math.pi)) for a in range(1,20)]+[(.001,1.5)],mat('moon',(1,1,1),1,emit=(1,.95,.8),estr=5),-10,200,17.5,48,0,0); mo.visible_shadow=False
# sis: uzaklaştıkça açılan saydam perdeler
for y,a in((42,.10),(60,.16),(82,.2),(112,.26)):
    h=bpy.data.materials.new('h'); h.use_nodes=True; n=h.node_tree.nodes; l=h.node_tree.links; n.clear(); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*[(1,.62,.45),(.52,.58,.62),(.1,.14,.3)][mode],1); e.inputs[1].default_value=[.95,.75,.45][mode]; tr=n.new('ShaderNodeBsdfTransparent'); mx=n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=a*[.2,.7,.3][mode]; ou=n.new('ShaderNodeOutputMaterial'); l.new(tr.outputs[0],mx.inputs[1]); l.new(e.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],ou.inputs[0])
    o=obj('haze',[(-60,y,-40),(60,y,-40),(60,y,40),(-60,y,40)],[(0,1,2,3)],h); o.visible_diffuse=o.visible_glossy=o.visible_shadow=False
# --- ışık
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*[(.75,.72,.9),(.62,.7,.78),(.09,.13,.32)][mode],1); w.node_tree.nodes['Background'].inputs[1].default_value=[.75,.7,.55][mode]
sun=bpy.data.lights.new('sun','SUN'); sun.energy=[5.5,.5,1.1][mode]; sun.angle=.02; sun.color=[(1,.68,.42),(.8,.88,1),(.55,.68,1)][mode]; so=bpy.data.objects.new('sun',sun); so.rotation_euler=(math.radians([-62,-60,-50][mode]),0,math.radians([-58,-20,40][mode])); col.objects.link(so)
def area(loc,to,sx,sy,e,c):
    a=bpy.data.lights.new('a','AREA'); a.shape='RECTANGLE'; a.size=sx; a.size_y=sy; a.energy=e; a.color=c; o=bpy.data.objects.new('a',a); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); col.objects.link(o); return o
area((-10.6,-4.5,2.8),(0,0,.8),3.2,3.6,[900,560,150][mode],[(1,.88,.72),(.85,.93,1),(.45,.58,1)][mode])
area((6,-9,6.6),(0,1,1),3,3,[190,150,120][mode],[(1,.9,.78),(.95,.95,1),(1,.7,.42)][mode])
# --- kamera
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co; D=11.2
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=[.8,1.0,1.0][mode]
if what=='bg':
    co.location=(0,-D*math.cos(.17),1.02+D*math.sin(.17)); co.rotation_euler=(math.pi/2-.17,0,0); cam.sensor_width=36; cam.lens=36*D/13; cam.shift_y=1.25/13
    cam.dof.use_dof=True; cam.dof.focus_distance=D; cam.dof.aperture_fstop=cam.lens/1000/.05; cam.clip_end=500
    sc.render.resolution_x=W; sc.render.resolution_y=W//2; sc.render.image_settings.file_format='PNG'; sc.render.filepath=S+f'out/bg{mode}.png'
else:
    co.location=(0,0,.9); co.rotation_euler=(math.pi/2,0,0); cam.type='PANO'; cam.panorama_type='EQUIRECTANGULAR'; cam.clip_end=500
    sc.render.resolution_x=W; sc.render.resolution_y=W//2; sc.view_settings.view_transform='Raw'; sc.view_settings.exposure=0; sc.view_settings.look='None'; sc.render.image_settings.file_format='HDR'; sc.render.filepath=S+f'out/env{mode}.hdr'
bpy.ops.render.render(write_still=True)
