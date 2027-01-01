/* 1부 3차원 연결편 엔진. 세계의 규칙은 하루의 3차원 실험실 EP.10(tools/experiment.py)과 같다: 7x7x7, 출발 (0,0,0), 꿀 (6,6,6), 거미줄 x=3, 구멍 (3,5,1) */
(function(G){
'use strict';
var RL=G.RL||(typeof require!=='undefined'?require('./rl.js'):null),HB={N:7,S:0,H:342,GAP:3*49+5*7+1,D:1*49+1*7,MAX:200,AL:.5,GA:.95};
HB.xyz=function(s){ return [Math.floor(s/49),Math.floor(s/7)%7,s%7]; };
HB.web=function(s){ return Math.floor(s/49)===3&&s!==HB.GAP; };
HB.dist=function(s){ var p=HB.xyz(s); return 18-p[0]-p[1]-p[2]; };
/* 거미줄을 돌아 구멍으로 가는 실제 거리. 직선 거리는 벽을 모른다 */
HB.road=function(s){ var p=HB.xyz(s),g=HB.xyz(HB.GAP),d=function(a,b){return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]);}; return p[0]>3||s===HB.GAP?HB.dist(s):p[0]===3?99:d(p,g)+HB.dist(HB.GAP); };
HB.NX=(function(){ var o=new Int16Array(343*6),s,a,V=[49,-49,7,-7,1,-1]; for(s=0;s<343;s++){ var p=HB.xyz(s); for(a=0;a<6;a++){ var k=a>>1,d=a%2?-1:1,q=p[k]+d; o[s*6+a]=q<0||q>6?s:s+V[a]; } } return o; })();
HB.DEF={honey:1,web:-1,step:-.01,near:0,far:0,road:0,small:0};
/* 한 번 움직임: [점수, 끝났나]. road: 실제 거리의 차이(할인율까지 맞춤)에 곱하는 수. 꿀·거미줄·작은 꿀에 닿으면 끝. 가까워지는 상은 걸음마다 더한다 */
HB.pay=function(s,n,p){ var x=0; if(n!==s) x+=HB.dist(n)<HB.dist(s)?p.near:p.far; if(p.road&&!HB.web(n)) x+=p.road*(HB.road(s)-HB.GA*HB.road(n)); if(n===HB.H) return [p.honey+x,true]; if(p.small&&n===HB.D) return [p.small+x,true]; if(HB.web(n)) return [p.web+x,true]; return [p.step+x,false]; };
HB.Fly=function(p,o){ o=o||{}; this.p=Object.assign({},HB.DEF,p); this.ep=o.eps===undefined?.1:o.eps; this.r=RL.rng(o.seed||1); this.Q=new Float64Array(343*6).fill(o.q0||0); this.t=0; this.win=[]; this.steps=[]; this.end=[]; };
HB.Fly.prototype={
 best:function(s){ var Q=this.Q,i=s*6,m=-1e9,k=[],a; for(a=0;a<6;a++) if(Q[i+a]>m) m=Q[i+a]; for(a=0;a<6;a++) if(Q[i+a]===m) k.push(a); return k.length===1?k[0]:k[Math.floor(this.r()*k.length)]; },
 val:function(s){ var m=-1e9,a; for(a=0;a<6;a++) m=Math.max(m,this.Q[s*6+a]); return m; },
 run:function(learn,eps){ var s=0,path=[0],t; for(t=0;t<HB.MAX;t++){ var a=this.r()<eps?Math.floor(this.r()*6):this.best(s),n=HB.NX[s*6+a],z=HB.pay(s,n,this.p); if(learn){ var i=s*6+a; this.Q[i]+=HB.AL*((z[1]?z[0]:z[0]+HB.GA*this.val(n))-this.Q[i]); } s=n; path.push(s); if(z[1]) break; } return path; },
 kind:function(path){ var s=path[path.length-1]; return s===HB.H?'honey':HB.web(s)?'web':this.p.small&&s===HB.D?'small':'lost'; },
 train:function(n){ while(n-->0){ var p=this.run(true,this.ep),k=this.kind(p); this.t++; this.end.push(k); this.steps.push(p.length-1); } return this; },
 route:function(){ return this.run(false,0); } };
/* 다 알고 계산한 가장 좋은 길 */
HB.solve=function(p){ p=Object.assign({},HB.DEF,p); var V=new Float64Array(343),it,s,a; for(it=0;it<600;it++) for(s=342;s>=0;s--){ if(s===HB.H||HB.web(s)||(p.small&&s===HB.D)) continue; var m=-1e9; for(a=0;a<6;a++){ var n=HB.NX[s*6+a],z=HB.pay(s,n,p); m=Math.max(m,z[0]+(z[1]?0:HB.GA*V[n])); } V[s]=m; } var path=[0]; s=0; for(it=0;it<60;it++){ var b=0,bm=-1e9; for(a=0;a<6;a++){ var n2=HB.NX[s*6+a],y=HB.pay(s,n2,p),q=y[0]+(y[1]?0:HB.GA*V[n2]); if(q>bm+1e-9){bm=q;b=a;} } var e=HB.pay(s,HB.NX[s*6+b],p)[1]; s=HB.NX[s*6+b]; path.push(s); if(e) break; } return {V:V,path:path}; };
/* 초파리 여러 마리의 결말 */
HB.many=function(p,o,R,n){ var c={honey:0,web:0,small:0,lost:0,steps:0},i; for(i=1;i<=R;i++){ var q=Object.assign({},o,{seed:i*7919}),F=new HB.Fly(p,q).train(n||600),P=F.route(); c[F.kind(P)]+=1/R; c.steps+=(P.length-1)/R; } return c; };
G.HB=HB; if(typeof module!=='undefined') module.exports=HB;
})(typeof window!=='undefined'?window:globalThis);
