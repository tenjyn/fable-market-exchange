const test=require("node:test"),assert=require("node:assert/strict");
const {SECURITIES,marketIndices}=require("../securities.js"),e=require("../economy.js");
const market=()=>SECURITIES.map(s=>({...s,basePrice:s.price,history:[s.price]}));
test("100 unique listings, 10 nonempty regions, seven sectors",()=>{
 const m=market();assert.equal(m.length,100);assert.equal(new Set(m.map(s=>s.code)).size,100);
 assert.equal(new Set(m.map(s=>s.region)).size,10);assert.equal(new Set(m.map(s=>s.sector)).size,7);
 assert.ok(m.every(s=>s.region&&s.price>0&&s.volatility>0));
 const indices=marketIndices(m);assert.equal(indices.length,11);assert.ok(indices.every(i=>i.points===100));
 assert.equal(indices[0].count,20);assert.equal(indices.slice(1).reduce((n,i)=>n+i.count,0),20);m[0].price*=2;assert.equal(marketIndices(m)[0].points,105);m.find(s=>!s.activeListing).price*=100;assert.equal(marketIndices(m)[0].points,105);
});
test("ordinary dispatches never reprice inactive catalog records",()=>{
 const m=market();assert.equal(e.dispatches.length,100);
 for(const event of e.dispatches){const clone=market(),affected=e.applyDispatch(clone,event);assert.ok(affected.every(c=>m.some(s=>s.code===c&&s.activeListing)));assert.ok(clone.every(s=>affected.includes(s.code)||s.price===m.find(x=>x.code===s.code).price));}
});
test("ten strategies preserve cash reserves on buys and differ in choices",()=>{
 const m=market(),state=e.restore(null,m),counts={};
 for(const name of e.names){const st=e.strategies[name],p=state.profiles[name];let seed=1;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 counts[name]=0;for(let i=0;i<100;i++){const order=e.chooseOrder(name,p,m,rng);if(st.sectors.includes(order.target.sector))counts[name]++;assert.ok(order.qty*order.target.price<=p.cash-e.openingCash*st.reserve+1e-8);assert.ok(order.qty<=st.maxOrder);}
 p.cash=e.openingCash*st.reserve;assert.equal(e.chooseOrder(name,p,m,()=>.5).qty,0);
 }
 assert.ok(new Set(Object.values(counts)).size>1);
});
test("old saved holdings remain valid after expansion",()=>{
 const m=market(),s=e.restore({turn:12,profiles:{[e.names[0]]:{cash:123,holdings:{WHT:2},history:["old"]}}},m);assert.equal(s.turn,12);assert.equal(s.profiles[e.names[0]].holdings.WHT,2);assert.equal(s.profiles[e.names[0]].cash,123);
});
