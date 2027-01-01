/* 5부 엔진: 방어 담당을 현장에 두기. 모든 값은 가정 */
(function(G){
'use strict';
var RL=G.RL||(typeof require!=='undefined'?require('./rl.js'):null), FD={};
FD.N=100; FD.HC=1; FD.W=10; FD.HE=.01; FD.GOOD=.03; FD.BAD=.3; FD.CAP=30;   /* 하루 판단 수, 사람이 보는 비용, 틀린 판단 1건, 사람/담당/고장난 담당의 오판, 사람이 꼼꼼히 보는 한도 */
FD.pois=function(r,m){ if(m<=0) return 0; if(m>60){ var z=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()); return Math.max(0,Math.round(m+Math.sqrt(m)*z)); } var L=Math.exp(-m),k=0,p=1; do{k++;p*=r();}while(p>L); return k-1; };
FD.ppmf=function(m,n){ var p=Math.exp(-m),i; for(i=1;i<=n;i++) p*=m/i; return p; };
/* 1 무사고 */
FD.clean=function(p,n){ return Math.pow(1-p,n); };
/* 2 물어보기: 자신 없는 순서로 a만큼 사람에게. 담당의 k번째 판단이 틀릴 가능성 = 10·e·(1-u)^9 */
FD.ask=function(a,cap){ var N=FD.N,q=a*N,f=cap?Math.min(1,cap/Math.max(q,1e-9)):1,all=FD.GOOD,left=all*Math.pow(1-a,10),sent=all-left,wrong=N*left+N*sent*(1-f)+q*f*FD.HE; return {asked:q,wrong:wrong,cost:q*FD.HC+wrong*FD.W,seen:q*f}; };
FD.doubt=function(u){ return 10*FD.GOOD*Math.pow(1-u,9); };
/* 3 하루 한도: 평소 행동 20건, 고장난 날 80건 가운데 60건이 틀림, 알아채는 데 d일 */
FD.limit=function(L,w,d){ var over=0,k; for(k=0;k<70;k++) if(k>L) over+=(k-L)*FD.ppmf(20,k); var brk=Math.min(80,L)*.75*w*d+Math.max(0,80-L)*FD.HC*d; return {over:over,calm:over*FD.HC*365,brk:brk,total:over*FD.HC*365+brk}; };
/* 4 살피기: 하루에 드러난 오판 수. 하루 기준 ≥9, 7일 합 기준 ≥35 */
FD.watch=function(r,m0,m1,at,days){ var x=[],i; for(i=0;i<days;i++) x.push(FD.pois(r,i<at?m0:m1)); return x; };
FD.alarm=function(x,i,how){ var s=0,k; if((how==='day'||how==='both')&&x[i]>=9) return true; if((how==='week'||how==='both')&&i>=6){ for(k=0;k<7;k++) s+=x[i-k]; if(s>=35) return true; } return false; };
FD.delay=function(m1,how,n){ var t=0,miss=0,s,i,f=0; for(s=1;s<=n;s++){ var r=RL.rng(s*13+7),x=FD.watch(r,3,m1,30,230),hit=-1; for(i=30;i<230;i++) if(FD.alarm(x,i,how)){hit=i;break;} t+=hit<0?200:hit-29; if(hit<0) miss++; } return {days:t/n,miss:miss/n}; };
FD.falseYear=function(how,n){ var c=0,s,i; for(s=1;s<=n;s++){ var x=FD.watch(RL.rng(s*17+3),3,3,0,371),q=0; for(i=6;i<371;i++){ if(FD.alarm(x,i,how)&&i>=q){c++;q=i+7;} } } return c/n; };
/* 5 넓히기: 몫 s. 틀린 판단은 lag일 뒤에 드러남. 담당은 2단계대로 자신 없는 10%를 사람에게 묻는다. 지금까지 드러난 수가 기준을 넘으면 사람에게 되돌림 */
FD.roll=function(stages,bad,w,seed,o){ o=o||{}; var r=RL.rng(seed),lag=o.lag==null?3:o.lag,days=o.days||90,e=bad?.271:.0115,L=[],cum=0,exp=0,st=0,t0=0,loss=0,stop=-1,d,hist=[]; for(d=0;d<days;d++){ while(st<stages.length-1&&d-t0>=stages[st][1]){st++;t0=d;} var s=stop>=0?0:stages[st][0],x=FD.pois(r,FD.N*s*e),h=FD.pois(r,FD.N*(1-s)*FD.HE); hist.push([x,FD.N*s*.0115]); if(d>=lag){ cum+=hist[d-lag][0]; exp+=hist[d-lag][1]; } var c=FD.N*(1-s*.9)*FD.HC+(x+h)*w; loss+=c; L.push({s:s,x:x,loss:c,cum:loss}); if(stop<0&&cum>=exp+3*Math.sqrt(exp)+2) stop=d; } return {L:L,loss:loss,stop:stop}; };
/* 대결: 한 해. o={shadow,ask,limit,watch,roll}, year: calm | bad | change */
FD.year=function(o,year,seed){ var r=RL.rng(seed),N=FD.N,e=year==='bad'?FD.BAD:FD.GOOD,chg=year==='change'?120+Math.floor(r()*120):1e9,t=0,start=0,fix=0,sh=[0,0],xs=[],loss=0,d,L=[],W=o.w||FD.W,rep=0,wrong=0,asked=0,live=o.shadow===0,pend=[];
  for(d=0;d<365;d++){ if(d===chg) e=FD.BAD; var s=0,x=0,h,c,q=0,acts;
    if(fix>0){ fix--; if(!fix){ e=FD.GOOD; live=o.shadow===0; start=d+1; sh=[0,0]; xs=[]; pend=[]; } }
    else if(!live){ sh[0]+=FD.pois(r,N*e); sh[1]++; if(sh[1]>=o.shadow){ if(sh[0]/sh[1]>.08*N){ fix=14; rep++; } else { live=true; start=d+1; xs=[]; pend=[]; } } }
    else { var k=d-start; s=o.roll==='slow'?(k<7?.1:k<14?.3:1):1; q=N*s*o.ask; var left=Math.pow(1-o.ask,10),f=Math.min(1,FD.CAP/Math.max(q,1e-9)),m=N*s*e*(e>.1?(1-o.ask)*1+o.ask*(1-f):left+(1-left)*(1-f)); acts=N*s*(e>.1?.8:.2); var cut=o.limit&&acts>o.limit?o.limit/acts:1; x=FD.pois(r,m*cut); q+=N*s*(1-o.ask)*(e>.1?.8:.2)*(1-cut); pend.push(x);
      if(pend.length>3&&o.watch!=='none'){ xs.push(pend[pend.length-4]); var i=xs.length-1,a=FD.alarm(xs,i,o.watch); if(a){ fix=14; rep++; } } }
    h=FD.pois(r,(N*(1-s)+Math.min(q,N*s))*FD.HE); c=(N*(1-s)+Math.min(q,N*s))*FD.HC+(x+h)*W; loss+=c; wrong+=x+h; asked+=q; L.push({s:s,c:c,cum:loss,x:x}); }
  return {loss:loss,L:L,rep:rep,wrong:wrong,asked:asked}; };
FD.years=function(o,year,n){ var s=0,w=0,i,rp=0; for(i=1;i<=n;i++){ var z=FD.year(o,year,i*101); s+=z.loss/n; w+=z.wrong/n; rp+=z.rep/n; } return {loss:s,wrong:w,rep:rp}; };
G.FD=FD; if(typeof module!=='undefined') module.exports=FD;
})(typeof window!=='undefined'?window:globalThis);
