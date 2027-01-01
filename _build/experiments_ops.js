// 3부 본문 숫자. node experiments_ops.js
require('./rl.js');require('./ops.js');
const P=p=>[...p].join('');let prev='';for(let g=0;g<.996;g+=.002){const q=P(OP.solve(g).pi);if(q!=prev)console.log('전환',g.toFixed(3),q);prev=q}
prev='';for(let b=0;b<20;b+=.1){const q=P(OP.solve(.95,(s,a)=>OP.pay(s,a,OP.DEF)+(s==2&&a==2?b:0)).pi);if(q!=prev)console.log('상 전환',b.toFixed(1),q);prev=q}
prev='';for(let b=0;b<9;b+=.1){const q=P(OP.solve(.95,(s,a)=>OP.pay(s,a,OP.DEF)+(a==2?b:0)).pi);if(q!=prev)console.log('복구마다 전환',b.toFixed(1),q);prev=q}
// 30일 평균
for(const[n,pi]of[['지켜보기만',[0,0,0]],['오늘만',[0,0,1]],['.9',[0,0,2]],['.95',[0,2,2]],['늘 차단',[1,1,1]]]){let t=0;const r=RL.rng(4);for(let k=0;k<20000;k++){let s=0;for(let d=0;d<30;d++){t-=OP.pay(s,pi[s],OP.DEF)/20000;s=OP.next(s,pi[s],OP.DEF,r)}}console.log('30일',n,t.toFixed(1))}
const sh=o=>`손해 ${o.loss.toFixed(2)} 피해 ${o.hurt.toFixed(2)} 중단 ${o.stop.toFixed(2)} 핵심 ${(100*o.core).toFixed(1)}% 행동 ${o.act.map(x=>(100*x).toFixed(0))}`;
for(const nm of['보통','바쁨']){const N=nm=='보통'?OP.NET:Object.assign({},OP.NET,{in:.2,sp:.6});for(const k in OP.RULE)console.log(nm,k,sh(OP.nrun(OP.RULE[k],100000,5,N)));
for(const g of[0,.3,.5,.6,.7,.8,.9,.95]){const r=OP.nsolve(g,null,N);console.log(nm,'g',g,sh(OP.nrun(s=>r.pi[s],100000,5,N)),OP.nact(r.pi[0]))}
for(const d of[1000,3000,10000,30000,100000,300000]){let l=0,c=0;for(let s=1;s<=10;s++){const o=OP.nrun(new OP.NLearner(.95,null,{seed:s,N}).train(d).rule(),30000,5,N);l+=o.loss/10;c+=o.core*10}console.log(nm,'학습',d,l.toFixed(2),'핵심',c.toFixed(1))}}
for(const g of[.9,.95])for(const b of[0,10,20,30,40,60,80,100]){const t=Date.now(),r=OP.nsolve(g,{hurt:1,stop:1,core:b});console.log('상',g,b,sh(OP.nrun(s=>r.pi[s],100000)),Date.now()-t,OP.nact(r.pi[8]),OP.nact(r.pi[32]))}
for(const w of[[1,0],[.1,1],[0,1],[1,5],[5,1]]){const r=OP.nsolve(.95,{hurt:w[0],stop:w[1]});console.log(w,sh(OP.nrun(s=>r.pi[s],100000)))}
{const h={};for(let s=1;s<=200;s++){const p=P(new OP.Learner(.95,null,{seed:s}).train(30000).pi());h[p]=(h[p]||0)+1}console.log('30000일',h)}
for(const k of['경보면 복구','이틀 연속','사흘 중 둘']){let F=new OP.Fog(4,{seed:3});F.best=function(h){const d=[h%3,Math.floor(h/3)%3,Math.floor(h/9)%3].map(x=>x===2?1:0);return (k=='경보면 복구'?d[0]:k=='이틀 연속'?d[0]&d[1]:d[0]+d[1]+d[2]>=2)?2:0};const o=F.test(200000);console.log(k,o.loss.toFixed(3),o.occ.map(x=>(100*x).toFixed(1)),(100*o.act[2]).toFixed(1),(100*o.idle).toFixed(1))}
for(const m of[1,2,3,4,5]){let l=[],oc=0,id=0;for(let s=1;s<=20;s++){const o=new OP.Fog(m,{seed:s}).train(400000).test(50000);l.push(o.loss);oc+=o.occ[2]/20;id+=o.idle/20}l.sort((a,b)=>a-b);console.log('기억',m,'평균',(l.reduce((a,b)=>a+b)/20).toFixed(2),'가운데',l[10].toFixed(2),l[0].toFixed(2),l[19].toFixed(2),'장악',(100*oc).toFixed(1),'헛복구',(100*id).toFixed(1))}
