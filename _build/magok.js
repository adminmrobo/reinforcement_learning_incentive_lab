/* 마곡나루역 일대 보도망과 배달 학습 엔진. 한 자리 = 20m.
   도로·건물 배치는 OpenStreetMap(© OpenStreetMap contributors, ODbL)을 보고 약 6도 돌려 20m 격자로 단순화했다. */
(function(G){
'use strict';
var MG=G.MG={W:28,H:26,CELL:20,SPEED:1.1};
var W=MG.W,H=MG.H,N=W*H; MG.N=N;
MG.id=function(c,r){return r*W+c;}; MG.cr=function(i){return [i%W,Math.floor(i/W)];};
/* 도로 [방향, 시작줄, 끝줄, 범위 시작, 범위 끝, 이름, 신호 종류] 신호 2 큰길, 1 보통, 0 신호 없음 */
MG.roads=[['v',3,3,0,25,'마곡서로',1],['v',9,9,0,9,'마곡중앙5로1길',0],['v',16,17,0,25,'마곡중앙로',2],['h',2,2,0,27,'마곡중앙14로',1],['h',10,10,0,15,'마곡중앙5로',1],['h',6,6,18,26,'마곡중앙12로',0],['h',23,23,18,27,'마곡중앙10로',1]];
/* 보도 줄 [방향, 줄, 시작, 끝] */
var walks=[['v',2,0,25],['v',4,0,25],['v',8,0,9],['v',10,0,9],['v',15,0,25],['v',18,0,25],['h',1,0,27],['h',3,0,27],['h',9,0,18],['h',11,0,18],['h',5,18,26],['h',7,18,26],['h',22,4,27],['h',24,18,27],
 ['v',11,11,22],['h',16,11,15],['h',16,18,20]];
var kind=MG.kind=new Uint8Array(N), road=new Int8Array(N).fill(-1), sig=MG.sig=new Uint8Array(N); MG.road=road;
MG.roads.forEach(function(d,k){ for(var a=d[1];a<=d[2];a++) for(var b=d[3];b<=d[4];b++){ var i=d[0]==='v'?MG.id(a,b):MG.id(b,a); road[i]=Math.max(road[i],k); } });
walks.forEach(function(w){ for(var b=w[2];b<=w[3];b++){ var i=w[0]==='v'?MG.id(w[1],b):MG.id(b,w[1]); if(road[i]>=0){ /* 도로를 건너는 자리: 그 도로 방향과 직각일 때만 횡단보도 */
   var d=MG.roads.filter(function(q){ return q[0]!==w[0]&&(q[0]==='v'?(MG.cr(i)[0]>=q[1]&&MG.cr(i)[0]<=q[2]&&MG.cr(i)[1]>=q[3]&&MG.cr(i)[1]<=q[4]):(MG.cr(i)[1]>=q[1]&&MG.cr(i)[1]<=q[2]&&MG.cr(i)[0]>=q[3]&&MG.cr(i)[0]<=q[4])); })[0];
   if(d){ kind[i]=2; sig[i]=d[6]+1; } } else kind[i]=1; } });
/* 지하철 출입구 앞 붐비는 보도 */
MG.exits=[[13,9],[15,13],[15,19],[18,15],[18,19]];
var crowd=MG.crowd=new Uint8Array(N); [[12,9],[13,9],[14,9],[15,9],[15,12],[15,13],[15,14],[15,15],[15,18],[15,19],[15,20],[18,14],[18,15],[18,16],[18,18],[18,19],[18,20]].forEach(function(p){ crowd[MG.id(p[0],p[1])]=1; });
MG.dock=MG.id(15,17);
MG.shops=[{n:'르웨스트시티 북쪽 상가',c:8,r:11},{n:'르웨스트시티 서쪽 상가',c:4,r:15},{n:'역 북쪽 상가',c:12,r:9},{n:'북쪽 골목 상가',c:10,r:6}];
MG.homes=[{n:'엠밸리 7단지 입구',c:2,r:16},{n:'북쪽 사무 건물',c:6,r:3},{n:'북쪽 오피스텔',c:14,r:3},{n:'동쪽 사무 건물',c:20,r:7},{n:'LG아트센터 앞',c:20,r:16},{n:'남동 업무 건물',c:22,r:24},{n:'남쪽 업무 건물',c:8,r:22}];
MG.shops.concat(MG.homes).forEach(function(p){ p.i=MG.id(p.c,p.r); });
var MV=MG.MV=[[0,-1],[0,1],[-1,0],[1,0]];
MG.go=function(i,a,blk){ var c=i%W+MV[a][0],r=Math.floor(i/W)+MV[a][1]; if(c<0||r<0||c>=W||r>=H) return i; var j=r*W+c; if(!kind[j]||(blk&&blk[j])) return i; if(kind[i]===2&&kind[j]===2&&sig[i]!==sig[j]) return i; return j; };
/* 신호: 주기와 보행 신호 시간(초, 가정값) */
MG.SIG={1:null,2:{cyc:100,g:35},3:{cyc:140,g:40}};
MG.enter=function(i,j){ return kind[j]===2&&kind[i]!==2; };
MG.waitRand=function(j,rnd){ var s=MG.SIG[sig[j]]; if(!s) return 0; var t=rnd()*s.cyc; return t<s.g-20?0:s.cyc-t; };      /* 남은 시간이 20초보다 짧으면 다음 신호를 기다린다 */
MG.waitAt=function(j,t){ var s=MG.SIG[sig[j]]; if(!s) return 0; var p=(t+j*37)%s.cyc; return p<s.g-20?0:s.cyc-p; };
MG.waitMean=function(j){ var s=MG.SIG[sig[j]]; if(!s) return 0; var d=s.cyc-(s.g-20); return d*d/2/s.cyc; };
MG.moveSec=function(j,busy){ return MG.CELL/MG.SPEED*(busy&&crowd[j]?2:1); };
/* 점수표: goal 도착, time 1분마다, crowd 붐비는 자리 하나, cross 큰길 횡단 한 번, dist 20m 달릴 때마다 */
MG.pay=function(p,i,j,g,sec,busy){ var x=-p.time*sec/60; if(j===g) x+=p.goal; if(j!==i){ if(busy&&crowd[j]) x-=p.crowd; if(MG.enter(i,j)&&sig[j]===3) x-=p.cross; x+=p.dist||0; } return x; };
MG.DEF={goal:10,time:0.5,crowd:0,cross:0,dist:0};
/* 목적지 하나의 기록표를 배운다. 시작 자리는 매번 무작위 */
MG.Learner=function(g,p,o){ o=o||{}; this.g=g; this.p=p; this.busy=!!o.busy; this.blk=o.blk||null; this.al=o.alpha||0.3; this.ga=o.gamma||0.98; this.ep=o.eps===undefined?0.25:o.eps; this.cap=o.cap||400; this.r=RL.rng(o.seed||1); this.Q=new Float64Array(N*4); this.n=0; this.cells=[]; for(var i=0;i<N;i++) if(kind[i]===1&&!(this.blk&&this.blk[i])&&i!==g) this.cells.push(i); };
MG.Learner.prototype.val=function(i){ var Q=this.Q,k=i*4; return Math.max(Q[k],Q[k+1],Q[k+2],Q[k+3]); };
MG.Learner.prototype.best=function(i){ var Q=this.Q,k=i*4,m=-Infinity,b=0,a; for(a=0;a<4;a++){ if(MG.go(i,a,this.blk)===i) continue; if(Q[k+a]>m){m=Q[k+a];b=a;} } return b; };
MG.Learner.prototype.trial=function(st){ var i=st===undefined?this.cells[Math.floor(this.r()*this.cells.length)]:st,t=0; while(i!==this.g&&t<this.cap){ var a=this.r()<this.ep?Math.floor(this.r()*4):this.best(i), j=MG.go(i,a,this.blk), s=j===i?5:MG.moveSec(j,this.busy)+(MG.enter(i,j)?MG.waitRand(j,this.r):0), x=MG.pay(this.p,i,j,this.g,s,this.busy), k=i*4+a; this.Q[k]+=this.al*(x+(j===this.g?0:this.ga*this.val(j))-this.Q[k]); i=j; t++; } this.n++; return t; };
MG.Learner.prototype.train=function(n){ for(var k=0;k<n;k++){ this.al=Math.max(0.05,0.3*(1-this.n/4000)); this.trial(); } return this; };
MG.Learner.prototype.route=function(s,max){ var p=[s],i=s; while(i!==this.g&&p.length<(max||200)){ i=MG.go(i,this.best(i),this.blk); p.push(i); } return p; };
/* 경로 평가: 평균 신호 대기로 계산 */
MG.measure=function(p,g,busy){ var s=0,c=0,x=0,y=0,i; for(i=1;i<p.length;i++){ s+=MG.moveSec(p[i],busy); if(MG.enter(p[i-1],p[i])){ s+=MG.waitMean(p[i]); if(sig[p[i]]===3) x++; else y++; } if(crowd[p[i]]) c++; } return {ok:p[p.length-1]===g,m:(p.length-1)*MG.CELL,min:s/60,crowd:c,big:x,small:y}; };
/* 정답 확인용: 점수표를 그대로 계산해 가장 좋은 값(평균)을 구한다 */
MG.exact=function(g,p,busy,blk,ga){ var V=new Float64Array(N),it,i,a; for(it=0;it<2500;it++){ var d=0; for(i=0;i<N;i++){ if(!kind[i]||i===g||(blk&&blk[i])) continue; var m=-Infinity; for(a=0;a<4;a++){ var j=MG.go(i,a,blk); if(j===i) continue; var s=MG.moveSec(j,busy)+(MG.enter(i,j)?MG.waitMean(j):0), x=MG.pay(p,i,j,g,s,busy)+(j===g?0:(ga||0.98)*V[j]); if(x>m)m=x; } if(m>-Infinity){ d=Math.max(d,Math.abs(V[i]-m)); V[i]=m; } } if(d<1e-7) break; } return V; };
MG.exactRoute=function(V,s,g,p,busy,blk){ var i=s,q=[s],a; while(i!==g&&q.length<200){ var b=i,m=-Infinity; for(a=0;a<4;a++){ var j=MG.go(i,a,blk); if(j===i) continue; var x=MG.pay(p,i,j,g,MG.moveSec(j,busy)+(MG.enter(i,j)?MG.waitMean(j):0),busy)+(j===g?0:0.98*V[j]); if(x>m){m=x;b=j;} } i=b; q.push(i); } return q; };
/* ---- 하루 운영 ---- 시각은 초, 0 = 오전 10시 */
MG.DAY=10*3600; MG.COOK=10*60; MG.HAND=2*60;                       /* 운영 10시간, 조리 10분, 전달 2분은 가정값 */
MG.isBusy=function(t){ return (t>=5400&&t<12600)||(t>=28800&&t<34200); };   /* 11:30~13:30, 18:00~19:30 */
MG.tables=function(p,o){ o=o||{}; var out=[{},{}],g=[MG.dock].concat(MG.shops.map(function(x){return x.i;}),MG.homes.map(function(x){return x.i;})); [false,true].forEach(function(b,k){ g.forEach(function(d,n){ out[k][d]=new MG.Learner(d,p,{busy:b,blk:o.blk,seed:(o.seed||1)*100+n}).train(o.n||6000); }); }); return out; };
MG.walk=function(tb,s,g,t,log){ var L=tb[MG.isBusy(t)?1:0][g],p=L.route(s,160),i,x={ok:p[p.length-1]===g,m:0,crowd:0,wait:0}; log.push([t,s]); for(i=1;i<p.length;i++){ var b=MG.isBusy(t); if(MG.enter(p[i-1],p[i])){ var w=MG.waitAt(p[i],t); if(w>0){ t+=w; x.wait+=w; log.push([t,p[i-1]]); } } t+=MG.moveSec(p[i],b); x.m+=MG.CELL; if(b&&crowd[p[i]]) x.crowd++; log.push([t,p[i]]); } x.t=t; return x; };
MG.orders=function(n,seed){ var r=RL.rng(seed||7),a=[],k; for(k=0;k<n;k++){ var u=r(),t; if(u<0.4) t=5400+r()*7200; else if(u<0.65) t=28800+r()*5400; else t=r()*(MG.DAY-1800); a.push({t:Math.min(t,MG.DAY-1800),s:Math.floor(r()*MG.shops.length),h:Math.floor(r()*MG.homes.length)}); } return a.sort(function(x,y){return x.t-y.t;}); };
MG.day=function(tb,robots,orders){ var free=[],trips=[],k; for(k=0;k<robots;k++) free.push(0); orders.forEach(function(o,n){ var b=0; for(k=1;k<robots;k++) if(free[k]<free[b]) b=k; /* 먼저 쉬는 로봇 */ for(k=0;k<robots;k++) if(free[k]<=o.t){ b=k; break; }
  var t0=Math.max(o.t,free[b]),log=[],a=MG.walk(tb,MG.dock,MG.shops[o.s].i,t0,log),lv=Math.max(a.t,o.t+MG.COOK); if(lv>a.t) log.push([lv,MG.shops[o.s].i]); var c=MG.walk(tb,MG.shops[o.s].i,MG.homes[o.h].i,lv,log),d=c.t,e=d+MG.HAND; log.push([e,MG.homes[o.h].i]); var f=MG.walk(tb,MG.homes[o.h].i,MG.dock,e,log); free[b]=f.t; trips.push({n:n,o:o,r:b,t0:t0,pick:lv,done:d,back:f.t,ok:a.ok&&c.ok&&f.ok,m:a.m+c.m+f.m,crowd:a.crowd+c.crowd+f.crowd,wait:a.wait+c.wait+f.wait,log:log}); });
  var ok=trips.filter(function(x){return x.ok;}),av=function(f){return ok.length?ok.reduce(function(s,x){return s+f(x);},0)/ok.length:NaN;}; return {trips:trips,n:trips.length,ok:ok.length,lead:av(function(x){return (x.done-x.t0)/60;}),total:av(function(x){return (x.done-x.o.t)/60;}),crowd:av(function(x){return x.crowd;}),km:ok.reduce(function(s,x){return s+x.m;},0)/1000,wait:av(function(x){return x.wait/60;}),late:ok.filter(function(x){return x.done-x.o.t>2400;}).length}; };
})(typeof window!=='undefined'?window:globalThis);
