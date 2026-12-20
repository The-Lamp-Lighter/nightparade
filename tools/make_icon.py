# Ícone do Night Parade: uma figura só, grande e limpa, sobre fundo simples.
from PIL import Image, ImageDraw
import os, sys, random
PK=os.environ.get('NINJA_PACK','ninja-adventure')+'/'
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
HERO=sys.argv[1] if len(sys.argv)>1 else 'Actor/Character/NinjaRed/Faceset.png'
N=80
def unbg(im):
    im=im.copy();px=im.load();w,h=im.size;bg=px[0,0];seen=set();st=[(x,y) for x in range(w) for y in (0,h-1)]+[(x,y) for y in range(h) for x in (0,w-1)]
    while st:
        x,y=st.pop()
        if (x,y) in seen or not(0<=x<w and 0<=y<h):continue
        seen.add((x,y));c=px[x,y]
        if c[3]==0 or sum(abs(c[i]-bg[i]) for i in range(3))<10:
            px[x,y]=(0,0,0,0);st+=[(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
    return im
def outline(im,col,th):
    a=im.getchannel('A');o=Image.new('RGBA',(im.width+2*th,im.height+2*th),(0,0,0,0))
    for dx in range(-th,th+1):
        for dy in range(-th,th+1):
            if abs(dx)+abs(dy)>th:continue
            s=Image.new('RGBA',im.size,col);s.putalpha(a);o.alpha_composite(s,(th+dx,th+dy))
    o.alpha_composite(im,(th,th));return o
def background(pal):
    im=Image.new('RGBA',(N,N),pal['bg']);d=ImageDraw.Draw(im)
    # lua grande atrás, com um anel pontilhado (dither)
    cx,cy,r=56,24,20
    for y in range(N):
        for x in range(N):
            dd=((x-cx)**2+(y-cy)**2)**.5
            if dd<=r: im.putpixel((x,y),pal['moon'] if dd<r-2 else pal['moon2'])
            elif dd<=r+5 and (x+y)%2==0 and dd>r+1: im.putpixel((x,y),pal['dot'])
    # faixas de pontinhos no canto oposto
    for y in range(N):
        for x in range(N):
            if x+y>N+30 and (x%2==0 and y%2==0): im.putpixel((x,y),pal['dot'])
    random.seed(3)
    for sx,sy in [(9,10),(19,5),(6,25),(70,58)]:
        for dx,dy in [(0,0),(1,0),(-1,0),(0,1),(0,-1)]: im.putpixel((sx+dx,sy+dy),pal['star'] if (dx,dy)==(0,0) else pal['star2'])
    return im
PAL={'bg':(30,22,62,255),'moon':(255,228,160,255),'moon2':(236,190,118,255),'dot':(70,52,128,255),'star':(255,246,220,255),'star2':(150,130,210,255)}
face=unbg(Image.open(PK+HERO).convert('RGBA'))
# tira pixels soltos (pedacinhos separados do corpo)
import numpy as np
from scipy import ndimage
a=np.array(face)[:,:,3]>0;lab,n=ndimage.label(a)
if n>1:
    sizes=ndimage.sum(a,lab,range(1,n+1));arr=np.array(face)
    for i,sz in enumerate(sizes):
        if sz<8: arr[lab==i+1]=0
    face=Image.fromarray(arr)
face=face.crop(face.getbbox())
fig=face.resize((face.width*2,face.height*2),Image.NEAREST)
fig=outline(fig,(255,246,232,255),2)
fig=outline(fig,(16,10,30,255),2)
bg=background(PAL)
fore=Image.new('RGBA',(N,N),(0,0,0,0))
fx=(N-fig.width)//2-3;fy=N-fig.height+10   # corta embaixo, como um retrato
fore.alpha_composite(fig,(fx,fy))
full=bg.copy();full.alpha_composite(fore)
out=os.path.join(R,'icon');os.makedirs(out,exist_ok=True)
full.resize((N*8,N*8),Image.NEAREST).save(os.path.join(out,'icon-640.png'))
big=full.resize((512,512),Image.NEAREST);big.save(os.path.join(out,'icon-512.png'))
if '--preview' in sys.argv: sys.exit()
res=os.path.join(R,'app','android','app','src','main','res')
def rounded(im,rad):
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).rounded_rectangle([0,0,im.width-1,im.height-1],rad,fill=255);o=im.copy();o.putalpha(m);return o
def circle(im):
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).ellipse([0,0,im.width-1,im.height-1],fill=255);o=im.copy();o.putalpha(m);return o
for k,f in {'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}.items():
    d=os.path.join(res,'mipmap-'+k);os.makedirs(d,exist_ok=True)
    s=int(48*f);ic=big.resize((s,s),Image.NEAREST)
    rounded(ic,int(s*.2)).save(os.path.join(d,'ic_launcher.png'));circle(ic).save(os.path.join(d,'ic_launcher_round.png'))
    a=int(108*f)  # ícone adaptativo: a figura inteira ocupa a área de 72dp, o fundo preenche tudo
    inner=int(a*74/108)  # o ícone inteiro cobre o círculo visível (66dp); só os cantos somem
    lay=Image.new('RGBA',(a,a),(0,0,0,0));lay.alpha_composite(full.resize((inner,inner),Image.NEAREST),((a-inner)//2,(a-inner)//2))
    lay.save(os.path.join(d,'ic_launcher_foreground.png'))
    Image.new('RGBA',(a,a),PAL['bg']).save(os.path.join(d,'ic_launcher_background.png'))
for d in os.listdir(res):
    p=os.path.join(res,d,'splash.png')
    if d.startswith('drawable') and os.path.exists(p):
        sp=Image.open(p);w,h=sp.size;c=Image.new('RGB',(w,h),PAL['bg'][:3]);s=min(w,h)//2//N*N or N
        c.paste(rounded(full.resize((s,s),Image.NEAREST),s//5),((w-s)//2,(h-s)//2),rounded(full.resize((s,s),Image.NEAREST),s//5));c.save(p)
print('ícone pronto')
