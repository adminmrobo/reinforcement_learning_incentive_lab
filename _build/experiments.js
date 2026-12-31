require('./rl.js'); const T=new RL.Town(RL.TOWN), N=200;
const run=(nm,pay,o={},tr=1000,n=N)=>{const r=RL.many(T,pay,o,n,tr);console.log(nm.padEnd(34),'완료',(r.ok*100).toFixed(1),'웅덩이',(r.puddle*100).toFixed(1),'걸음',r.steps&&r.steps.toFixed(2),'첫시도',r.first.toFixed(0),'처음20',r.f20.toFixed(0));};
console.log('# 감가 0.9 학습률 0.5 탐험 0.3 1000번');
run('완료만',{});
for(const p of [.05,.1,.15,.2,.25,.3,.4,.5,1]) run('웅덩이 -'+p,{puddle:-p});
for(const n of [.1,.2,.25,.3,.5]) run('가까워짐 +'+n,{near:n});
run('가까 .3 웅 -.5',{near:.3,puddle:-.5});
for(const tr of [1000,5000,20000]){run('가까.3 멀어-.3 웅-.5 '+tr,{near:.3,far:-.3,puddle:-.5},{},tr,60);run('가까.3 멀어-.3 '+tr,{near:.3,far:-.3},{},tr,60);}
run('웅-.5 걸음-.04',{puddle:-.5,step:-.04});
run('완료 +10 웅-.5',{puddle:-.5,goal:10});
console.log('# 탐험'); for(const e of [0,.01,.05,.1,.3,.6,1]) for(const tr of [50,1000]) run('탐험 '+e+' 시도 '+tr,{puddle:-.5},{eps:e},tr);
