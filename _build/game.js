/* 상대가 배우는 놀이 엔진 — 두 문, 섞어 지키기, 둘 다 배우기, 먼저 알리기, 다섯 곳. 본문 숫자도 이 파일로 계산한다(experiments_game.js). */
(function(G){
'use strict';
var GM=G.GM={V2:[3,1],W2:[1,2],V5:[10,5,5,2,2],N5:['핵심 서버','파일 서버','업무 서버','직원 PC 1','직원 PC 2']};
/* 겪은 점수의 평균으로 고르는 상대(또는 담당). al: 새 소식을 반영하는 정도, ep: 아무거나 해 보는 비율 */
GM.Learner=function(n,o){ o=o||{}; this.q=Array(n).fill(o.init||0); this.al=o.al||.1; this.ep=o.ep===undefined?.1:o.ep; this.r=o.r; };
GM.Learner.prototype={ pick:function(){ if(this.r()<this.ep) return Math.floor(this.r()*this.q.length); return this.best(); }, best:function(){ var m=Math.max.apply(null,this.q),k=[],i; for(i=0;i<this.q.length;i++) if(this.q[i]===m) k.push(i); return k.length>1?k[Math.floor(this.r()*k.length)]:k[0]; }, learn:function(a,x){ this.q[a]+=this.al*(x-this.q[a]); } };
/* 두 문: 담당이 문 A를 지킬 가능성 p. 상대는 겪으며 배운다 */
GM.two=function(p,days,seed,o){ o=o||{}; var r=RL.rng(seed),A=new GM.Learner(2,{r:r,init:o.init===undefined?0:o.init,al:o.al,ep:o.ep}),L=[],i; for(i=0;i<days;i++){ var g=r()<p?0:1,a=A.pick(),x=a===g?0:GM.V2[a]; A.learn(a,x); L.push({g:g,a:a,x:x}); } return L; };
/* 상대가 가장 아픈 곳을 고를 때의 하루 손해 */
GM.worst2=function(p){ return Math.max(3*(1-p),p); };
/* 둘 다 배우기: 점수 평균만 보고 고르는 담당과 상대 */
GM.both=function(days,seed,o){ o=o||{}; var r=RL.rng(seed),D=new GM.Learner(2,{r:r,al:o.al||.1,ep:o.ep===undefined?.05:o.ep}),A=new GM.Learner(2,{r:r,al:o.al||.1,ep:o.ep===undefined?.05:o.ep}),L=[],i; for(i=0;i<days;i++){ var g=D.pick(),a=A.pick(),x=a===g?0:GM.V2[a]; D.learn(g,-x); A.learn(a,x); L.push({g:g,a:a,x:x}); } return L; };
/* 지난 기록 전체의 비율을 보고 가장 나은 수로 답하기(가상 놀이) */
GM.fict=function(days){ var d=[0,0],a=[0,0],L=[],i; for(i=0;i<days;i++){ var nA=a[0]+a[1]||1,nD=d[0]+d[1]||1,g=3*a[0]/nA>=a[1]/nA?0:1,t=3*(1-d[0]/nD)>=1-d[1]/nD?0:1; if(!i){g=0;t=0;} d[g]++; a[t]++; L.push({g:g,a:t,x:t===g?0:GM.V2[t],p:d[0]/(i+1),q:a[0]/(i+1)}); } return L; };
/* 먼저 알리기: 상대의 이득 W2가 우리 손해 V2와 다를 때. p = A를 지킬 가능성 */
GM.follow=function(p){ var a=GM.W2[0]*(1-p),b=GM.W2[1]*p; return {ga:a,gb:b,t:a>b+1e-12?0:1}; };
GM.lead=function(p,slip){ var f=GM.follow(p),L=[3*(1-p),p]; slip=slip||0; return (1-slip)*L[f.t]+slip*L[1-f.t]; };
/* 다섯 곳, 하루에 두 곳. 지킬 가능성 c의 합은 2 */
GM.level=function(V,k){ var lo=0,hi=Math.max.apply(null,V),i; for(i=0;i<80;i++){ var m=(lo+hi)/2,s=V.reduce(function(x,v){return x+Math.max(0,1-m/v);},0); if(s>k) lo=m; else hi=m; } return hi; };
GM.cover=function(V,k){ var L=GM.level(V,k); return V.map(function(v){return Math.max(0,1-L/v);}); };
GM.worst=function(c,V){ var m=0; V.forEach(function(v,i){ m=Math.max(m,v*(1-c[i])); }); return m; };
/* 가능성 c(합 2)에 맞춰 두 곳을 뽑기 */
GM.draw=function(c,r){ var u=r(),o=[],s=0,i,k=u; for(i=0;i<c.length;i++){ var e=s+c[i]; while(k<e-1e-12&&o.length<2){ o.push(i); k+=1; } s=e; } while(o.length<2){ for(i=0;i<c.length;i++) if(o.indexOf(i)<0){ o.push(i); break; } } return o; };
var PAIR=GM.PAIR=[]; (function(){ for(var i=0;i<5;i++) for(var j=i+1;j<5;j++) PAIR.push([i,j]); })();
GM.pid=function(g){ var a=Math.min(g[0],g[1]),b=Math.max(g[0],g[1]),k; for(k=0;k<10;k++) if(PAIR[k][0]===a&&PAIR[k][1]===b) return k; };
/* 담당: fix 늘 같은 두 곳, react 어제 당한 곳과 핵심, equal 고르게, mix 계산한 비율, turn 차례로.  m = 규칙 대신 섞어 지키는 날의 비율 */
GM.guard=function(kind,m){ var C=GM.cover(GM.V5,2),EQ=[.4,.4,.4,.4,.4]; return function(st,r){ if(kind==='mix'||r()<(m||0)) return GM.draw(C,r); if(kind==='equal') return GM.draw(EQ,r); if(kind==='fix') return [0,1]; if(kind==='turn') return PAIR[st.day%10]; var h=st.hit; return h>0?[0,h]:[0,st.prev?(st.prev[0]===0?st.prev[1]:st.prev[0]):1]; }; };
/* 상대: 어제 어디를 지켰는지(열 가지)와 어제 자기가 간 곳을 보고 오늘 갈 곳을 배운다 */
GM.play=function(D,days,seed,o){ o=o||{}; var r=RL.rng(seed),see=o.see!==false,Q={},st={day:0,prev:[0,1],hit:-1,last:0},i,L=[],s={loss:0,hit:Array(5).fill(0),g:Array(5).fill(0)},from=o.from===undefined?days/2:o.from; for(i=0;i<days;i++){ st.day=i; var key=o.kind==='random'?0:see?GM.pid(st.prev)*5+st.last:0,q=Q[key]||(Q[key]=new GM.Learner(5,{r:r,al:o.al||.05,ep:o.ep===undefined?.1:o.ep})),g=D(st,r),a=o.kind==='random'?Math.floor(r()*5):q.pick(),x=g.indexOf(a)>=0?0:GM.V5[a]; q.learn(a,x); st.prev=g; st.hit=x>0?a:st.hit; st.last=a; if(i>=from){ s.loss+=x/(days-from); s.hit[a]+=1/(days-from); g.forEach(function(z){s.g[z]+=1/(days-from);}); } if(i>=days-60) L.push({g:g,a:a,x:x}); } s.log=L; return s; };
/* 배우는 담당: 상대가 간 곳을 보고, 그날 다른 곳을 지켰다면 어땠을지를 모두 고쳐 적는다(곱셈 가중치) */
GM.hedge=function(days,seed,eta){ var r=RL.rng(seed),W=Array(10).fill(0),A=new GM.Learner(5,{r:r,al:.05,ep:.1}),cs=Array(5).fill(0),loss=[],i,k; for(i=0;i<days;i++){ var m=Math.max.apply(null,W),P=W.map(function(w){return Math.exp(w-m);}),t=P.reduce(function(a,b){return a+b;}),u=r()*t,g=0; while(u>P[g]&&g<9){ u-=P[g]; g++; } var a=A.pick(),hit=PAIR[g].indexOf(a)>=0,x=hit?0:GM.V5[a]; A.learn(a,x); for(k=0;k<10;k++) if(PAIR[k].indexOf(a)>=0) W[k]+=eta*GM.V5[a]; PAIR[g].forEach(function(z){cs[z]++;}); loss.push(x); } return {c:cs.map(function(z){return z/days;}),loss:loss}; };
})(typeof window!=='undefined'?window:globalThis);
