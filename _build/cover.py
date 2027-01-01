#!/usr/bin/env python3
"""표지 합성: 코드로 그린 픽셀 거리 + 캐릭터 표정 그림. 사용: python3 cover.py <expressions/images> <chrome 경로>"""
import sys,os,io,base64,glob
from collections import deque
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); IMG=sys.argv[1]
def cut(f,e):
    im=Image.open(sorted(glob.glob(f'{IMG}/{f}/{e}_*.png'))[0]).convert('RGBA'); px=im.load(); w,h=im.size
    if px[2,2][3]>0:
        seen=bytearray(w*h); q=deque([(x,y) for x in range(w) for y in (0,h-1)]+[(x,y) for y in range(h) for x in (0,w-1)]); 
        bg=px[2,2]
        while q:
            x,y=q.popleft()
            if not(0<=x<w and 0<=y<h) or seen[y*w+x]: continue
            c=px[x,y]
            if max(abs(c[i]-bg[i]) for i in range(3))>22: continue
            seen[y*w+x]=1; px[x,y]=(0,0,0,0); q.extend([(x+1,y),(x-1,y),(x,y+1),(x,y-1)])
        if f=='fruitfly':
            for y in range(h//2):
                for x in range(w):
                    c=px[x,y]
                    if c[3] and max(abs(c[i]-bg[i]) for i in range(3))<14: px[x,y]=(0,0,0,0)
    im=im.crop(im.getbbox()); b=io.BytesIO(); im.save(b,'PNG'); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def page(kind):
    L=[('jupanbot','E16',10,250),('haru','E19',215,265),('sia','E07',425,255)] if kind=='01' else [('jupanbot','E16',10,250),('haru','E01',215,265),('moa','E01',425,250)]
    Rr=[('fruitfly','E09',905,275),('x1','E13',1165,215),('x2','E13',1365,215)] if kind=='01' else [('fruitfly','E16',905,275),('x3','E16',1165,215),('x2','E16',1365,215)]
    ch=''.join(f'<img src="{cut(f,e)}" style="left:{x}px;width:{w}px">' for f,e,x,w in L+Rr+[('doctor','E08',662,262)])
    return f'''<body style="margin:0"><style>#c{{position:relative;width:1600px;height:900px;overflow:hidden;background:#fff}}#c img{{position:absolute;bottom:0}}canvas{{position:absolute;left:0;top:0}}</style><div id="c"><canvas id="v" width="1600" height="900"></canvas>{ch}</div>
<script>window.LAB={{}};{open(H+'/rl.js').read()}{open(H+'/town.js').read()}
var g=document.getElementById('v').getContext('2d'),r=RL.rng(5),i,x,y; g.imageSmoothingEnabled=false;
function B(c,x,y,w,h){{g.fillStyle=c;g.fillRect(x,y,w,h);}}
var sky=['#e9f4ff','#f0f8ff','#f6fbff','#fbfdff']; for(i=0;i<4;i++) B(sky[i],0,i*90,1600,90);
function cloud(x,y,s){{[[0,8,60,12],[10,0,26,10],[28,-6,22,16]].forEach(function(a){{B('#ffffff',x+a[0]*s,y+a[1]*s,a[2]*s,a[3]*s);}});B('#dfeaf6',x,y+18*s,60*s,2*s);}}
cloud(90,70,4);cloud(1240,50,4);cloud(1010,130,2);cloud(420,140,2);
for(i=0;i<20;i++){{ var h=60+Math.floor(r()*13)*8,w=80; x=i*80; B(i%2?'#dbe5f2':'#e4ecf6',x,368-h,w,h); for(y=368-h+12;y<350;y+=20) for(var k=0;k<3;k++) B(r()<.4?'#fff0c2':'#f6f9fd',x+12+k*22,y,10,10); }}
B('#b9d8ad',0,364,1600,16); B('#a5c898',0,376,1600,6); for(i=0;i<150;i++) B('#8fb981',Math.floor(r()*400)*4,364+Math.floor(r()*3)*4,4,4);
B('#eef1f7',0,382,1600,26); for(x=0;x<1600;x+=64) B('#d9dfea',x,382,3,26); B('#cbd3e1',0,406,1600,6);
B('#c3cad8',0,412,1600,140); for(i=0;i<700;i++) B(r()<.5?'#b8c0d0':'#ced5e1',Math.floor(r()*400)*4,412+Math.floor(r()*35)*4,4,4); for(x=20;x<1600;x+=130) B('#ffffff',x,478,70,8); B('#cbd3e1',0,552,1600,6); B('#eef1f7',0,558,1600,342); for(x=0;x<1600;x+=100) B('#e1e6ef',x,558,3,342); for(y=640;y<900;y+=90) B('#e1e6ef',0,y,1600,3);
function T(k,x,y,s){{ g.drawImage(TV.get(k),x,y,s,s); }}
function clean(k,x,y,s){{ var c=document.createElement('canvas');c.width=c.height=32;var q=c.getContext('2d');q.drawImage(TV.get(k),0,0);var d=q.getImageData(0,0,32,32),i;for(i=0;i<d.data.length;i+=4){{var a=d.data;if(a[i]>218&&a[i+1]>222&&a[i+2]>232&&!(a[i]>250&&a[i+1]>250))a[i+3]=0;}}q.putImageData(d,0,0);g.drawImage(c,x,y,s,s); }}
clean('S',70,205,224);clean('G',1310,200,224);
clean('~',{'760,405,160' if kind=='01' else '960,405,160'});T('R',{'520,360,176' if kind=='01' else '700,360,176'});
{"g.globalAlpha=1; for(i=0;i<5;i++) B('#f08a24',330+i*36,470,20,8);" if kind=='01' else "[[330,3],[470,4],[610,5]].forEach(function(a){B('#ffd35a',a[0],450,28,28);B('#e0a92b',a[0],474,28,4);B('#fff2bd',a[0]+6,456,6,8);});"}
</script></body>'''
def page_map():
    ch=''.join(f'<img src="{cut(f,e)}" style="left:{x}px;width:{w}px">' for f,e,x,w in [('jupanbot','E16',10,240),('haru','E19',225,250),('moa','E07',430,235),('doctor','E07',680,250),('fruitfly','E09',950,255),('x1','E13',1185,205),('x2','E13',1380,210)])
    J=''.join(open(H+'/'+f).read() for f in ('rl.js','town.js','magok.js','magok_view.js'))
    return f'''<body style="margin:0"><style>#c{{position:relative;width:1600px;height:900px;overflow:hidden;background:#fff}}#c img{{position:absolute;bottom:0}}#w{{position:absolute;left:-40px;top:-330px;width:1680px}}#f{{position:absolute;left:0;right:0;top:0;height:215px;background:linear-gradient(#fff 55%,rgba(255,255,255,0))}}#b{{position:absolute;left:0;right:0;bottom:0;height:330px;background:linear-gradient(rgba(255,255,255,0),#fff 75%)}}</style><div id="c"><div id="w"><canvas id="m" style="width:1680px"></canvas></div><div id="f"></div><div id="b"></div>{ch}</div><script>window.LAB={{}};{J}
var v=new MV.View(document.getElementById('m'),{{max:60,plain:true}});v.draw({{robots:[{{x:8,y:11,c:'#2563eb',carry:true}},{{x:13.5,y:9,c:'#f08a24',carry:true}},{{x:18,y:12.3,c:'#15803d'}},{{x:15,y:12.6,c:'#be185d',carry:true}},{{x:4,y:9.6,c:'#7c3aed'}},{{x:21,y:7,c:'#0e7490',carry:true}}]}});</script></body>'''
from playwright.sync_api import sync_playwright
os.makedirs(H+'/img/cover',exist_ok=True); A=H+'/../assets/img'; os.makedirs(A+'/thumb',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=sys.argv[2]); t=b.new_page(viewport={'width':1600,'height':900})
    for k in ('01','index','01b'):
        t.set_content(page(k) if k!='01b' else page_map()); t.wait_for_timeout(500); t.screenshot(path=f'/tmp/{k}.png'); im=Image.open(f'/tmp/{k}.png').convert('RGB')
        im.save(f'{H}/img/cover/cover_{k}.webp',quality=84,method=6); im.save(f'{A}/cover_{k}.webp',quality=84,method=6)
        im.crop((0,30,1600,870)).resize((1200,630),Image.LANCZOS).save(f'{A}/og_{k}.jpg',quality=86); im.crop((0,150,1600,850)).resize((640,280),Image.LANCZOS).save(f'{A}/thumb/thumb_{k}.webp',quality=84)
        print(k,os.path.getsize(f'{A}/cover_{k}.webp'))
    b.close()
