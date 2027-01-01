// 1부 3차원 연결편 숫자. node experiments_honey.js
require('./rl.js');const HB=require('./honey.js'),K=c=>Object.entries(c).filter(z=>z[1]>0).map(z=>z[0]+' '+z[1].toFixed(2)).join('  ');
const why=p=>{const P=HB.solve(p).path,F=new HB.Fly(p);return F.kind(P)+' '+(P.length-1)};
console.log('EP.10 그대로',K(HB.many({},{},200)),'| 계산',why({}),'출발 V',HB.solve({}).V[0].toFixed(3));
{let s=0,w=0,n=0;for(let i=1;i<=5;i++){const F=new HB.Fly({},{seed:i,eps:1});for(let k=0;k<200;k++){const P=F.run(false,1);s+=P.length-1;w+=F.kind(P)==='web';n++}}console.log('무작위',(s/n).toFixed(1),(w/n).toFixed(3))}
{const A=[];for(let i=1;i<=200;i++){const F=new HB.Fly({},{seed:i*7919}).train(600);for(let k=19;k<600;k++){let c=0;for(let j=0;j<20;j++)c+=F.end[k-j]==='honey';if(c>=18){A.push(k+1);break}}}console.log('90% 넘김',(A.reduce((x,y)=>x+y)/A.length).toFixed(0),A.length)}
console.log('걸음 페널티');for(const c of[0,.01,.03,.05,.08,.1,.12,.14,.16,.2])console.log(c,K(HB.many({step:-c},{},100)),'| 계산',why({step:-c}));
console.log('거미줄 페널티 0');for(const c of[.01,.03,.05])console.log(c,K(HB.many({web:0,step:-c},{},100)),'| 계산',why({web:0,step:-c}));
console.log('가까워지는 상');for(const n of[.02,.05,.08,.1,.12,.14,.16,.2,.3])console.log(n,K(HB.many({near:n},{},100)),'| 계산',why({near:n}),'| 되돌리는 벌까지',K(HB.many({near:n,far:-n},{},100)));
console.log('작은 꿀');for(const r of[.05,.1,.2,.3,.34,.4,.6])for(const q of[0,.5,1])console.log(r,'기대',q,K(HB.many({small:r},{q0:q},100)),'| 계산',why({small:r}));
