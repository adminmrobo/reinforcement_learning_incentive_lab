#!/usr/bin/env python3
"""fruitfly-lab-expressions/images 의 표정 PNG를 150px WebP로 줄여 sprites.json을 만든다. 사용: python3 sprites.py <images 폴더>"""
import sys,os,glob,json,base64,io
from PIL import Image
D={'doc':'doctor','asst':'haru','robo':'jupanbot','sia':'sia','moa':'moa','fly':'fruitfly','x1':'x1','x2':'x2','x3':'x3'}
out={}
for k,f in D.items():
    for p in sorted(glob.glob(os.path.join(sys.argv[1],f,'E??_*.png'))):
        e=os.path.basename(p)[:3].lower()
        if f'{k}_{e}' in out: continue
        im=Image.open(p).convert('RGBA'); im.thumbnail((150,150),Image.LANCZOS); b=io.BytesIO(); im.save(b,'WEBP',quality=82,method=6)
        out[f'{k}_{e}']='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sprites.json'),'w'))
print(len(out))
