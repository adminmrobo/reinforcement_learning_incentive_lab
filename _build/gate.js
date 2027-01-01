/* 문지기 엔진 — 접속 만들기, 의심 점수, 경계선, 점수로 배우는 문지기. 본문 숫자도 이 파일로 계산한다(experiments_gate.js). */
(function(G){
'use strict';
var GT=G.GT={N:1000,A:10,MU:[20,30],SD:[5,10],AT:[[36,7],[55,12]],BIN:.5,K:13};
/* 평소 접속: 요청 평균 20(흩어짐 5), 받은 양 평균 30(흩어짐 10). 공격: 둘 다 큰 쪽으로 치우침(가정) */
GT.norm=function(r){ return Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185307179586*r()); };
GT.dist=function(x,y){ var a=(x-GT.MU[0])/GT.SD[0],b=(y-GT.MU[1])/GT.SD[1]; return Math.sqrt(a*a+b*b); };
GT.visit=function(r,atk,sh){ var x,y; if(atk){ x=GT.AT[0][0]+GT.AT[0][1]*GT.norm(r); y=GT.AT[1][0]+GT.AT[1][1]*GT.norm(r); } else { x=GT.MU[0]+(sh||0)+GT.SD[0]*GT.norm(r); y=GT.MU[1]+GT.SD[1]*GT.norm(r); } x=Math.max(0,x); y=Math.max(0,y); return {x:x,y:y,a:atk?1:0,d:GT.dist(x,y)}; };
/* 하루: 접속 n건, 그 가운데 공격 a건. 순서를 섞는다 */
GT.day=function(seed,o){ o=o||{}; var r=RL.rng(seed),n=o.n||GT.N,a=o.a===undefined?GT.A:o.a,L=[],i; for(i=0;i<n;i++) L.push(GT.visit(r,i<a,o.shift)); for(i=n-1;i>0;i--){ var j=Math.floor(r()*(i+1)),t=L[i]; L[i]=L[j]; L[j]=t; } return L; };
/* 네 가지 결과: tp 공격을 막음, fn 공격을 놓침, fp 정상을 막음(헛차단), tn 정상을 통과 */
GT.count=function(L,block){ var c={tp:0,fn:0,fp:0,tn:0}; L.forEach(function(v,i){ var b=block(v,i); c[v.a?(b?'tp':'fn'):(b?'fp':'tn')]++; }); return c; };
GT.score=function(c,p){ return c.tp*(p.tp||0)+c.fn*(p.fn||0)+c.fp*(p.fp||0)+c.tn*(p.tn||0); };
GT.cut=function(t){ return function(v){ return v.d>=t; }; };
/* 여러 날을 모아 경계선마다 하루 평균 놓침·헛차단 */
GT.curve=function(seed,days,o){ var T=[],k,t; for(k=0;k<=60;k++) T.push({t:k/10,fn:0,fp:0}); for(k=0;k<days;k++) GT.day(seed+k,o).forEach(function(v){ for(t=0;t<T.length;t++){ if(v.a){ if(v.d<T[t].t) T[t].fn++; } else if(v.d>=T[t].t) T[t].fp++; } }); T.forEach(function(q){ q.fn/=days; q.fp/=days; }); return T; };
GT.best=function(C,miss,fa){ var b=C[0]; C.forEach(function(q){ q.cost=q.fn*miss+q.fp*fa; if(q.cost<b.cost-1e-9) b=q; }); return b; };
/* 점수만 받고 배우는 문지기. 의심 점수를 0.5 폭의 단계로 나눠 기록표를 적는다.
   Q[단계][0]=통과, [1]=차단의 점수 예상. 다음 자리가 없어 할인율이 필요 없다. */
GT.bin=function(d){ return Math.min(GT.K-1,Math.floor(d/GT.BIN)); };
GT.Keeper=function(p,o){ o=o||{}; this.p=p; this.ep=o.eps===undefined?.1:o.eps; this.al=o.alpha||0; this.r=RL.rng(o.seed||1); this.Q=new Float64Array(GT.K*2); this.n=new Float64Array(GT.K*2); this.days=0; this.one=!!o.one; this.chk=o.check||0; };
GT.Keeper.prototype={
 pays:function(b,a){ var p=this.p; return b?(a?p.tp||0:p.fp||0):(a?p.fn||0:p.tn||0); },
 wants:function(k){ var a=this.Q[k*2],b=this.Q[k*2+1]; return a===b?-1:(b>a?1:0); },
 learn:function(k,b,x){ var i=k*2+b; this.n[i]++; this.Q[i]+=(this.al?Math.max(this.al,1/this.n[i]):1/this.n[i])*(x-this.Q[i]); },
 /* 하루를 겪는다. one=false: 결정한 쪽의 점수를 늘 받는다. one=true: 통과시키거나 확인실로 보낸 접속만 정체를 안다 */
 live:function(L){ var s=this,c={tp:0,fn:0,fp:0,tn:0,chk:0,sum:0}; L.forEach(function(v){ var k=GT.bin(v.d),w=s.wants(k),b=w<0?(s.r()<.5?1:0):w,ex=false; 
   if(s.one){ if(b&&s.r()<s.chk) ex=true; if(ex) c.chk++; else c[v.a?(b?'tp':'fn'):(b?'fp':'tn')]++; if(!b||ex){ s.learn(k,0,s.pays(0,v.a)); s.learn(k,1,s.pays(1,v.a)); } }
   else { if(s.r()<s.ep) b=s.r()<.5?1:0; c[v.a?(b?'tp':'fn'):(b?'fp':'tn')]++; var x=s.pays(b,v.a); c.sum+=x; s.learn(k,b,x); } }); this.days++; return c; },
 /* 배운 대로만 판단하면 어디부터 막는가: 막는 단계의 목록 */
 plan:function(){ var o=[],k; for(k=0;k<GT.K;k++) o.push(this.wants(k)); return o; },
 block:function(){ var P=this.plan(); return function(v){ return P[GT.bin(v.d)]===1; }; },
 from:function(){ var P=this.plan(),k=GT.K; while(k>0&&P[k-1]===1) k--; return k*GT.BIN; } };
/* 평소가 바뀐 뒤: 먼저 30일을 모두 확인하며 배우고, 그다음부터는 막은 접속의 정체를 모른다 */
GT.drift=function(seed,chk,days,shift,pay){ var K=new GT.Keeper(pay||{fn:-10,fp:-1},{seed:seed,one:true,check:1,alpha:.05}),i,o=[]; for(i=0;i<30;i++) K.live(GT.day(seed*1000+i)); K.chk=chk; K.r=RL.rng(seed+77); for(i=0;i<days;i++) o.push(K.live(GT.day(seed*1000+500+i,{shift:shift}))); return {keeper:K,log:o}; };
/* 문지기 여러 대의 날짜별 평균 */
GT.many=function(R,chk,days,shift,pay){ var o=[],i,k; for(i=0;i<days;i++) o.push({fp:0,fn:0,chk:0}); for(k=1;k<=R;k++) GT.drift(k,chk,days,shift,pay).log.forEach(function(c,i){ o[i].fp+=c.fp/R; o[i].fn+=c.fn/R; o[i].chk+=c.chk/R; }); return o; };
GT.tail=function(o,from){ var t={fp:0,fn:0,chk:0},n=o.length-from,i; for(i=from;i<o.length;i++){ t.fp+=o[i].fp/n; t.fn+=o[i].fn/n; t.chk+=o[i].chk/n; } t.loss=10*t.fn+t.fp+.5*t.chk; return t; };
})(typeof window!=='undefined'?window:globalThis);
