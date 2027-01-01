// 4부 본문 숫자. node experiments_game.js
const B='./';require(B+'rl.js');require(B+'game.js');
const avg=(f,R)=>{let s=0;for(let i=1;i<=R;i++)s+=f(i)/R;return s};
for(const p of[1,0,.5,.6,.75,.9])console.log('두문 p',p,'최악',GM.worst2(p),'배우는 상대 51~200일',avg(s=>GM.two(p,200,s).slice(50).reduce((a,z)=>a+z.x,0)/150,400).toFixed(2),'첫10일',avg(s=>GM.two(p,10,s).reduce((a,z)=>a+z.x,0)/10,400).toFixed(2));
{const h=[];for(let s=1;s<=400;s++){const L=GM.two(1,200,s);h.push(L.findIndex(z=>z.a==1)+1)}h.sort((a,b)=>a-b);console.log('A만 지킬때 B를 처음 시도',h[200],h[360])}
for(const al of[.05,.1,.2])console.log('둘다',al,'손해',avg(s=>GM.both(5000,s,{al}).slice(1000).reduce((a,z)=>a+z.x,0)/4000,50).toFixed(3),'A지킴',avg(s=>GM.both(5000,s,{al}).slice(1000).filter(z=>z.g==0).length/4000,50).toFixed(3),'A공격',avg(s=>GM.both(5000,s,{al}).slice(1000).filter(z=>z.a==0).length/4000,50).toFixed(3));
for(const n of[10,100,1000,10000]){const L=GM.fict(n),z=L[n-1];console.log('가상놀이',n,z.p.toFixed(3),z.q.toFixed(3),(L.reduce((a,b)=>a+b.x,0)/n).toFixed(3))}
for(const p of[.2,.3,.33,.34,.4,.5,.75])console.log('먼저 알림',p,GM.lead(p).toFixed(3),'10%착오',GM.lead(p,.1).toFixed(3));
console.log('수위',GM.level(GM.V5,2),GM.cover(GM.V5,2));
for(const k of['fix','react','equal','turn','mix'])console.log(k,'배우는상대',avg(s=>GM.play(GM.guard(k),20000,s).loss,20).toFixed(2),'무작위',avg(s=>GM.play(GM.guard(k),20000,s,{kind:'random'}).loss,20).toFixed(2),'못보는상대',avg(s=>GM.play(GM.guard(k),20000,s,{see:false}).loss,20).toFixed(2));
for(const m of[0,.2,.4,.6,.8,1])console.log('react 섞기',m,avg(s=>GM.play(GM.guard('react',m),20000,s).loss,20).toFixed(2));
for(const e of[.005,.02,.05,.1])for(const d of[1000,10000]){const o=[0,0,0,0,0];let l=0;for(let s=1;s<=20;s++){const h=GM.hedge(d,s,e);h.c.forEach((c,i)=>o[i]+=c/20);l+=h.loss.slice(d/2).reduce((a,b)=>a+b)/(d/2)/20}console.log('배우는담당',e,d,o.map(x=>x.toFixed(2)),l.toFixed(2))}

let t=Date.now();const T=(k,m,o)=>{let s=0,h=[0,0,0,0,0];for(let i=1;i<=10;i++){const z=GM.play(GM.guard(k,m),10000,i,o);s+=z.loss/10;z.hit.forEach((x,j)=>h[j]+=x/10)}return s.toFixed(2)+' ['+h.map(x=>x.toFixed(2))+']'};
for(const k of['fix','react','equal','turn'])for(const m of[0,.5,1])console.log(k,m,'무작위',T(k,m,{kind:'random'}),'자리만',T(k,m,{see:false}),'습관',T(k,m,{}));
console.log(Date.now()-t,'ms');
// 두 문 습관
const two=(rule,see)=>{let s=0;for(let sd=1;sd<=200;sd++){const r=RL.rng(sd),Q={};let pg=0,l=0;for(let i=0;i<400;i++){const k=see?pg:0,q=Q[k]||(Q[k]=new GM.Learner(2,{r,al:.1,ep:.1})),a=q.pick(),g=rule(i,r,pg),x=a==g?0:GM.V2[a];q.learn(a,x);pg=g;if(i>=200)l+=x/200}s+=l/200}return s.toFixed(2)};
for(const[n,f]of[['늘 A',()=>0],['번갈아',i=>i%2],['AAAB',i=>i%4==3?1:0],['3/4 섞기',(i,r)=>r()<.75?0:1]])console.log(n,'자리만',two(f,false),'어제를 봄',two(f,true));
for(const s of[1,2,3,4,5,6]){const L=GM.both(600,s);const w=[];for(let i=0;i<600;i+=60)w.push((L.slice(i,i+60).filter(z=>z.g==0).length/60).toFixed(2));console.log('둘다 A지킴 비율',s,w.join(' '))}
{let run=0,c=0;const L=GM.both(20000,1);let cur=1;const rs=[];for(let i=1;i<L.length;i++){if(L[i].g==L[i-1].g)cur++;else{rs.push(cur);cur=1}}console.log('최장 연속',Math.max(...rs))}
