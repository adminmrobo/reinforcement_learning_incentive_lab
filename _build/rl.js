/* 배달 동네와 Q-러닝 엔진 — 외부 라이브러리 없음. 본문 숫자도 이 파일로 계산한다(experiments.js). */
(function(G){
'use strict';
var RL = G.RL = {};
RL.rng = function(seed){ var a=seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
RL.MOVES = [[-1,0],[1,0],[0,-1],[0,1]];           /* 위, 아래, 왼쪽, 오른쪽 */
RL.NAMES = ['위','아래','왼쪽','오른쪽'];
/* 지도 글자: S 가게, G 고객, # 건물, ~ 웅덩이, . 길 */
RL.TOWN = ['.......','...#...','S..~..G','...#...','.......'];
RL.Town = function(rows){
  var t=this; t.rows=rows; t.h=rows.length; t.w=rows[0].length; t.n=t.h*t.w;
  for (var r=0;r<t.h;r++) for (var c=0;c<t.w;c++){ var k=rows[r][c], i=r*t.w+c; if(k==='S')t.s=i; if(k==='G')t.g=i; }
};
RL.Town.prototype.at = function(i){ return this.rows[Math.floor(i/this.w)][i%this.w]; };
RL.Town.prototype.go = function(i,a){ var r=Math.floor(i/this.w)+RL.MOVES[a][0], c=i%this.w+RL.MOVES[a][1];
  if (r<0||c<0||r>=this.h||c>=this.w||this.rows[r][c]==='#') return i; return r*this.w+c; };
RL.Town.prototype.dist = function(i){ return Math.abs(Math.floor(i/this.w)-Math.floor(this.g/this.w))+Math.abs(i%this.w-this.g%this.w); };
/* 점수표 pay: goal 배달 완료, puddle 웅덩이, step 한 걸음, near 가까워짐, far 멀어짐, pot 위치값 차이(거리 1마다) */
RL.reward = function(T,pay,i,j,ga){ var x=pay.step||0;
  if (j===T.g) x+=(pay.goal===undefined?1:pay.goal);
  if (j!==i){ if (T.at(j)==='~') x+=pay.puddle||0; var d=T.dist(j)-T.dist(i); if(d<0) x+=pay.near||0; if(d>0) x+=pay.far||0; }
  if (pay.pot) x+=pay.pot*(T.dist(i)-ga*T.dist(j));
  return x; };
RL.Agent = function(T,pay,o){ o=o||{}; this.T=T; this.pay=pay; this.al=o.alpha||0.5; this.ga=o.gamma===undefined?0.9:o.gamma; this.ep=o.eps===undefined?0.3:o.eps; this.cap=o.cap||300;
  this.r=RL.rng(o.seed||1); this.Q=new Float64Array(T.n*4); this.pos=T.s; this.t=0; this.trial=1; this.log=[]; this.score=0; };
RL.Agent.prototype.best = function(i){ var Q=this.Q,m=-Infinity,k=[],a; for(a=0;a<4;a++) if(Q[i*4+a]>m) m=Q[i*4+a]; for(a=0;a<4;a++) if(Q[i*4+a]===m) k.push(a); return k.length===1?k[0]:k[Math.floor(this.r()*k.length)]; };
RL.Agent.prototype.val = function(i){ var Q=this.Q; return Math.max(Q[i*4],Q[i*4+1],Q[i*4+2],Q[i*4+3]); };
RL.Agent.prototype.update = function(i,a,x,j,end){ var k=i*4+a, tgt=x+(end?0:this.ga*this.val(j)), old=this.Q[k]; this.Q[k]=old+this.al*(tgt-old); return {old:old,target:tgt,now:this.Q[k]}; };
/* 한 걸음. 배달이 끝났거나 걸음 제한에 닿으면 done */
RL.Agent.prototype.step = function(){ var i=this.pos, ex=this.r()<this.ep, a=ex?Math.floor(this.r()*4):this.best(i), j=this.T.go(i,a), x=RL.reward(this.T,this.pay,i,j,this.ga), end=j===this.T.g;
  var u=this.update(i,a,x,j,end); this.t++; this.pos=j; this.score+=x; var done=end||this.t>=this.cap, res={from:i,a:a,to:j,x:x,end:end,done:done,u:u,explore:ex,t:this.t};
  if (done){ this.log.push(this.t); this.pos=this.T.s; this.t=0; this.trial++; this.score=0; } return res; };
RL.Agent.prototype.train = function(n){ var goal=this.log.length+n; while(this.log.length<goal) this.step(); return this; };
/* 배운 대로만 움직여 본다(탐험 없음) */
RL.Agent.prototype.route = function(max){ var i=this.T.s,p=[i],m=max||40,x=0; while(i!==this.T.g&&p.length<=m){ var j=this.T.go(i,this.best(i)); x+=RL.reward(this.T,this.pay,i,j,this.ga); i=j; p.push(i); }
  var T=this.T; return {path:p,ok:i===T.g,steps:p.length-1,puddle:p.some(function(q){return T.at(q)==='~';}),score:x}; };
RL.many = function(T,pay,o,reps,trials){ var ok=0,pu=0,st=0,first=0,f20=0; for(var k=0;k<reps;k++){ var q={}; for(var z in o)q[z]=o[z]; q.seed=(o.seed||0)+k*7919+1; var A=new RL.Agent(T,pay,q).train(trials), R=A.route(); if(R.ok){ok++;st+=R.steps;} if(R.puddle)pu++; first+=A.log[0]; for(var m=0;m<20&&m<A.log.length;m++) f20+=A.log[m]; }
  return {reps:reps,ok:ok/reps,puddle:pu/reps,steps:ok?st/ok:null,first:first/reps,f20:f20/reps}; };
})(typeof window!=='undefined'?window:globalThis);
