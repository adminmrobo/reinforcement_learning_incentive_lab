// 5부 본문 숫자. node experiments_field.js
require('./rl.js');const FD=require('./field.js'),f=x=>x.toFixed(2);
console.log('1 무사고',[[.1,20],[.01,100],[.01,300],[.01,460],[.001,300],[.001,3000]].map(z=>z+':'+(100*FD.clean(...z)).toFixed(1)+'%').join(' '));
console.log('2 물어보기 a: 틀림/비용(한도30) / 한도없음');for(const a of[0,.05,.1,.15,.2,.3,.5,.75,1]){const x=FD.ask(a,30),y=FD.ask(a);console.log(a,f(x.wrong),f(x.cost),'|',f(y.wrong),f(y.cost));}
console.log('3 한도');for(const L of[10,15,20,22,25,27,30,35,40,60,80]){const x=FD.limit(L,10,3),y=FD.limit(L,2,3);console.log(L,f(x.over),x.calm.toFixed(0),x.brk.toFixed(0),x.total.toFixed(0),'| 되돌릴 수 있음',y.total.toFixed(0));}
console.log('4 살피기');for(const m of[4,4.5,6,9,12,30])console.log(m,['day','week','both'].map(h=>{const z=FD.delay(m,h,2000);return h+' '+f(z.days)+(z.miss?'(못 '+(100*z.miss).toFixed(1)+'%)':'')}).join('  '));
console.log('헛경보/년',['day','week','both'].map(h=>h+' '+f(FD.falseYear(h,1000))).join(' '));
const A=[[1,999]],B=[[.1,7],[.3,7],[1,999]],mean=(S,b,w)=>{let l=0,st=0,fs=0;for(let s=1;s<=1000;s++){const z=FD.roll(S,b,w,s);l+=z.loss/1000;if(z.stop>=0){st+=z.stop+1;fs++}}return[l,fs?st/fs:0,fs/1000]};
console.log('5 넓히기 90일');for(const w of[10,30,100])for(const b of[0,1]){const x=mean(A,b,w),y=mean(B,b,w);console.log('손해',w,b?'잘못 배운':'멀쩡한','한번에',x.map(f).join('/'),'천천히',y.map(f).join('/'),'사람만',90*(100+w));}
const P={USER:{shadow:0,ask:0,limit:0,watch:'none',roll:'all'},fly:{shadow:14,ask:.1,limit:30,watch:'both',roll:'slow'},noWatch:{shadow:14,ask:.1,limit:30,watch:'none',roll:'slow'},watchOnly:{shadow:0,ask:.1,limit:0,watch:'both',roll:'all'},noLimit:{shadow:14,ask:.1,limit:0,watch:'both',roll:'slow'},timid:{shadow:60,ask:.5,limit:10,watch:'both',roll:'slow'}};
for(const k in P)console.log(k,['calm','bad','change'].map(y=>{const z=FD.years(P[k],y,100);return y+' '+z.loss.toFixed(0)+' 고침'+f(z.rep)}).join('  '));
console.log('사람만',365*110);
