"""GPT 요청용 참고 그림을 만든다. 사용: python3 make_refs.py <expr/images> <neuron_reaction/assets/img> <chrome>"""
import sys,os
import numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw
H=os.path.dirname(os.path.abspath(__file__)); B=os.path.dirname(H); O=H+'/refs'; os.makedirs(O,exist_ok=True)
X,N,CH=sys.argv[1:4]
L=Image.open(X+'/_sheets/lab6_lineup.png').convert('RGB'); S=Image.open(X+'/_sheets/spares_sheet.png').convert('RGB'); BG=(185,185,183)
def poly(pts,im=L):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).polygon(pts,fill=255); o=Image.new('RGB',im.size,BG); o.paste(im,(0,0),m); a=np.array(o).astype(int); k=abs(a-np.array(BG)).max(2)>40
    l,n=nd.label(k); z=np.bincount(l.ravel()); z[0]=0; big=nd.binary_fill_holes(l==z.argmax()); big=nd.binary_dilation(big,iterations=2)
    a[~big]=BG; o=Image.fromarray(a.astype('uint8')); return o.crop(Image.fromarray((big*255).astype('uint8')).getbbox())
C={'doctor':[(10,130),(246,130),(262,160),(262,225),(246,232),(246,318),(283,318),(283,675),(10,675)],
 'haru':[(300,130),(500,130),(495,500),(480,520),(480,675),(284,675),(284,320),(246,305),(246,236),(262,223),(300,222),(300,130)],
 'sia':[(496,130),(655,130),(655,395),(669,420),(669,675),(482,675),(482,520),(497,500)],
 'moa':[(657,130),(857,130),(857,490),(840,492),(840,675),(674,675),(674,420),(652,395)],
 'jupanbot':[(861,225),(1097,225),(1097,675),(841,675),(841,494),(861,492)],
 'fruitfly':[(1099,225),(1358,225),(1358,675),(1099,675)]}
q=np.array(L); z=q[215:312,236:259]; z[z.max(2)<80]=BG; L=Image.fromarray(q)   # 하루 손끝에 겹친 박사 머리카락 지우기
P={k:poly(v,L) for k,v in C.items()}
for k,b in {'x1':(100,90,515,705),'x2':(525,70,880,705),'x3':(895,275,1200,705)}.items(): P[k]=S.crop(b).resize((int((b[2]-b[0])*.78),int((b[3]-b[1])*.78)),Image.LANCZOS)
SETS=[s.split('+') for s in ('doctor+haru+fruitfly+jupanbot','sia+moa','x1+x2+x3','jupanbot+haru+fruitfly','jupanbot+fruitfly','sia+moa+haru','doctor+fruitfly+jupanbot','haru+x1+x2+x3','moa+fruitfly','doctor+haru')]
for s in SETS:
    w=sum(P[k].width+50 for k in s)+50; h=max(P[k].height for k in s)+80; im=Image.new('RGB',(w,h),BG); x=50
    for k in s: im.paste(P[k],(x,h-40-P[k].height)); x+=P[k].width+50
    im.save(f'{O}/cast_{"_".join(s)}.png',optimize=True)
st=Image.open(N+'/cover_v2_01.webp').convert('RGB'); st.resize((1280,720),Image.LANCZOS).save(O+'/style_pixel.png',optimize=True)
from playwright.sync_api import sync_playwright
rd=lambda f:open(B+'/'+f,encoding='utf-8').read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CH); t=b.new_page(viewport={'width':1536,'height':1024})
    t.set_content('<body style="margin:0;background:#fff"><canvas id=c width=1024 height=1024></canvas><script>window.LAB={};'+rd('rl.js')+rd('town.js')+"var g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#fff';g.fillRect(0,0,1024,1024);g.drawImage(TV.get('R'),64,64,896,896);</script>")
    t.screenshot(path=O+'/robot_sprite.png',clip=dict(x=0,y=0,width=1024,height=1024))
    t.set_content('<body style="margin:0;background:#fff"><div style="width:1536px"><canvas id=m style="width:1536px"></canvas></div><script>window.LAB={};'+''.join(rd(f) for f in('rl.js','town.js','magok.js','magok_view.js'))+"new MV.View(m,{max:60,plain:true}).draw({robots:[]});</script>")
    t.locator('#m').screenshot(path=O+'/map_magok.png'); b.close()
im=Image.open(O+'/map_magok.png').convert('RGB'); im.thumbnail((1280,1280)); im.save(O+'/map_magok.png',optimize=True)
