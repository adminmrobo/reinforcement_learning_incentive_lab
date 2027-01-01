"""받은 out 폴더를 사이트에 반영한다. 사용: python3 import_out.py <out 폴더>  (그다음 finalize.sh)
표지 cover_* → assets/img + og_* + thumb/ , 본문 → assets/img/<키>.webp(1200x675), 설정 시트 → gpt/refs_out/"""
import sys,os,glob
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); B=os.path.dirname(H); A=os.path.join(B,'..','assets','img')
def save(im,p,cap):
    q=90
    while True:
        im.save(p,quality=q,method=6)
        if os.path.getsize(p)<=cap*1024 or q<=60: return
        q-=4
for f in sorted(glob.glob(sys.argv[1]+'/**/*.png',recursive=True)):
    k=os.path.basename(f)[:-4]; im=Image.open(f).convert('RGB')
    if k.startswith('ref_'): os.makedirs(H+'/refs_out',exist_ok=True); im.save(f'{H}/refs_out/{k}.png',optimize=True); continue
    w,h=im.size; n=round(w*9/16); im=im.crop((0,(h-n)//2,w,(h-n)//2+n))
    if k.startswith('cover_'):
        s=k[6:]; im=im.resize((1600,900),Image.LANCZOS); os.makedirs(B+'/img/cover',exist_ok=True)
        save(im,f'{B}/img/cover/{k}.webp',220); save(im,f'{A}/{k}.webp',220)
        im.crop((0,30,1600,870)).resize((1200,630),Image.LANCZOS).save(f'{A}/og_{s}.jpg',quality=86)
        im.crop((0,150,1600,850)).resize((640,280),Image.LANCZOS).save(f'{A}/thumb/thumb_{s}.webp',quality=84)
    else: save(im.resize((1200,675),Image.LANCZOS),f'{A}/{k}.webp',180)
    print(k)
