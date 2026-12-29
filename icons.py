"""Generate the launcher artwork. Requires NumPy and Pillow."""
from PIL import Image, ImageFilter
import numpy as np

def icon(scale):
    n = 1536
    y, x = np.indices((n,n),dtype='float32')/(n/2*scale)-1/scale
    r = np.hypot(x,y)
    a = np.arctan2(y,x)
    rng = np.random.default_rng(128)
    noise = rng.normal(0,1.8,r.shape)
    base = np.array([10,17,26]) + (np.exp(-2*r**2)*(.95-.3*y)+.05*np.sin(r*270))[:,:,None]*[23,29,39]
    def gold(light):
        return np.stack([np.interp(light,[0,.32,.6,.87,1],p) for p in ([49,146,238,255,255],[26,77,159,214,254],[14,35,65,123,223])],axis=-1)
    highlight = .55+.24*np.cos(a*2-1.6)+.19*np.sin(a*5)
    for radius, width in [(.938,.009),(.9,.026),(.755,.006)]:
        k=(r-radius)/width
        m=abs(k)<1
        base[m]=gold(highlight[m]+.3*k[m])
        base[(k>1)&(k<1.6)]*=.4
    m=(r<.84)&((r>.791)&(np.cos(a*60)>.91)|(r>.775)&(np.cos(a*12)>.992))
    base[m]=gold(highlight[m]+.15)
    # Centreline projection in depth order. Ridges follow the bevel continuously.
    u=np.zeros_like(r)+1
    z=np.zeros_like(r)-1
    s=np.zeros_like(r)
    for t in np.linspace(0,2*np.pi,2048):
        cx=.574*np.sin(t)
        cy=-.258*np.sin(2*t)
        tx=.574*np.cos(t)
        ty=-.516*np.cos(2*t)
        rad=.108
        i,j=(np.array([cy,cx])*scale+1)*n/2
        w=int(rad*scale*n/2)+3
        sub=np.s_[int(i)-w:int(i)+w,int(j)-w:int(j)+w]
        ax=x[sub]-cx
        ay=y[sub]-cy
        d2=(ax*ax+ay*ay)/rad**2
        height=.23*np.cos(t)-.069*d2
        mask=(d2<1)&(height>z[sub])
        z[sub][mask]=height[mask]
        u[sub][mask]=((ax*ty-ay*tx)/np.hypot(tx,ty)/rad)[mask]
        s[sub][mask]=t
    m=z>-.99
    shadow=np.array(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(17)))/255
    base*=1-.88*np.roll(shadow,27,axis=0)[:,:,None]
    t=s[m]
    d=u[m]
    light=.65+.22*np.cos(5*t-.45)+.11*np.sin(12*t)+.06*np.cos(3*t)
    light+=np.interp(abs(d),[0,.62,.65,.71,.72,.81,.94,1],[.1,0,-.22,-.28,.25,.13,-.39,-.6])
    light+=d*.18*np.cos(t)
    light-=np.clip(1.4-abs(t-np.pi)*3,0,.49)
    base[m]=gold(light)
    return Image.fromarray(np.uint8(np.clip(base+noise[:,:,None],0,255)))

if __name__=='__main__':
    img=icon(1)
    for size in (192,512):
        img.resize((size,size),Image.Resampling.LANCZOS).save(f'icon{size}.png')
    icon(.82).resize((512,512),Image.Resampling.LANCZOS).save('maskable.png')
