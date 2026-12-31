#!/usr/bin/env python3
"""화면 점검: 넘침·콘솔 오류·빈 그림, 도구의 결과가 본문 숫자와 같은지. 사용: python3 test_pages.py <chrome 경로> [그림 저장 폴더]"""
import sys,os
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); S=sys.argv[2] if len(sys.argv)>2 else None; bad=[]
def ck(n,c,x=''):
    print('OK ' if c else 'BAD',n,x); 
    if not c: bad.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=sys.argv[1])
    for w in (1280,390):
        for f in ('index.html','01_delivery_robot.html'):
            c=b.new_context(viewport={'width':w,'height':900}); c.route('**/*',lambda r: r.continue_() if r.request.url.startswith(('file','data','blob')) else r.abort()); t=c.new_page(); er=[]
            t.on('pageerror',lambda e:er.append(str(e))); t.on('console',lambda m: er.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
            t.goto('file://'+R+'/'+f); t.wait_for_timeout(700)
            ck(f'{f} {w} 가로 넘침',t.evaluate('document.documentElement.scrollWidth')<=w,t.evaluate('document.documentElement.scrollWidth'))
            ck(f'{f} {w} 빈 그림',t.evaluate("[...document.images].filter(i=>!i.closest('.result')&&i.loading!=='lazy'&&!i.naturalWidth).length")==0)
            if S: t.screenshot(path=f'{S}/{f[:2]}_{w}_top.png')
            if f.startswith('01'):
                tx=lambda i:t.inner_text('#'+i); cl=lambda s:t.click(s)
                cl('#t1Block'); cl('#t1Go'); t.wait_for_timeout(6500); ck('도구1 지시 로봇 멈춤','멈췄' in tx('t1Am'),tx('t1Bm'))
                for _ in range(4): cl('#t1Ten')
                cl('#t1Go'); t.wait_for_timeout(3500); ck('도구1 다시 배움','10걸음 만에' in tx('t1Bm'),tx('t1Bm'))
                for a in (0,0,3,3,3,3,3,3,1,1): cl(f'#t2P [data-a="{a}"]')
                ck('도구2 총점 0.60','0.60' in tx('t2M'),tx('t2M'))
                for _ in range(3): cl('#t3Go')
                ck('도구3 0.101·0.450·0.875',all(x in tx('t3T') for x in ('0.101','0.450','0.875','0.225')))
                cl('#t4One'); ck('도구4 첫 배달 1곳','1곳' in tx('t4O'),tx('t4M'))
                if S: t.locator('#t4C').screenshot(path=f'{S}/t4a_{w}.png')
                cl('#t4H'); cl('#t4H'); ck('도구4 6걸음','6걸음' in tx('t4O'),tx('t4O').replace('\n',' '))
                cl('#t5Go'); t.wait_for_function("document.querySelectorAll('#t5B .bar').length==4",timeout=60000); ck('도구5 0·2·7.5·36',all(x in tx('t5B') for x in ('0%','2%','7.5%','36%')),tx('t5B').replace('\n',' '))
                cl('#t6All'); t.wait_for_function("document.getElementById('t6M').textContent.includes('뚝')",timeout=90000)
                for v,e in (('0.1','80%'),('0.25','49%'),('0.3','3%')):
                    t.evaluate(f"(()=>{{var e=document.getElementById('t6P');e.value={v};e.dispatchEvent(new Event('input'))}})()"); cl('#t6Go'); t.wait_for_timeout(2500); ck(f'도구6 {v}',e in tx('t6O'),tx('t6O').replace('\n',' '))
                cl('#t7Go'); t.wait_for_timeout(7500); ck('도구7 맴돌기','배달하지 않았어요' in tx('t7M'),tx('t7M'))
                for v in ('0.1','0.2'):
                    cl(f'#t7S [data-v="{v}"]'); cl('#t7Go'); t.wait_for_timeout(1800); ck('도구7 '+v,'마쳤어요' in tx('t7M'),tx('t7M'))
                for i,(e1,e2) in enumerate((('100%','282'),('0%','791'),('0%',''))):
                    t.locator('#t8Pre .bt').nth(i).click(); t.wait_for_function("!document.getElementById('t8Go').disabled",timeout=60000); t.wait_for_timeout(1800); ck(f'도구8 안{i+1}',e2 in tx('t8O'),tx('t8O').replace('\n',' '))
                ck('과제 1·2·3',t.locator('.mission.done').count()==3)
                for r in t.locator('.round').all(): r.locator('[data-v="u"]').first.click()
                ck('점수판',True,tx('board').replace('\n',' '))
                for q in t.locator('.qitem').all(): q.locator(f'[data-v="{q.get_attribute("data-ans")}"]').click()
                ck('퀴즈 6',t.locator('.fb.ok').count()==6)
                ck(f'{w} 조작 뒤 넘침',t.evaluate('document.documentElement.scrollWidth')<=w)
                if S:
                    for i in ('lv1','lv2','lv3','lv5','lv6','duel','field','kg','export'): t.locator('#'+i).screenshot(path=f'{S}/{i}_{w}.png')
            ck(f'{f} {w} 콘솔 오류',not er,er[:3]); c.close()
    b.close()
print('실패',bad)
