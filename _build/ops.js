/* 대응 엔진 — 서버 한 대의 하루하루, 안개 속 경보, 컴퓨터 여섯 대의 연결망. 본문 숫자도 이 파일로 계산한다(experiments_ops.js). */
(function(G){
'use strict';
var OP=G.OP={ACT:['지켜보기','차단','복구'],ST:['정상','침입','장악']};
/* ---- 서버 한 대 ---- in 하루에 침입당할 가능성, up 침입이 장악으로 커질 가능성, hurt 상태별 하루 피해, cut 차단한 날의 손해, fix 복구한 날의 손해 */
OP.DEF={in:.1,up:.4,hurt:[0,-1,-12],cut:-3,fix:-6};
OP.trans=function(s,a,p){ if(a===2) return [[1,0]]; if(a===1||s===2) return [[1,s]]; var q=s===0?p.in:p.up; return [[1-q,s],[q,s+1]]; };
OP.pay=function(s,a,p){ return a===2?p.fix:a===1?p.cut:p.hurt[s]; };
OP.next=function(s,a,p,r){ var t=OP.trans(s,a,p); return t.length===1||r()<t[0][0]?t[0][1]:t[1][1]; };
/* 점수표 R(s,a): 없으면 실제 손해 그대로. 모든 가능성을 계산해 정답을 구한다 */
OP.solve=function(g,R,p){ p=p||OP.DEF; R=R||function(s,a){return OP.pay(s,a,p);}; var V=[0,0,0],Q,k,n=Math.min(6000,Math.ceil(30/(1-g))); for(k=0;k<n;k++){ Q=[0,1,2].map(function(s){ return [0,1,2].map(function(a){ return R(s,a)+g*OP.trans(s,a,p).reduce(function(x,t){return x+t[0]*V[t[1]];},0); }); }); V=Q.map(function(q){return Math.max.apply(null,q);}); } return {Q:Q,pi:Q.map(function(q){return q.indexOf(Math.max.apply(null,q));})}; };
/* 그 방침으로 오래 일하면: 하루 평균 실제 손해, 상태·행동 비율 */
OP.long=function(pi,p){ p=p||OP.DEF; var m=[1,0,0],N=20000,o={loss:0,occ:[0,0,0],act:[0,0,0]},t,s; for(t=0;t<N;t++){ var n=[0,0,0]; for(s=0;s<3;s++) if(m[s]>0){ o.loss-=m[s]*OP.pay(s,pi[s],p)/N; o.occ[s]+=m[s]/N; o.act[pi[s]]+=m[s]/N; OP.trans(s,pi[s],p).forEach(function(q){ n[q[1]]+=q[0]*m[s]; }); } m=n; } return o; };
/* 점수만 받고 배우기: 상태마다 행동 셋의 기록표(Q-러닝) */
OP.Learner=function(g,R,o){ o=o||{}; this.g=g; this.p=o.p||OP.DEF; var p=this.p; this.R=R||function(s,a){return OP.pay(s,a,p);}; this.ep=o.eps===undefined?.2:o.eps; this.r=RL.rng(o.seed||1); this.Q=[[0,0,0],[0,0,0],[0,0,0]]; this.n=[[0,0,0],[0,0,0],[0,0,0]]; this.s=0; this.days=0; };
OP.Learner.prototype={ best:function(s){ var q=this.Q[s],m=Math.max.apply(null,q),k=[0,1,2].filter(function(a){return q[a]===m;}); return k[k.length>1?Math.floor(this.r()*k.length):0]; },
 step:function(){ var s=this.s,a=this.r()<this.ep?Math.floor(this.r()*3):this.best(s),x=this.R(s,a),j=OP.next(s,a,this.p,this.r); this.n[s][a]++; var al=Math.max(.02,1/Math.pow(this.n[s][a],.6)); this.Q[s][a]+=al*(x+this.g*Math.max.apply(null,this.Q[j])-this.Q[s][a]); this.s=j; this.days++; if(this.days%60===0) this.s=Math.floor(this.r()*3); return {s:s,a:a,x:x,j:j}; },
 train:function(n){ while(n-->0) this.step(); return this; }, pi:function(){ var q=this.Q; return q.map(function(v){return v.indexOf(Math.max.apply(null,v));}); } };
/* ---- 안개: 상태는 안 보이고 경보만 ---- al[상태] = 그날 경보가 울릴 가능성 */
OP.AL=[.1,.5,.9];
OP.Fog=function(m,o){ o=o||{}; this.m=m; this.g=o.g||.95; this.ep=.15; this.r=RL.rng(o.seed||1); this.N=Math.pow(3,m); this.Q=new Float64Array(this.N*3); this.n=new Float64Array(this.N*3); this.reset(); };
OP.Fog.prototype={ reset:function(){ this.s=0; this.h=0; this.see(); }, see:function(){ this.al=this.r()<OP.AL[this.s]?1:0; this.h=(this.h*3+1+this.al)%this.N; },
 best:function(h){ var b=0,a; for(a=1;a<3;a++) if(this.Q[h*3+a]>this.Q[h*3+b]) b=a; return b; },
 step:function(ep){ var h=this.h,s=this.s,a=this.r()<ep?Math.floor(this.r()*3):this.best(h),x=OP.pay(s,a,OP.DEF); this.s=OP.next(s,a,OP.DEF,this.r); if(a===2) this.h=0; this.see(); return {h:h,s:s,a:a,x:x}; },
 train:function(n){ while(n-->0){ var z=this.step(this.ep),k=z.h*3+z.a,b=this.h*3+this.best(this.h); this.n[k]++; this.Q[k]+=Math.max(.003,1/Math.pow(this.n[k],.7))*(z.x+this.g*this.Q[b]-this.Q[k]); } return this; },
 test:function(n,seed){ this.r=RL.rng(seed||999); this.reset(); var o={loss:0,occ:[0,0,0],act:[0,0,0],idle:0},i; for(i=0;i<n;i++){ var z=this.step(0); o.loss-=z.x/n; o.occ[z.s]+=1/n; o.act[z.a]+=1/n; if(z.a===2&&z.s===0) o.idle+=1/n; } return o; } };
/* 공식으로 본 "지금 침입당했을 가능성" */
OP.belief=function(b,alarm){ var q=b.map(function(v,s){return v*(alarm?OP.AL[s]:1-OP.AL[s]);}),t=q[0]+q[1]+q[2]; return q.map(function(v){return v/t;}); };
/* ---- 컴퓨터 여섯 대 ---- 0~2 직원 PC, 3 파일 서버, 4 업무 서버, 5 핵심 서버. 상태는 침입 여부를 2진수로(64가지). 하루에 한 대만 손댈 수 있다 */
OP.NET={edge:[[0,3],[1,3],[2,4],[3,4],[3,5],[4,5]],in:.15,sp:.4,hurt:[1,1,1,3,3,20],cut:[.5,.5,.5,2,2,8],fix:[2,2,2,5,5,15],name:['직원 PC 1','직원 PC 2','직원 PC 3','파일 서버','업무 서버','핵심 서버']};
OP.NA=13; /* 0 지켜보기, 1~6 차단, 7~12 복구 */
OP.nact=function(a){ return a===0?'지켜보기':OP.NET.name[(a-1)%6]+(a<7?' 차단':' 복구'); };
OP.nprob=function(st,a,N){ var cut=a>0?(a-1)%6:-1,fix=a>6,p=[],i; for(i=0;i<6;i++){ if(i===cut){ p.push(fix?0:(st>>i&1)); continue; } if(st>>i&1){ p.push(1); continue; } var ok=i<3?1-N.in:1; N.edge.forEach(function(e){ var j=e[0]===i?e[1]:e[1]===i?e[0]:-1; if(j>=0&&j!==cut&&(st>>j&1)) ok*=1-N.sp; }); p.push(1-ok); } return p; };
OP.ncost=function(st,a,N){ var c=0,k=a>0?(a-1)%6:-1,i; for(i=0;i<6;i++) if(i!==k&&(st>>i&1)) c+=N.hurt[i]; return {hurt:c,stop:k<0?0:(a>6?N.fix:N.cut)[k]}; };
/* 점수표 w: hurt 침입 피해, stop 중단 손해에 곱하는 수, core 핵심 서버를 되찾으면 주는 상 */
OP.nscore=function(s,a,c,w){ return -(c.hurt*w.hurt+c.stop*w.stop)+(a===12&&(s>>5&1)?w.core||0:0); };
OP.nsolve=function(g,w,N){ N=N||OP.NET; w=w||{hurt:1,stop:1}; var V=new Float64Array(64),T=[],s,a,k,it; for(s=0;s<64;s++) for(a=0;a<13;a++){ var p=OP.nprob(s,a,N),d=new Float64Array(64); d[0]=1; for(k=0;k<6;k++){ var e=new Float64Array(64); for(var j=0;j<(1<<k);j++){ e[j]+=d[j]*(1-p[k]); e[j|1<<k]+=d[j]*p[k]; } d=e; } var L=[]; for(k=0;k<64;k++) if(d[k]>0) L.push([d[k],k]); var c=OP.ncost(s,a,N); T.push({L:L,x:OP.nscore(s,a,c,w)}); } var pi=new Int8Array(64);
 for(it=0;it<Math.ceil(12/(1-g));it++){ var W=new Float64Array(64); for(s=0;s<64;s++){ var b=-Infinity; for(a=0;a<13;a++){ var t=T[s*13+a],q=t.x,l=t.L; for(k=0;k<l.length;k++) q+=g*l[k][0]*V[l[k][1]]; if(q>b+1e-9){ b=q; pi[s]=a; } } W[s]=b; } V=W; } return {V:V,pi:pi}; };
OP.nnext=function(st,a,N,r){ var p=OP.nprob(st,a,N),n=0,i; for(i=0;i<6;i++) if(r()<p[i]) n|=1<<i; return n; };
OP.nrun=function(rule,days,seed,N){ N=N||OP.NET; var r=RL.rng(seed||5),s=0,o={hurt:0,stop:0,core:0,inf:0,act:[0,0,0],log:[]},i; for(i=0;i<days;i++){ var a=rule(s),c=OP.ncost(s,a,N); o.hurt+=c.hurt/days; o.stop+=c.stop/days; if(s>>5&1) o.core+=1/days; if(s) o.inf+=1/days; o.act[a===0?0:a<7?1:2]+=1/days; if(i<400) o.log.push([s,a]); s=OP.nnext(s,a,N,r); } o.loss=o.hurt+o.stop; return o; };
OP.RULE={none:function(){return 0;},first:function(s){ for(var i=0;i<6;i++) if(s>>i&1) return 7+i; return 0; },top:function(s){ for(var i=5;i>=0;i--) if(s>>i&1) return 7+i; return 0; }};
/* 점수만 받고 배우는 연결망 담당 */
OP.NLearner=function(g,w,o){ o=o||{}; this.g=g; this.w=w||{hurt:1,stop:1}; this.N=o.N||OP.NET; this.r=RL.rng(o.seed||1); this.Q=new Float64Array(64*13); this.n=new Float64Array(64*13); this.s=0; this.days=0; };
OP.NLearner.prototype={ best:function(s){ var b=0,a,Q=this.Q,i=s*13; for(a=1;a<13;a++) if(Q[i+a]>Q[i+b]) b=a; return b; },
 train:function(n){ while(n-->0){ var s=this.s,a=this.r()<.25?Math.floor(this.r()*13):this.best(s),c=OP.ncost(s,a,this.N),x=OP.nscore(s,a,c,this.w),j=OP.nnext(s,a,this.N,this.r),k=s*13+a; this.n[k]++; this.Q[k]+=Math.max(.02,1/Math.pow(this.n[k],.6))*(x+this.g*this.Q[j*13+this.best(j)]-this.Q[k]); this.s=j; this.days++; if(this.days%40===0) this.s=Math.floor(this.r()*64); } return this; },
 rule:function(){ var t=this; return function(s){return t.best(s);}; } };
})(typeof window!=='undefined'?window:globalThis);
