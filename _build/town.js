/* 배달 동네 그림판 — 픽셀 타일을 코드로 직접 그린다 */
(function(){
'use strict';
var TV=window.TV={}, P=32, cache={};
function mk(fn){ var c=document.createElement('canvas'); c.width=c.height=P; fn(c.getContext('2d')); return c; }
function R(g,list){ for(var i=0;i<list.length;i++){ var a=list[i]; g.fillStyle=a[0]; g.fillRect(a[1],a[2],a[3],a[4]); } }
function dots(g,col,seed,n){ var r=RL.rng(seed); g.fillStyle=col; for(var i=0;i<n;i++) g.fillRect(Math.floor(r()*31),Math.floor(r()*31),1+Math.floor(r()*2),1); }
function road(g){ R(g,[['#f3f5f9',0,0,32,32],['#e4e8f0',0,31,32,1],['#e4e8f0',31,0,1,32]]); dots(g,'#dde2ec',7,14); }
TV.tile={
 '.':function(g){ road(g); },
 '#':function(g){ R(g,[['#d9ead3',0,0,32,32],['#7c8ba6',4,5,24,24],['#93a2bd',4,5,24,3],['#5d6b85',4,27,24,2],['#ffe9a8',8,11,5,5],['#ffe9a8',19,11,5,5],['#cfe3ff',8,19,5,5],['#ffe9a8',19,19,5,5],['#4d5a72',14,22,4,7],['#a8b6d0',10,2,5,4]]); },
 '~':function(g){ road(g); R(g,[['#8ec5ea',7,8,17,17],['#8ec5ea',4,12,24,10],['#8ec5ea',10,6,10,21],['#5fa8d8',5,20,20,3],['#5fa8d8',9,24,12,2],['#d6efff',10,11,6,2],['#d6efff',19,15,4,2],['#d6efff',12,17,3,1]]); },
 'S':function(g){ road(g); R(g,[['#f7d7b5',4,11,24,18],['#e2b88d',4,27,24,2],['#d9483b',3,5,26,3]]); for(var i=0;i<6;i++) R(g,[[i%2?'#ffffff':'#d9483b',3+i*4+(i>2?1:0),8,4,5]]); R(g,[['#ffffff',27,8,2,5],['#7a4a2b',18,17,7,12],['#bfe3ff',7,17,8,7],['#7a4a2b',6,24,10,1]]); },
 'G':function(g){ road(g); R(g,[['#3f7d4f',13,3,6,2],['#3f7d4f',10,5,12,2],['#3f7d4f',7,7,18,2],['#3f7d4f',4,9,24,3],['#fff4dc',6,12,20,17],['#e2d2ad',6,27,20,2],['#8a5a35',13,18,6,11],['#ffd35a',17,23,1,2],['#bfe3ff',8,15,4,4],['#bfe3ff',20,15,4,4]]); }
};
TV.robot=function(g){ R(g,[['#20222b',7,25,5,5],['#20222b',20,25,5,5],['#8b93a5',9,27,1,1],['#8b93a5',22,27,1,1],['#ffffff',6,9,20,17],['#c7cfde',6,23,20,3],['#20222b',5,9,1,17],['#20222b',26,9,1,17],['#20222b',6,8,20,1],['#20222b',6,26,20,1],['#2563eb',7,10,18,4],['#13251c',9,15,14,7],['#74f0a7',12,17,2,3],['#74f0a7',18,17,2,3],['#20222b',23,1,1,8],['#f08a24',17,1,6,4]]); };
function get(k){ if(!cache[k]) cache[k]=mk(k==='R'?TV.robot:TV.tile[k]); return cache[k]; }
TV.get=get;
/* 동네 하나를 그리는 화면 */
TV.View=function(cv,T,o){ this.cv=cv; this.T=T; this.o=o||{}; this.s={pos:T.s}; this.fit(); };
TV.View.prototype.fit=function(){ var cv=this.cv,w=cv.clientWidth||cv.parentNode.clientWidth||320,d=Math.min(window.devicePixelRatio||1,2),T=this.T;
  this.k=Math.min(this.o.max||84,(w-2)/T.w); this.W=w; this.H=Math.round(this.k*T.h)+2; this.x0=(w-this.k*T.w)/2; cv.style.height=this.H+'px'; cv.width=Math.round(w*d); cv.height=Math.round(this.H*d); this.d=d; };
TV.View.prototype.xy=function(i){ return [this.x0+(i%this.T.w)*this.k,1+Math.floor(i/this.T.w)*this.k]; };
TV.View.prototype.draw=function(n){ var s=this.s,g=this.cv.getContext('2d'),T=this.T,k=this.k,q; if(n) for(q in n) s[q]=n[q];
  g.setTransform(this.d,0,0,this.d,0,0); g.clearRect(0,0,this.W,this.H); g.imageSmoothingEnabled=false;
  var i,a,p,mx=0; if(s.agent) for(i=0;i<T.n;i++) mx=Math.max(mx,s.agent.val(i));
  for(i=0;i<T.n;i++){ p=this.xy(i); var c=T.at(i); g.drawImage(get(c),p[0],p[1],k+.5,k+.5);
    if(s.agent&&c!=='#'&&c!=='G'){ var v=s.agent.val(i); if(v>0&&mx>0){ g.fillStyle='rgba(37,99,235,'+(0.08+0.5*v/Math.max(mx,s.scale||0)).toFixed(3)+')'; g.fillRect(p[0],p[1],k,k); } if(v<0){ g.fillStyle='rgba(194,65,12,.22)'; g.fillRect(p[0],p[1],k,k); } } }
  if(s.path&&s.path.length>1){ g.strokeStyle='#f08a24'; g.lineWidth=Math.max(3,k*.08); g.lineJoin=g.lineCap='round'; g.beginPath(); for(i=0;i<s.path.length;i++){ p=this.xy(s.path[i]); g[i?'lineTo':'moveTo'](p[0]+k/2,p[1]+k/2); } g.stroke(); }
  if(s.agent&&s.arrows) for(i=0;i<T.n;i++){ var ch=T.at(i); if(ch==='#'||ch==='G') continue; var Q=s.agent.Q,m=s.agent.val(i),any=false; for(a=0;a<4;a++) if(Q[i*4+a]!==0) any=true; if(!any) continue; for(a=0;a<4;a++) if(Q[i*4+a]===m){ this.arrow(g,i,a); break; } }
  if(s.agent&&s.nums&&k>=40){ g.font='600 '+Math.round(Math.min(13,k*.24))+'px "IBM Plex Sans KR",sans-serif'; g.textAlign='right'; for(i=0;i<T.n;i++){ var z=s.agent.val(i); if(z!==0&&T.at(i)!=='G'&&T.at(i)!=='#'){ p=this.xy(i); var tx=z.toFixed(2); g.lineWidth=3; g.strokeStyle='#fff'; g.strokeText(tx,p[0]+k-3,p[1]+k-5); g.fillStyle='#1d2230'; g.fillText(tx,p[0]+k-3,p[1]+k-5); } } g.textAlign='left'; }
  if(s.pos!==null&&s.pos!==undefined){ p=this.xy(s.pos); g.drawImage(get('R'),p[0]+k*.12,p[1]+k*.08,k*.76,k*.76); }
};
TV.View.prototype.arrow=function(g,i,a){ var p=this.xy(i),k=this.k,x=p[0]+k*.2,y=p[1]+k*.2,r=k*.11,d=[-Math.PI/2,Math.PI/2,Math.PI,0][a]; g.save(); g.translate(x,y); g.rotate(d); g.fillStyle='#1746b0'; g.beginPath(); g.moveTo(r,0); g.lineTo(-r*.7,-r*.85); g.lineTo(-r*.7,r*.85); g.fill(); g.restore(); };
/* 배운 길을 따라 움직이기 */
TV.play=function(v,path,ms,each,end){ if(v.tm) clearInterval(v.tm); var i=0; v.s.path=null; if(LAB.reduced){ v.draw({pos:path[path.length-1],path:path}); if(each) each(path.length-1); if(end) end(); return; }
  v.draw({pos:path[0],path:[path[0]]}); v.tm=setInterval(function(){ i++; if(i>=path.length){ clearInterval(v.tm); v.tm=null; if(end) end(); return; } v.draw({pos:path[i],path:path.slice(0,i+1)}); if(each) each(i); },ms||220); };
TV.stop=function(v){ if(v.tm){ clearInterval(v.tm); v.tm=null; } };
})();
