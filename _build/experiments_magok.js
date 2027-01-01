require('./rl.js');require('./magok.js');const P=p=>Object.assign({},MG.DEF,p);
const maj=(nm,p,busy,s,h,n=40)=>{let ok=0,m=0,mi=0,c=0,d={};for(let k=0;k<n;k++){const L=new MG.Learner(h,P(p),{busy,seed:k+1}).train(6000),R=MG.measure(L.route(s),h,busy);if(R.ok){ok++;m+=R.m;mi+=R.min;c+=R.crowd;d[R.m]=(d[R.m]||0)+1;}}const E=MG.measure(MG.exactRoute(MG.exact(h,P(p),busy),s,h,P(p),busy),h,busy);console.log(nm,'완료',ok+'/'+n,'거리',(m/ok).toFixed(0),'분',(mi/ok).toFixed(1),'혼잡',(c/ok).toFixed(1),JSON.stringify(d),'정답',E.ok,E.m,E.min.toFixed(1),E.crowd);};
const home=MG.homes;
home.forEach(h=>maj('평상시 정거장→'+h.n,{},false,MG.dock,h.i));
for(const c of [0,.1,.2,.3,.4,.5,.7,1]) maj('점심 혼잡감점 '+c,{crowd:c},true,MG.dock,home[2].i);
for(const d of [.1,.3,.5]) maj('거리먹이 '+d,{dist:d},true,MG.dock,home[2].i);
const t=Date.now();
for(const [nm,p] of [['시간만',{}],['혼잡 -0.5',{crowd:.5}],['혼잡 -1',{crowd:1}]]){const tb=MG.tables(P(p));for(const [r,o] of [[10,40],[3,40],[1,40],[10,120],[10,200],[5,120]]){const a=[1,2,3,4,5].map(s=>MG.day(tb,r,MG.orders(o,s)));const v=f=>(a.reduce((x,y)=>x+y[f],0)/5).toFixed(1);console.log(nm,'로봇',r,'주문',o,'완료',v('ok'),'출발~전달',v('lead'),'주문~전달',v('total'),'혼잡',v('crowd'),'km',v('km'),'신호',v('wait'),'40분초과',v('late'));}}
console.log(Date.now()-t,'ms');
