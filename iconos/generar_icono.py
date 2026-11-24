from PIL import Image,ImageDraw,ImageFilter,ImageFont
import math,random,os
S=2048
def bg(size,full=True):
    im=Image.new('RGB',(size,size));px=im.load()
    cx,cy=size*.5,size*.38
    for y in range(size):
        for x in range(size):
            d=math.hypot(x-cx,(y-cy)*1.05)/size
            t=min(1,d*1.35)
            r=int(40*(1-t)+7*t);g=int(52*(1-t)+9*t);b=int(112*(1-t)+22*t)
            px[x,y]=(r,g,b)
    return im
def emblem(size):
    """emblema sobre fondo transparente, ocupa ~62% (zona segura adaptativa)"""
    im=Image.new('RGBA',(size,size),(0,0,0,0));d=ImageDraw.Draw(im);c=size/2
    R=size*.31
    # aro de forja (anillo ambar)
    ring=Image.new('RGBA',(size,size),(0,0,0,0));rd=ImageDraw.Draw(ring)
    for i,(w,col) in enumerate([(size*.034,(255,170,40,255)),(size*.016,(255,225,120,255))]):
        rd.ellipse([c-R-w/2,c-R-w/2,c+R+w/2,c+R+w/2],outline=col,width=int(w))
    glow=ring.filter(ImageFilter.GaussianBlur(size*.02));im=Image.alpha_composite(im,glow);im=Image.alpha_composite(im,ring);d=ImageDraw.Draw(im)
    # letra A geometrica
    topx,topy=c,c-R*.78;bl=(c-R*.62,c+R*.74);br=(c+R*.62,c+R*.74);t=size*.058
    def bar(p,q,w,col):
        ang=math.atan2(q[1]-p[1],q[0]-p[0]);nx,ny=-math.sin(ang)*w/2,math.cos(ang)*w/2
        d.polygon([(p[0]+nx,p[1]+ny),(q[0]+nx,q[1]+ny),(q[0]-nx,q[1]-ny),(p[0]-nx,p[1]-ny)],fill=col)
    base=c+R*.74;blx=c-R*.62;brx=c+R*.62;tw=t
    L=[(c-tw*.95,topy),(c+tw*.1,topy),(blx+t*.62,base),(blx-t*.62,base)]
    Rr=[(c-tw*.1,topy),(c+tw*.95,topy),(brx+t*.62,base),(brx-t*.62,base)]
    sh=Image.new('RGBA',(size,size),(0,0,0,0));sd=ImageDraw.Draw(sh)
    for poly in(L,Rr):sd.polygon([(x+size*.012,y+size*.02) for x,y in poly],fill=(0,0,0,150))
    sh=sh.filter(ImageFilter.GaussianBlur(size*.012));im=Image.alpha_composite(im,sh);d=ImageDraw.Draw(im)
    d.polygon(L,fill=(246,246,252,255));d.polygon(Rr,fill=(208,214,230,255))
    d.line([(c-tw*.1,topy),(blx-t*.62+ (c-tw*.1-(blx-t*.62))*0,base)],fill=(0,0,0,0))
    # cubo isometrico luminoso como travesano
    cy2=c+R*.18;cs=R*.34
    pts_top=[(c,cy2-cs),(c+cs*.87,cy2-cs*.5),(c,cy2),(c-cs*.87,cy2-cs*.5)]
    pts_l=[(c-cs*.87,cy2-cs*.5),(c,cy2),(c,cy2+cs),(c-cs*.87,cy2+cs*.5)]
    pts_r=[(c+cs*.87,cy2-cs*.5),(c,cy2),(c,cy2+cs),(c+cs*.87,cy2+cs*.5)]
    gl=Image.new('RGBA',(size,size),(0,0,0,0));gd=ImageDraw.Draw(gl);gd.ellipse([c-cs*1.5,cy2-cs*1.5,c+cs*1.5,cy2+cs*1.5],fill=(60,220,255,110));gl=gl.filter(ImageFilter.GaussianBlur(size*.04));im=Image.alpha_composite(im,gl);d=ImageDraw.Draw(im)
    d.polygon(pts_top,fill=(170,245,255,255));d.polygon(pts_l,fill=(40,190,235,255));d.polygon(pts_r,fill=(20,140,205,255))
    for a,b in[(pts_top[0],pts_top[1]),(pts_top[1],pts_top[2]),(pts_top[2],pts_top[3]),(pts_top[3],pts_top[0]),(pts_l[1],pts_l[2]),(pts_l[2],pts_l[3]),(pts_r[2],pts_r[3])]:
        d.line([a,b],fill=(230,255,255,255),width=max(2,int(size*.004)))
    # chispas
    random.seed(7)
    for i in range(16):
        ang=random.random()*6.283;rr=R*(1.02+random.random()*.3);x=c+math.cos(ang)*rr;y=c+math.sin(ang)*rr;s=size*(.006+random.random()*.012)
        col=random.choice([(255,200,70,255),(255,235,150,255),(120,230,255,255)])
        d.polygon([(x,y-s*1.6),(x+s,y),(x,y+s*1.6),(x-s,y)],fill=col)
    return im
def make_icon(size=1024,rounded=False):
    b=bg(size//2).resize((size,size),Image.LANCZOS).convert('RGBA')
    e=emblem(size*2).resize((size,size),Image.LANCZOS)
    out=Image.alpha_composite(b,e)
    return out

