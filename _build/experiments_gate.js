// 2부 본문 숫자. node experiments_gate.js
require('./rl.js'); require('./gate.js'); var f=(v,n)=>(+v).toFixed(n===undefined?2:n);
var L=GT.day(7); [1.5,2,2.5,3,3.5,4].forEach(t=>console.log('시연일 경계',t,JSON.stringify(GT.count(L,GT.cut(t)))));
var C=GT.curve(100,300); [1,2,2.5,3,3.5,4,5].forEach(t=>{var q=C[t*10];console.log('300일 평균 경계',t,'놓침',f(q.fn),'헛차단',f(q.fp))});
[[1,1],[5,1],[10,1],[20,1],[50,1],[100,1]].forEach(([m,a])=>{var b=GT.best(C,m,a);console.log('놓침',m,'헛차단',a,'최적',b.t,'손실',f(b.cost),'놓침',f(b.fn),'헛',f(b.fp))});
// 의심 단계별 실제 공격 비율
var A=Array(13).fill(0),B=Array(13).fill(0); for(var s=0;s<1000;s++) GT.day(5000+s).forEach(v=>{B[GT.bin(v.d)]++;A[GT.bin(v.d)]+=v.a}); console.log('단계별 하루 건수/공격비율',A.map((a,i)=>i*.5+':'+f(B[i]/1000,1)+'/'+f(100*a/B[i],1)+'%').join(' '));
// 배우는 문지기
[[1],[10],[50]].forEach(([m])=>[1,5,10,30,100].forEach(d=>{var h={},fn=0,fp=0,R=200,mono=0; for(var s=0;s<R;s++){var K=new GT.Keeper({fn:-m,fp:-1},{seed:s+1,eps:.1}); for(var i=0;i<d;i++) K.live(GT.day(s*977+i+1)); h[K.from()]=(h[K.from()]||0)+1; if(s<100){var P=K.block(); for(i=0;i<5;i++){var c=GT.count(GT.day(900000+i),P);fn+=c.fn;fp+=c.fp;}}} console.log('놓침',m,'일',d,JSON.stringify(h),'놓침',f(fn/500),'헛',f(fp/500))}));
// 평소가 바뀜
[6,8,10].forEach(sh=>[0,.02,.05,.1,.2].forEach(ch=>{var R=40,D=60,o=[0,4,9,19,29,59].map(()=>({fp:0,fn:0,c:0})); for(var s=1;s<=R;s++){var g=GT.drift(s,ch,D,sh).log; [0,4,9,19,29,59].forEach((d,i)=>{o[i].fp+=g[d].fp/R;o[i].fn+=g[d].fn/R;o[i].c+=g[d].chk/R})} console.log('이동',sh,'확인',ch,o.map(q=>f(q.fp,0)+'/'+f(q.fn,1)+'/'+f(q.c,0)).join('  '))}));
