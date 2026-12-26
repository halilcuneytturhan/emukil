import numpy as np
from PIL import Image
import os
R=np.random.default_rng(3); O='img/'
def noise(h,w,fy,fx,oct=5,g=.55): # döşenebilir gürültü
    out=np.zeros((h,w));a=1
    for o in range(oct):
        ny,nx=max(1,int(fy*2**o)),max(1,int(fx*2**o))
        if ny>h or nx>w: break
        q=R.standard_normal((ny,nx)); y=np.arange(h)/h*ny; x=np.arange(w)/w*nx; yi=y.astype(int);xi=x.astype(int);fy_=(y-yi);fx_=(x-xi); fy_=(fy_*fy_*(3-2*fy_))[:,None];fx_=(fx_*fx_*(3-2*fx_))[None]
        g0=q[yi%ny][:,xi%nx];g1=q[yi%ny][:,(xi+1)%nx];g2=q[(yi+1)%ny][:,xi%nx];g3=q[(yi+1)%ny][:,(xi+1)%nx]
        out+=a*((g0*(1-fx_)+g1*fx_)*(1-fy_)+(g2*(1-fx_)+g3*fx_)*fy_); a*=g
    return out/out.std()
def normal(H,s):
    dx=(np.roll(H,-1,1)-np.roll(H,1,1))*s; dy=(np.roll(H,1,0)-np.roll(H,-1,0))*s; z=np.ones_like(H); l=np.sqrt(dx*dx+dy*dy+1); return np.stack([-dx/l,-dy/l,z/l],-1)*.5+.5
def save(a,n,q=88): Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(O+n,quality=q,subsampling=0)
h=w=1024
v=np.arange(h)[:,None]/h; u=np.arange(w)[None]/w
def groove(k,amp): # parmak yivleri: düzensiz aralık, hafif sarmal
    base=np.cumsum(1+.55*noise(h,1,14,1,3)[:,0]);p=base/base[-1]
    return amp*np.sin(2*np.pi*(p[:,None]*k+u))
drag=noise(h,w,300,3,2,.6); grit=noise(h,w,340,340,1); soft=noise(h,w,6,4,4); pore=np.clip(noise(h,w,230,230,1)-2.3,0,1)
wet=groove(19,1.5)+groove(47,.5)+drag*.28+soft*.7+grit*.05
save(normal(wet,1.15),'clay_n.jpg')
dry=groove(19,.8)+groove(47,.28)+drag*.16+soft*.5+grit*.22-pore*2.2
save(normal(dry,1.1),'dry_n.jpg',76)
# R: renk koyuluğu, G: pürüz
def tint(H,d): 
    c=(H-H.mean())/H.std(); r=np.clip(.86+c*d+soft*.03-pore*.35,0,1); g=np.clip(.8-c*.06+noise(h,w,9,7,5)*.14,0,1); return np.stack([r,g,np.ones_like(r)*0],-1)
save(tint(wet,.05),'clay_m.jpg'); save(tint(dry,.035),'dry_m.jpg')
def alb(c0,c1,c2,n,sp):
    H,W=512,1024; a=noise(H,W,90,2,3)*.5+noise(H,W,7,5,5)*.6; t=np.clip(.5+a*.22,0,1)[...,None]; c=np.array(c0)*(1-t)+np.array(c1)*t; s=np.clip(noise(H,W,250,500,1)-2.0,0,1)[...,None]*sp; save((c*(1-s)+np.array(c2)*s)/255,n,90)
alb((118,72,52),(158,104,78),(90,56,42),'wet.jpg',.7); alb((190,112,76),(222,150,110),(120,70,50),'fired.jpg',.9)
# çark tablası: yuvarlak fırçalanmış metal, üstünde kurumuş çamur
yy,xx=np.mgrid[0:h,0:w]/(h-1)*2-1; r=np.hypot(xx,yy); th=np.arctan2(yy,xx)/(2*np.pi)%1
line=noise(2048,1,700,1,2)[:,0]; br=line[(np.clip(r,0,1.4)/1.4*2047).astype(int)]
P=noise(1024,1024,26,5,5); mud=P[(np.clip(r,0,1.4)/1.4*1023).astype(int),((th+r*.35)%1*1023).astype(int)]; mud=np.clip((mud+1.6*np.exp(-((r-.52)/.2)**2)-1.05)*1.3,0,1)*np.clip((1.02-r)*30,0,1)
drops=np.zeros((h,w))
for _ in range(90):
    a,q,s=R.random()*6.28,.35+R.random()*.6,.004+R.random()**3*.026; drops=np.maximum(drops,np.clip((s-np.hypot(xx-q*np.cos(a),yy-q*np.sin(a)))*160,0,1))
mud=np.maximum(mud*.92,drops)
met=(150+br*6)[...,None]*np.array([1,.995,.97]); cl=np.array([148,104,80])*(1+.08*noise(h,w,40,40,3))[...,None]
save((met*(1-mud[...,None])+cl*mud[...,None])/255,'wheel.jpg',86)
save(np.stack([np.ones_like(mud),np.clip(.36+br*.05+mud*.38,0,1),.9*(1-mud)],-1),'wheel_m.jpg',84)
save(normal(br*.25*(1-mud)+mud*2.2+mud*grit*.15,1.1),'wheel_n.jpg',72)
# leğen iç yüzü: sıçramış çamur
H,W=512,1024; m=noise(H,W,10,24,5); m=np.clip(m-.75,0,1)
for _ in range(240):
    x0,y0,s=R.random()*2,R.random(),.004+R.random()**3*.02; X=np.arange(W)[None]/W*2;Yy=np.arange(H)[:,None]/H; m=np.maximum(m,np.clip((s-np.hypot(X-x0,(Yy-y0)))*200,0,1))
save(((np.array([34,82,86])*(1+.05*noise(H,W,8,8,4))[...,None])*(1-m[...,None])+np.array([128,100,84])*m[...,None])/255,'basin.jpg',84)
E=os.environ['EMUKIL_KAYNAK']+'/as/env/package/asset/WoodFloor041_2K-JPG/WoodFloor041_2K_'
c=Image.open(E+'Color.jpg').convert('RGB').rotate(90); a=np.asarray(c.resize((1536,1536),Image.LANCZOS))/255.; save(np.clip(a**.95*np.array([1.16,1.0,.84]),0,1),'wood.jpg',80)
Image.open(E+'Normal.jpg').convert('RGB').rotate(90).resize((1024,1024)).save(O+'wood_n0.jpg',quality=82)
n=np.asarray(Image.open(O+'wood_n0.jpg'))/255.*2-1; q=n.copy(); q[...,0]=-n[...,1]; q[...,1]=n[...,0]; save(q*.5+.5,'wood_n.jpg',82)
save(np.asarray(Image.open(E+'Roughness.jpg').convert('RGB').rotate(90).resize((1024,1024)))/255.,'wood_r.jpg',78)
import os; os.remove(O+'wood_n0.jpg')
