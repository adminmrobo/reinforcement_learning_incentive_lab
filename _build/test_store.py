"""모든 페이지 넘침·오류와 기록 저장·복원·지우기 점검"""
import asyncio,http.server,threading,functools,os
from playwright.async_api import async_playwright
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8177),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8177/'
P=['index','guide','01_delivery_robot','01b_magok_station','01c_honey_box','02_gatekeeper','03_response','04_opponent','05_deployment','practice','404']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w in (390,1280):
            c=await b.new_context(viewport={'width':w,'height':850})
            for n in P:
                g=await c.new_page();er=[]
                g.on('console',lambda m:er.append(m.text) if m.type=='error' and 'font' not in m.text and 'ERR_' not in m.text else None);g.on('pageerror',lambda e:er.append(str(e)))
                await g.goto(U+n+'.html',wait_until='domcontentloaded');await g.wait_for_timeout(500)
                o=await g.evaluate('document.documentElement.scrollWidth-innerWidth')
                ls=await g.evaluate('localStorage.length')
                dead=await g.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href').slice(1)).filter(h=>h&&!document.getElementById(h))")
                sm=await g.evaluate("[...document.querySelectorAll('.quick,.rec .bt,#t2C')].filter(e=>e.offsetParent&&e.matches('.bt')&&e.getBoundingClientRect().height<44).length")
                print(w,n,'over',o,'err',er,'ls',ls,'dead',dead,sm);await g.close()
            await c.close()
        # 기록 저장
        c=await b.new_context(viewport={'width':390,'height':850});g=await c.new_page()
        for n in ('02_gatekeeper','03_response'):
            await g.goto(U+n+'.html');await g.click('#r1 .pick .bt[data-v="b"]');await g.click('#r2 .pick .bt[data-v="b"]');await g.click('#r3 .pick .bt[data-v="skip"]')
            a=await g.evaluate("[document.querySelector('#board').innerText,document.querySelector('#rec').innerText]")
            await g.reload();d=await g.evaluate("[document.querySelector('#board').innerText,document.querySelector('#rec').innerText,document.querySelectorAll('.round.open').length,document.querySelector('#r2 .mine').innerText]")
            print(n,a,'\n ->',d)
        await g.goto(U+'practice.html#delivery');await g.evaluate("""()=>{const S=PX.S,x=PX;document.querySelectorAll('input[type=range]').forEach(e=>{});}""")
        r=await g.evaluate("""()=>{const i=S0=>S0;const p=PX.S[0],c=p.mine;let hit=false;for(const k of c){const e=document.getElementById('k_'+k[0]);for(let v=+e.min;v<=+e.max+1e-9;v+=+e.step*2){e.value=v;e.oninput();PX.draw();if(PX.DONE[0].some(Boolean))return PX.DONE[0];}}return PX.DONE[0]}""")
        t1=await g.inner_text('#sC');await g.reload();t2=await g.inner_text('#sC');print('practice',r,t1,'->',t2,await g.inner_text('#rec'))
        await g.goto(U+'index.html');print(await g.inner_text('#myrec'))
        await g.locator('#myrec').screenshot(path='/tmp/s_rec.png')
        bt=g.locator('#myrec button');await bt.click();print(await bt.inner_text());await bt.click();await g.wait_for_timeout(600);print('cleared',await g.evaluate('localStorage.length'),await g.is_visible('#myrec'))
        # 망가진 저장값
        await g.evaluate("localStorage.setItem('rl_incentive_lab_v1','{\"02_gatekeeper\":{\"r\":5},\"practice\":{\"d\":[1]},\"x\":3}')")
        er=[];g.on('pageerror',lambda e:er.append(str(e)))
        for n in('index','02_gatekeeper','practice'): await g.goto(U+n+'.html');await g.wait_for_timeout(200)
        print('bad store errors',er)
        for n,s,f in (('02_gatekeeper','#t2P','a'),('03_response','#ir','b'),('guide','#settings','c'),('index','#path','d'),('02_gatekeeper','.quick','e')):
            for w in (390,1280):
                await g.set_viewport_size({'width':w,'height':900});await g.goto(U+n+'.html');await g.locator(s).first.scroll_into_view_if_needed();await g.evaluate("s=>{const e=document.querySelector(s);scrollTo({top:e.getBoundingClientRect().top+scrollY-(s=='#t2P'?520:80),behavior:'instant'})}",s);await g.wait_for_timeout(300);await g.screenshot(path=f'/tmp/s_{f}{w}.png')
        await b.close()
asyncio.run(main())
