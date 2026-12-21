# Vetoriza a logo F4RS1DE (PNG) em caminhos SVG e extrai o mapa topográfico do fundo.
# Uso: python3 tools/make_splash_art.py caminho/da/logo.png   -> src/splash_art.js
import cv2,numpy as np,sys,json,base64,os
src=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/uploads/5592fae2-image.png'
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
im=cv2.imread(src,0);H,W=im.shape
b=cv2.GaussianBlur(im,(0,0),2.2);m=(b<200).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(m,8)
comps=[(i,*st[i][:4]) for i in range(1,n) if st[i][4]>150]
S=4
def trace(ids,solid,pad=6):
    x0=min(c[1] for c in comps if c[0] in ids)-pad;y0=min(c[2] for c in comps if c[0] in ids)-pad
    x1=max(c[1]+c[3] for c in comps if c[0] in ids)+pad;y1=max(c[2]+c[4] for c in comps if c[0] in ids)+pad
    crop=im[y0:y1,x0:x1]
    # só os componentes pedidos (apaga o resto)
    keep=np.isin(lab[y0:y1,x0:x1],list(ids)).astype(np.uint8)
    keep=cv2.dilate(keep,np.ones((9,9),np.uint8))
    up=cv2.resize(crop,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)
    up=cv2.GaussianBlur(up,(0,0),S*(1.3 if solid else 2.6))
    msk=((up<(150 if solid else 190))&(cv2.resize(keep,None,fx=S,fy=S,interpolation=cv2.INTER_NEAREST)>0)).astype(np.uint8)
    cs,hier=cv2.findContours(msk,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    d=''
    for c in cs:
        if cv2.contourArea(c)<30*S*S:continue
        a=cv2.approxPolyDP(c,1.5 if solid else 3.0,True)[:,0,:]/S
        d+='M'+'L'.join(f'{p[0]+x0-X:.1f} {p[1]+y0-Y:.1f}' for p in a)+'Z'
    return d,(x0,y0,x1-x0,y1-y0)
out={}
byx=lambda lo,hi,ylo=0,yhi=H:[c[0] for c in comps if lo<=c[1]<hi and ylo<=c[2]<yhi]
X=Y=0
# lua
mc=[c for c in comps if c[0] in byx(0,300)][0];X,Y=mc[1]-6,mc[2]-6
d,bb=trace(byx(0,300),True);out['moon']={'d':d,'vb':bb}
# letras (um caminho por letra)
let=sorted(byx(330,1340,340,540),key=lambda i:[c for c in comps if c[0]==i][0][1])
bbs=[]
paths=[]
x0=min(c[1] for c in comps if c[0] in let)-6;y0=min(c[2] for c in comps if c[0] in let)-6
X,Y=x0,y0
for i in let:
    d,bb=trace([i],True);paths.append(d)
x1=max(c[1]+c[3] for c in comps if c[0] in let)+6;y1=max(c[2]+c[4] for c in comps if c[0] in let)+6
out['name']={'d':paths,'vb':(x0,y0,x1-x0,y1-y0)}
# // e 0 (meio-tom cinza)
ids=byx(1380,1900,340,540)
X=min(c[1] for c in comps if c[0] in ids)-6;Y=min(c[2] for c in comps if c[0] in ids)-6
sl=[i for i in ids if [c for c in comps if c[0]==i][0][3]<100];z=[i for i in ids if i not in sl]
ps=[trace([i],False)[0] for i in sorted(sl,key=lambda i:[c for c in comps if c[0]==i][0][1])]
zz=trace(z,False)[0]
x1=max(c[1]+c[3] for c in comps if c[0] in ids)+6;y1=max(c[2]+c[4] for c in comps if c[0] in ids)+6
out['sz']={'d':ps+[zz],'vb':(X,Y,x1-X,y1-Y)}
# GAME STUDIO
ids=byx(330,800,550,700);X=min(c[1] for c in comps if c[0] in ids)-4;Y=min(c[2] for c in comps if c[0] in ids)-4
d,bb=trace(ids,True,4);out['tag']={'d':d,'vb':bb}
# fundo topográfico: tira logo (inpaint), mantém só as linhas, guarda como máscara alfa
allm=cv2.dilate((m>0).astype(np.uint8),np.ones((25,25),np.uint8))
bg=cv2.inpaint(im,allm*255,5,cv2.INPAINT_TELEA)
bg=bg[8:-8,:]
small=cv2.resize(bg,(960,int(960*bg.shape[0]/bg.shape[1])),interpolation=cv2.INTER_AREA)
a=np.clip((253.5-small.astype(np.float32))/12,0,1)
a=cv2.GaussianBlur(a,(0,0),.6)
a=np.clip(a*1.5,0,1)
# zona limpa atrás da logo (as linhas somem suavemente perto dela)
yy=np.arange(a.shape[0],dtype=np.float32)*(bg.shape[0]/a.shape[0])+8
lo,hi,rp=318,630,80
band=np.clip(np.minimum((yy-(lo-rp))/rp,((hi+rp)-yy)/rp),0,1)
band=band*band*(3-2*band)
a=a*(1-band)[:,None]
a=np.round(a*7)/7
png=np.uint8(a*255)
rgba=np.dstack([np.zeros_like(png)]*3+[png])
ok,buf=cv2.imencode('.png',rgba,[cv2.IMWRITE_PNG_COMPRESSION,9])
out['topo']='data:image/png;base64,'+base64.b64encode(buf).decode()
cv2.imwrite('/tmp/topo_alpha.png',255-png)
js='const SPLASH_ART='+json.dumps(out,separators=(',',':'),default=int)+';\n'
open(os.path.join(R,'src','splash_art.js'),'w').write(js)
print({k:(len(json.dumps(v,default=int)) ) for k,v in out.items()},'total',len(js))
