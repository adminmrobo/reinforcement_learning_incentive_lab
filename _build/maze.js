/* 차례 첫 화면: 같은 미로를 연습량이 다른 로봇 네 대가 동시에 달린다. 모두 이 페이지에서 실제로 학습한다 */
(function(G){
'use strict';
var MZ=G.MZ={SEED:384,MAP:['S.#...#..','..#.#.#.#','#...#....','..#.###.#','.##...#..','....#...G'],AT:[0,5,15,50],OPT:{gamma:.95,eps:.1,cap:3000}};
MZ.agent=function(T,seed){ return new RL.Agent(T,{},{gamma:.95,eps:.1,cap:3000,seed:seed}); };
/* 로봇 한 대를 이어서 연습시키며, 정한 횟수마다 그다음 배달을 통째로 기록한다 */
MZ.runs=function(T,seed){ var A=MZ.agent(T,seed); return MZ.AT.map(function(n){ A.train(n-A.log.length); var v=[],i,p=[A.pos],z; for(i=0;i<T.n;i++) v.push(A.val(i)); do{ z=A.step(); p.push(z.to); }while(!z.done); return {n:n,val:v,path:p,steps:p.length-1}; }); };
MZ.average=function(T,R,N){ var s=Array(N).fill(0),k,i; for(k=1;k<=R;k++){ var A=MZ.agent(T,k*7919).train(N); for(i=0;i<N;i++) s[i]+=A.log[i]/R; } return s; };
MZ.start=function(){ var $=function(i){return document.getElementById(i);},T=new RL.Town(MZ.MAP),R=MZ.runs(T,MZ.SEED),C=document.querySelectorAll('#mzR canvas'),O=document.querySelectorAll('#mzR .st'),last=Math.max.apply(null,R.map(function(r){return r.steps;})),t=0,on=false,tm=0,avg=null;
 var V=R.map(function(r,i){ var v=new TV.View(C[i],T,{max:60}); v.s.agent={val:function(j){return r.val[j];},Q:new Float64Array(T.n*4)}; v.s.scale=.5; return v; });
 function draw(){ R.forEach(function(r,i){ var k=Math.min(Math.floor(t),r.steps),d=k>=r.steps; V[i].draw({pos:r.path[k],path:r.path.slice(Math.max(0,d&&r.steps<40?0:k-14),k+1)}); O[i].innerHTML=d?'<b>'+r.steps+'걸음</b> 도착!':'<b>'+k+'걸음</b> '+(k?'가는 중':'출발 준비'); O[i].parentNode.classList.toggle('in',d); }); }
 function label(){ $('mzP').textContent=on?'멈추기':t>=last?'다시 달리기':'달리기'; }
 function tick(n){ if(!on) return; if(tm){ var dt=Math.min(.1,(n-tm)/1000); t+=dt*(t<22?8:t<70?16:Math.min(110,16+(t-70)*.8)); } tm=n; if(t>=last){ t=last; on=false; label(); } draw(); if(on) requestAnimationFrame(tick); }
 function go(){ if(t>=last) t=0; on=true; tm=0; label(); requestAnimationFrame(tick); }
 $('mzP').onclick=function(){ if(on){ on=false; label(); } else go(); }; $('mzE').onclick=function(){ on=false; t=last; draw(); label(); };
 function graph(){ if(!avg) avg=MZ.average(T,200,80); var P=new LAB.Plot($('mzG'),{x0:0,x1:80,y0:.55,y1:3,ratio:.24,minH:190,maxH:240,gx:10,gy:1,yfmt:function(v){return Math.round(Math.pow(10,v))+'';},xlab:'몇 번째 배달',ylab:'걸음 수 (한 눈금 = 10배)'}); P.clear(); P.hline(Math.log10(13),'#15803d',[5,4],'가장 짧은 길 13걸음'); P.line(avg.map(function(v,i){return [i+1,Math.log10(v)];}),'#2563eb',2.6); MZ.AT.forEach(function(n){ P.dot(n+1,Math.log10(avg[n]),'#f08a24',6); }); }
 draw(); label(); graph(); if(LAB.reduced){ t=last; draw(); label(); } else if('IntersectionObserver' in window){ var ob=new IntersectionObserver(function(e){ if(e[0].isIntersecting){ ob.disconnect(); setTimeout(go,500); } },{threshold:.35}); ob.observe($('mzR')); }
 LAB.onResize(function(){ V.forEach(function(v){v.fit();}); draw(); graph(); }); MZ.R=R; MZ.avg=avg; };
})(typeof window!=='undefined'?window:globalThis);
