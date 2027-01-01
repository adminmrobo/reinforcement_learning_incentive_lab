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
        for f in sys.argv[3].split(',') if len(sys.argv)>3 else ('index.html','01_delivery_robot.html','01b_magok_station.html','02_gatekeeper.html','03_response.html'):
            c=b.new_context(viewport={'width':w,'height':900}); c.route('**/*',lambda r: r.continue_() if r.request.url.startswith(('file','data','blob')) else r.abort()); t=c.new_page(); er=[]
            t.on('pageerror',lambda e:er.append(str(e))); t.on('console',lambda m: er.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
            t.goto('file://'+R+'/'+f); t.wait_for_timeout(700)
            ck(f'{f} {w} 가로 넘침',t.evaluate('document.documentElement.scrollWidth')<=w,t.evaluate('document.documentElement.scrollWidth'))
            t.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')"); t.wait_for_timeout(500)
            ck(f'{f} {w} 장면 그림',t.evaluate("[...document.querySelectorAll('img[src^=assets]')].filter(i=>!i.naturalWidth).length")==0,t.evaluate("document.querySelectorAll('img[src^=assets]').length"))
            ck(f'{f} {w} 빈 그림',t.evaluate("[...document.images].filter(i=>!i.closest('.result')&&i.loading!=='lazy'&&!i.naturalWidth).length")==0)
            if S: t.screenshot(path=f'{S}/{f[:2]}_{w}_top.png')
            if f=='index.html':
                ck('미로 걸음 수',t.evaluate('MZ.R.map(r=>r.steps).join()')=='514,259,47,14'); ck('미로 평균',t.evaluate("(()=>{var a=MZ.average(new RL.Town(MZ.MAP),200,80);return [0,5,15,50].map(i=>Math.round(a[i])).join()})()")=='566,289,38,15')
                t.click('#mzE'); ck('미로 도착',t.locator('.mz .in').count()==4,t.inner_text('#mzR').replace('\n',' ')); t.click('#mzP'); t.wait_for_timeout(3000); ck('미로 달리는 중',0<t.locator('.mz .in').count()<4,t.inner_text('#mzR').replace('\n',' '))
                if S: t.locator('#maze').screenshot(path=f'{S}/maze_{w}.png')
            if f.startswith('01_'):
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
            if f.startswith('01_'):
                for i in ('dgTree','dgDisc','dgHalf','dgEps','dgScale','dgRace'): ck('도해 '+i,t.locator(f'#{i} canvas').count()==1 and len(t.inner_text(f'#{i} .dgcap'))>10)
            if f.startswith('01b'):
                tx=lambda i:t.inner_text('#'+i); cl=lambda s:t.click(s)
                setv=lambda i,v:t.evaluate(f"(()=>{{var e=document.getElementById('{i}');e.value={v};e.dispatchEvent(new Event('input'))}})()")
                ck('자리 257곳',t.evaluate('[...MG.kind].filter(x=>x).length')==257)
                for _ in range(3): cl('#learn [data-n="1000"]')
                ck('길 배우기','m' in tx('m2O'),tx('m2O').replace('\n',' ')); cl('#m2Go'); t.wait_for_function("document.getElementById('m2M').textContent.includes('만에')",timeout=30000); ck('배달 재생',True,tx('m2M'))
                go=lambda: (cl('#m3Go'),t.wait_for_timeout(2500))
                setv('m3P',.2); go(); ck('혼잡 0.2 → 36대','36대' in tx('m3M'),tx('m3M')[:30])
                setv('m3P',.5); go(); ck('혼잡 0.5',' 485m' in ' '+tx('m3O').replace('\n',' '),tx('m3O').replace('\n',' '))
                cl('#m3Blk'); go(); ck('공사해도 거의 배달',int(tx('m3O').split('완료')[1].split('/')[0])>=38,tx('m3O').replace('\n',' '))
                setv('m3P',0); setv('m3D',.5); cl('#m3Blk'); go(); ck('거리 먹이 → 0대','0 / 40' in tx('m3O'))
                for r,n in ((10,40),(3,40),(1,40)):
                    setv('m4R',r); setv('m4N',n); cl('#m4E'); t.wait_for_timeout(300); ck(f'하루 로봇{r} 주문{n}',f'{n}건' in tx('m4T'),t.inner_text('#m4T tr:first-child').replace('\t',' '))
                avg=t.evaluate("(()=>{var o={};[0,.5].forEach(function(p){var tb=MG.tables(Object.assign({},MG.DEF,{crowd:p})),a=[1,2,3,4,5].map(function(s){return MG.day(tb,10,MG.orders(40,s));}),v=function(f){return (a.reduce(function(x,y){return x+y[f];},0)/5).toFixed(1);};o[p]=[v('total'),v('crowd'),v('km')].join('/');});return o;})()")
                ck('본문 평균값',avg=={'0':'16.7/4.3/43.7','0.5':'16.8/0.8/48.9'},avg)
                for q in t.locator('.qitem').all(): q.locator(f'[data-v="{q.get_attribute("data-ans")}"]').click()
                ck('퀴즈 2',t.locator('.fb.ok').count()==2); ck(f'{w} 조작 뒤 넘침',t.evaluate('document.documentElement.scrollWidth')<=w)
            if f.startswith('02'):
                tx=lambda i:t.inner_text('#'+i).replace('\n',' ').replace('\t',' '); cl=lambda s:t.click(s)
                setv=lambda i,v:t.evaluate(f"(()=>{{var e=document.getElementById('{i}');e.value={v};e.dispatchEvent(new Event('input'))}})()")
                for i in ('dgDist','dgFour','dgHump','dgAvg','dgBlind'): ck('도해 '+i,t.locator(f'#{i} canvas').count()==1 and len(t.inner_text(f'#{i} .dgcap'))>10)
                cl('#t1S'); ck('2부 도구1',all(x in tx('t1O') for x in ('17건','9건','8건','1건')),tx('t1O')); t.locator('#t1G').click(position={'x':t.locator('#t1G').bounding_box()['width']*.4,'y':200}); ck('점 누르기','의심 점수' in tx('t1M'),tx('t1M'))
                ck('2부 도구2 만점','전부 막기 10점 1.0% 10 0 990' in tx('t2T'),tx('t2T')[:120]); setv('t2F',-.1); ck('−89점','−89점' in tx('t2T'))
                for m,e in ((10,'3.2'),(50,'2.6'),(1,'3.7')): setv('t3M',m); cl('#t3B'); ck(f'도구3 놓침 {m}',t.inner_text('#t3CV')==e,tx('t3O'))
                for _ in range(3): cl('#lv4 [data-n="10"]')
                ck('도구4 30일','3.0부터' in tx('t4O'),tx('t4O'))
                for v,e in (('0','236건'),('0.05','38.6건'),('0.1','28.8건'),('0.2','19.6건')): cl(f'#t5S [data-v="{v}"]'); cl('#t5Go'); t.wait_for_function("!document.getElementById('t5Go').disabled",timeout=60000); ck('도구5 '+v,e in tx('t5O'),tx('t5O'))
                for i,e in ((0,'932건'),(1,'65.3')): t.locator('#t6P .bt').nth(i).click(); t.wait_for_function("!document.getElementById('t6Go').disabled",timeout=60000); ck(f'도구6 안{i+1}',e in tx('t6O'),tx('t6O'))
                setv('t6c',.3); cl('#t6Go'); t.wait_for_timeout(1500); ck('2부 과제 3개',t.locator('.mission.done').count()==3,tx('t6O'))
                ck('배운 문지기 186/200',t.evaluate("(()=>{var n=0;for(var s=0;s<200;s++){var K=new GT.Keeper({fn:-10,fp:-1},{seed:s+1,eps:.1});for(var i=0;i<30;i++)K.live(GT.day(s*977+i+1));if(K.from()===3)n++;}return n;})()")==186)
                for r in t.locator('.round').all(): r.locator('[data-v="b"]').first.click()
                ck('점수판 2부',True,tx('board'))
                for q in t.locator('.qitem').all(): q.locator(f'[data-v="{q.get_attribute("data-ans")}"]').click()
                ck('2부 퀴즈 5',t.locator('.fb.ok').count()==5); ck(f'{w} 2부 조작 뒤 넘침',t.evaluate('document.documentElement.scrollWidth')<=w)
                if S:
                    for i in ('three','lv1','lv2','lv3','lv4','lv5','duel','check','field'): t.locator('#'+i).screenshot(path=f'{S}/g_{i}_{w}.png')
            if f.startswith('03'):
                tx=lambda i:t.inner_text('#'+i).replace('\n',' ').replace('\t',' '); cl=lambda s:t.click(s)
                setv=lambda i,v:t.evaluate(f"(()=>{{var e=document.getElementById('{i}');e.value={v};e.dispatchEvent(new Event('input'))}})()")
                wait=lambda b:t.wait_for_function(f"!document.querySelector('{b}').disabled",timeout=90000)
                for i in ('dgChain','dgLook','dgHero','dgBayes','dgSpread'): ck('도해 '+i,t.locator(f'#{i} canvas').count()==1 and len(t.inner_text(f'#{i} .dgcap'))>10)
                cl('#lv1 [data-a="0"]'); cl('#lv1 [data-a="2"]'); cl('#t1F'); ck('3부 도구1 30일','30일이 끝났' in tx('t1S'),tx('t1O'))
                ck('30일 평균 56.6·15.9',t.evaluate("[[0,0,1],[0,2,2]].map(function(pi){var t=0,r=RL.rng(4);for(var k=0;k<20000;k++){var s=0;for(var d=0;d<30;d++){t-=OP.pay(s,pi[s],OP.DEF)/20000;s=OP.next(s,pi[s],OP.DEF,r);}}return t.toFixed(1);}).join()")=='56.6,15.9')
                for g,e in ((.5,'3.00'),(.6,'0.63'),(.95,'0.55')): setv('t2G',g); ck(f'도구2 {g}',e in tx('t2O'),tx('t2O'))
                cl('#lv2 [data-d="10000"]'); wait('#lv2 [data-d="10000"]'); ck('0.95 만일 167명','167명' in tx('t2X'),tx('t2X')); setv('t2G',.5); cl('#lv2 [data-d="300"]'); wait('#lv2 [data-d="300"]'); ck('0.5 300일 200명','200명이' in tx('t2X'),tx('t2X'))
                setv('t3A',1); ck('도구3 상 1 → 7.4%','7.4%' in tx('t3P'),tx('t3P')+tx('t3R')); setv('t3A',5); ck('점수판 −0.26','−0.26' in tx('t3R'),tx('t3R')); setv('t3A',0); setv('t3B',7); ck('복구마다 7','정상이면 복구' in tx('t3P') and '6.00' in tx('t3R')); setv('t3B',6); ck('복구마다 6은 지킴','정상이면 지켜보기' in tx('t3P'))
                for v,e in (('1','2.49'),('2','1.10'),('3','0.96'),('4','0.92')): cl(f'#t4S [data-v="{v}"]'); cl('#t4Go'); wait('#t4Go'); ck('도구4 기억 '+v,e in tx('t4O'),tx('t4O'))
                cl('#t4V')
                for v,e in (('none','29.00'),('first','6.32'),('top','0.99')): cl(f'#t5S [data-v="{v}"]'); ck('도구5 '+v,e in tx('t5O'),tx('t5O'))
                cl('#t5S [data-v="learn"]'); cl('#t5L [data-d="30000"]'); wait('#t5L [data-d="30000"]'); ck('도구5 배움',float(tx('t5O').split('하루 손해')[1].split()[0])<1.15,tx('t5O')); cl('#t5P'); t.wait_for_timeout(2600); cl('#t5P'); ck('하루씩','일째' in tx('t5M'),tx('t5M'))
                ck('본문 표 배움 1.04·1.41',t.evaluate("[OP.NET,Object.assign({},OP.NET,{in:.2,sp:.6})].map(function(N){var l=0;for(var s=1;s<=10;s++)l+=OP.nrun(new OP.NLearner(.95,null,{seed:s,N:N}).train(30000).rule(),30000,5,N).loss/10;return l.toFixed(2);}).join()")=='1.04,1.41')
                for i,e in ((0,'14.23'),(1,'0.99'),(2,'1.05')): t.locator('#t6P .bt').nth(i).click(); t.wait_for_timeout(200); wait('#t6Go'); ck(f'3부 도구6 {i}',e in tx('t6O'),tx('t6O'))
                setv('t6b',1); setv('t6d',.3); cl('#t6Go'); t.wait_for_timeout(200); wait('#t6Go'); ck('3부 과제 3개',t.locator('.mission.done').count()==3,tx('t6O'))
                for r in t.locator('.round').all(): r.locator('[data-v="b"]').first.click()
                ck('점수판 3부',True,tx('board'))
                for q in t.locator('.qitem').all(): q.locator(f'[data-v="{q.get_attribute("data-ans")}"]').click()
                ck('3부 퀴즈 5',t.locator('.fb.ok').count()==5); ck(f'{w} 3부 조작 뒤 넘침',t.evaluate('document.documentElement.scrollWidth')<=w)
                if S:
                    for i in ('three','lv1','lv2','lv3','lv4','lv5','duel','check','field'): t.locator('#'+i).screenshot(path=f'{S}/g_{i}_{w}.png')
            ck(f'{f} {w} 콘솔 오류',not er,er[:3]); c.close()
    b.close()
print('실패',bad)
