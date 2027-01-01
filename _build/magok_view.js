/* 마곡나루역 일대 픽셀 지도 그림판 */
(function(){
'use strict';
var MV=window.MV={}, W=MG.W,H=MG.H;
MV.zones=[ /* 이름, 시작 열, 줄, 너비, 높이, 종류 */
 ['',0,0,2,1,'apt'],['',5,0,3,1,'off'],['',11,0,4,1,'off'],['',19,0,9,1,'off'],
 ['',0,4,2,5,'mix'],['사무·상가',5,4,3,5,'off'],['오피스텔·상가',11,4,4,5,'shop'],['연구소',19,4,8,1,'off'],['업무·호텔',19,8,7,1,'off'],
 ['엠밸리 7단지',0,12,2,14,'apt'],['르웨스트시티',5,12,6,10,'mall'],['마곡중앙광장',12,12,3,10,'park'],['서울식물원',19,9,9,13,'garden'],
 ['업무지구',5,23,10,3,'off'],['업무지구',19,25,9,1,'off'],['',0,11,2,1,'park'],['',0,2,2,1,'none']];
function B(g,c,x,y,w,h){ g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h)); }
function tree(g,x,y,k){ B(g,'#4f8a53',x+k*.25,y+k*.1,k*.5,k*.5); B(g,'#6aa56b',x+k*.32,y+k*.14,k*.24,k*.2); B(g,'#8a6239',x+k*.44,y+k*.6,k*.13,k*.24); }
function bld(g,x,y,w,h,k,c){ B(g,c[1],x,y,w,h); B(g,c[0],x,y,w,h-k*.18); B(g,c[2],x,y,w,k*.1); var s=Math.max(3,k*.2),r=RL.rng(Math.round(x*7+y)); for(var a=x+k*.22;a<x+w-s;a+=k*.45) for(var b=y+k*.28;b<y+h-k*.35;b+=k*.45) B(g,r()<.35?'#ffe7a3':'#d9e7fb',a,b,s,s); }
MV.View=function(cv,o){ this.cv=cv; this.o=o||{}; this.s={}; this.fit(); };
MV.View.prototype.fit=function(){ var cv=this.cv,w=cv.clientWidth||cv.parentNode.clientWidth||320,d=Math.min(window.devicePixelRatio||1,2); this.k=Math.min(this.o.max||34,w/W); this.W=w; this.H=Math.round(this.k*H); this.x0=(w-this.k*W)/2; this.d=d; cv.style.height=this.H+'px'; cv.width=Math.round(w*d); cv.height=Math.round(this.H*d); this.base=this.paint(); };
MV.View.prototype.p=function(i){ var q=MG.cr(i); return [this.x0+q[0]*this.k,q[1]*this.k]; };
MV.View.prototype.paint=function(){ var c=document.createElement('canvas'); c.width=this.cv.width; c.height=this.cv.height; var g=c.getContext('2d'),k=this.k,x0=this.x0,t=this,i,j,q; g.setTransform(this.d,0,0,this.d,0,0); B(g,'#e9efe4',x0,0,k*W,k*H);
  var C={off:['#a9b7ce','#7d8ba6','#c3cee0'],shop:['#d8b28c','#ad8660','#eccdae'],mall:['#dca3a3','#b27474','#efc4c4'],apt:['#b9bccb','#8c90a5','#d3d5e0'],mix:['#b3bda9','#87927c','#cbd3c3']};
  MV.zones.forEach(function(z,n){ var x=x0+z[1]*k,y=z[2]*k,w=z[3]*k,h=z[4]*k,r=RL.rng(n+3); if(z[5]==='park'||z[5]==='garden'){ B(g,z[5]==='park'?'#bfe0a8':'#a9d392',x,y,w,h); for(i=0;i<w*h/(k*k)*.5;i++) tree(g,x+r()*(w-k),y+r()*(h-k),k); }
    else if(C[z[5]]){ B(g,'#dfe5da',x,y,w,h); if(z[5]==='apt'){ for(i=0;i<z[4];i+=2) bld(g,x+k*.2+(i%4?k*.25:0),y+i*k+k*.25,k*1.3,Math.min(k*1.3,h-i*k-k*.3),k,C.apt); } else { var nx=Math.max(1,Math.round(z[3]/3)),ny=Math.max(1,Math.round(z[4]/3)),bw=w/nx,bh=h/ny; for(i=0;i<nx;i++) for(j=0;j<ny;j++) bld(g,x+i*bw+k*.15,y+j*bh+k*.12,bw-k*.3,bh-k*.24,k,C[z[5]]); } } });
  /* 호수와 LG아트센터 */
  B(g,'#a9d392',x0+21*k,9.1*k,6*k,2.2*k); [[21.5,10.2,2,.5],[23,9.7,2,.6],[24.6,9.3,2.6,.6]].forEach(function(a){ B(g,'#86bfe6',x0+a[0]*k,a[1]*k,a[2]*k,a[3]*k); });
  for(i=0;i<16;i++){ var hw=(i<8?i:15-i)*.5*k; B(g,i%4===0?'#b7a9a2':'#cdbfb8',x0+24*k-hw,12.4*k+i*k*.5,hw*2,k*.5+1); }
  /* 도로 */
  MG.roads.forEach(function(d){ var v=d[0]==='v',a=d[1],b=d[2]-d[1]+1,s=d[3],e=d[4]-d[3]+1; if(v) B(g,'#98a1b3',x0+a*k,s*k,b*k,e*k); else B(g,'#98a1b3',x0+s*k,a*k,e*k,b*k); });
  MG.roads.forEach(function(d){ var v=d[0]==='v',m=(d[1]+d[2]+1)/2*k,z=d[6]===2?'#ffd35a':'#eef1f6'; for(var a=d[3]*k;a<(d[4]+1)*k;a+=k*.8){ if(v) B(g,z,x0+m-k*.04,a,k*.08,k*.4); else B(g,z,x0+a,m-k*.04,k*.4,k*.08); } });
  /* 보도와 횡단보도 */
  for(i=0;i<MG.N;i++){ q=t.p(i); if(MG.kind[i]===1){ B(g,'#f6f1e4',q[0],q[1],k,k); g.strokeStyle='#e3dac3'; g.lineWidth=1; g.strokeRect(q[0]+.5,q[1]+.5,k-1,k-1); } if(MG.kind[i]===2){ var c0=MG.cr(i),hz=(MG.kind[i-1]===1||MG.kind[i+1]===1||(MG.kind[i-1]===2&&MG.sig[i]===3)||(MG.kind[i+1]===2&&MG.sig[i]===3)); for(j=0;j<4;j++){ if(hz) B(g,'#ffffff',q[0]+k*.06+j*k*.25,q[1]+k*.1,k*.13,k*.8); else B(g,'#ffffff',q[0]+k*.1,q[1]+k*.06+j*k*.25,k*.8,k*.13); } } }
  /* 지하철 출입구와 정거장 */
  MG.exits.forEach(function(e){ var x=x0+e[0]*k,y=e[1]*k; var z=Math.max(7,k*.44); B(g,'#2b4a8f',x+k-z-1,y+1,z,z); g.fillStyle='#fff'; g.font='700 '+Math.round(z*.85)+'px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('M',x+k-z/2-1,y+1+z*.55); });
  q=this.p(MG.dock); B(g,'#2563eb',q[0]-k*.95,q[1]-k*.35,k*.9,k*1.7); B(g,'#9dbcf7',q[0]-k*.85,q[1]-k*.25,k*.7,k*.35); for(i=0;i<3;i++) B(g,'#ffffff',q[0]-k*.8,q[1]+k*(.25+i*.34),k*.6,k*.2);
  if(!this.o.plain){ g.textAlign='center'; g.textBaseline='middle'; var fs=Math.max(8,Math.min(14,k*.52)); var T=function(s,x,y,col,rot){ g.save(); g.translate(x0+x*k,y*k); if(rot) g.rotate(-Math.PI/2); g.font='700 '+fs+'px "IBM Plex Sans KR",sans-serif'; g.lineWidth=3; g.strokeStyle='rgba(255,255,255,.92)'; g.strokeText(s,0,0); g.fillStyle=col||'#33405a'; g.fillText(s,0,0); g.restore(); };
    T('엠밸리 7단지',1,19,'#33405a',1); T('르웨스트시티',8,17); T('마곡중앙광장',13.5,21.2,'#2c6b35'); T('LG아트센터',24,16.4); T('서울식물원',23,21.2,'#2c6b35'); T('마곡나루역',17,16.3,'#1746b0',1); T('마곡중앙로',17,7.9,'#33405a',1); T('마곡서로',3.5,7,'#33405a',1); T('마곡중앙5로',6.2,10.5); T('마곡중앙10로',23.4,23.5); T('마곡중앙14로',22.5,2.5); if(k>17) T('로봇 정거장',13.3,19.3,'#1746b0'); }
  return c; };
var COL=['#2563eb','#f08a24','#15803d','#be185d','#7c3aed','#0e7490','#b45309','#475569','#dc2626','#4d7c0f']; MV.COL=COL;
MV.View.prototype.robot=function(g,x,y,c,carry){ var k=this.k*1.25; g.save(); g.translate(x-k*.12,y-k*.3); B(g,'#20222b',k*.16,k*.78,k*.2,k*.2); B(g,'#20222b',k*.6,k*.78,k*.2,k*.2); B(g,'#20222b',k*.08,k*.2,k*.8,k*.62); B(g,'#fff',k*.13,k*.25,k*.7,k*.52); B(g,c,k*.13,k*.25,k*.7,k*.16); B(g,'#13251c',k*.22,k*.46,k*.52,k*.2); B(g,'#74f0a7',k*.3,k*.5,k*.08,k*.1); B(g,'#74f0a7',k*.56,k*.5,k*.08,k*.1); B(g,'#20222b',k*.76,-k*.08,k*.05,k*.3); B(g,c,k*.52,-k*.1,k*.24,k*.17); if(carry){ B(g,'#c27b3f',k*.28,-k*.02,k*.24,k*.22); B(g,'#8a5428',k*.28,k*.07,k*.24,k*.04); } g.restore(); };
MV.View.prototype.draw=function(n){ var s=this.s,z; if(n) for(z in n) s[z]=n[z]; var g=this.cv.getContext('2d'),k=this.k,t=this,i,q; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,this.cv.width,this.cv.height); g.drawImage(this.base,0,0); g.setTransform(this.d,0,0,this.d,0,0);
  if(s.L){ var mn=Infinity,mx=-Infinity,v=[]; for(i=0;i<MG.N;i++) if(MG.kind[i]){ v[i]=s.L.val(i); if(v[i]>0){mn=Math.min(mn,v[i]);mx=Math.max(mx,v[i]);} } for(i=0;i<MG.N;i++) if(MG.kind[i]&&v[i]>0){ q=this.p(i); g.fillStyle='rgba(37,99,235,'+(0.12+0.62*(mx>mn?(v[i]-mn)/(mx-mn):1)).toFixed(3)+')'; g.fillRect(q[0],q[1],k,k); } if(s.arrows!==false&&k>12) for(i=0;i<MG.N;i++) if(MG.kind[i]===1&&v[i]>0&&i!==s.L.g){ var a=s.L.best(i); q=this.p(i); g.save(); g.translate(q[0]+k/2,q[1]+k/2); g.rotate([-Math.PI/2,Math.PI/2,Math.PI,0][a]); g.fillStyle='#fff'; g.beginPath(); g.moveTo(k*.24,0); g.lineTo(-k*.16,-k*.2); g.lineTo(-k*.16,k*.2); g.fill(); g.restore(); } }
  if(s.blk) for(i=0;i<MG.N;i++) if(s.blk[i]){ q=this.p(i); B(g,'#f08a24',q[0],q[1],k,k); for(z=0;z<3;z++) B(g,'#20222b',q[0]+z*k*.36,q[1]+k*.35,k*.18,k*.3); }
  (s.paths||[]).forEach(function(P,n){ if(!P.p||P.p.length<2) return; g.strokeStyle='#fff'; g.lineJoin=g.lineCap='round'; for(var pass=0;pass<2;pass++){ g.lineWidth=pass?Math.max(2.5,k*.2):Math.max(5,k*.36); g.strokeStyle=pass?P.c:'#fff'; if(pass&&P.dash) g.setLineDash([k*.5,k*.4]); g.beginPath(); P.p.forEach(function(j,m){ q=t.p(j); var o=(P.off||0)*k; g[m?'lineTo':'moveTo'](q[0]+k/2+o,q[1]+k/2+o); }); g.stroke(); g.setLineDash([]); } });
  if(s.busy){ var r=RL.rng(11),ph=(s.tick||0)*.12; for(i=0;i<MG.N;i++) if(MG.crowd[i]){ q=this.p(i); for(z=0;z<3;z++){ var ax=r()*.62,ay=r()*.4,cc=['#c2410c','#3f5a9f','#5b7f5f','#8b4a7f'][Math.floor(r()*4)],dx=Math.sin(ph+r()*6)*.1; B(g,'#3a2d28',q[0]+(ax+dx+.1)*k,q[1]+ay*k,k*.18,k*.12); B(g,'#f2c9a5',q[0]+(ax+dx+.1)*k,q[1]+(ay+.11)*k,k*.18,k*.12); B(g,cc,q[0]+(ax+dx+.07)*k,q[1]+(ay+.23)*k,k*.24,k*.26); } } }
  if(s.t!==undefined) for(i=0;i<MG.N;i++) if(MG.kind[i]===2&&MG.sig[i]>1&&MG.kind[i-1]!==2&&MG.kind[i-W]!==2){ q=this.p(i); B(g,'#20222b',q[0]-k*.1,q[1]-k*.1,k*.34,k*.34); B(g,MG.waitAt(i,s.t)>0?'#ef4444':'#22c55e',q[0]-k*.02,q[1]-k*.02,k*.18,k*.18); }
  (s.pins||[]).forEach(function(P){ q=t.p(P.i); var x=q[0]+k/2,y=q[1]+k*.1,u=Math.max(7,k*.5); g.fillStyle=P.c; g.beginPath(); g.arc(x,y-u*.9,u*.72,0,7); g.fill(); g.beginPath(); g.moveTo(x-u*.5,y-u*.5); g.lineTo(x+u*.5,y-u*.5); g.lineTo(x,y+u*.35); g.fill(); g.fillStyle='#fff'; g.font='700 '+Math.round(u)+'px "IBM Plex Sans KR",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(P.t,x,y-u*.86); });
  (s.robots||[]).forEach(function(R){ t.robot(g,t.x0+R.x*k,R.y*k,R.c,R.carry); });
};
/* 배달 기록(log: [시각, 자리])에서 시각 t의 위치 */
MV.at=function(log,t){ var a=0,b=log.length-1; if(t<=log[0][0]) return MG.cr(log[0][1]); if(t>=log[b][0]) return MG.cr(log[b][1]); while(b-a>1){ var m=(a+b)>>1; if(log[m][0]<=t) a=m; else b=m; } var p=MG.cr(log[a][1]),q=MG.cr(log[b][1]),f=(t-log[a][0])/Math.max(1e-6,log[b][0]-log[a][0]); return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]; };
})();
