const test=require("node:test");
const assert=require("node:assert/strict");
const economy=require("../economy.js");
const market=()=>[{code:"WHT",sector:"Grain",price:120,volatility:.03,history:[120]},{code:"OBL",sector:"Infrastructure",price:200,volatility:.02,history:[200]},{code:"FMR",sector:"Magical",price:350,volatility:.08,history:[350]}];
test("institution trades preserve equity at unchanged quotes and enforce constraints",()=>{
  const m=market(),p=economy.restore(null,m).profiles[economy.names[0]];
  assert.equal(economy.trade(p,m[0],"buy",2),2);
  assert.equal(p.cash,19760);
  assert.equal(economy.equity(p,m),20000);
  assert.equal(economy.trade(p,m[0],"sell",5),2);
  assert.equal(p.cash,20000);assert.equal(p.holdings.WHT,undefined);
  assert.equal(economy.trade(p,m[0],"sell",1),0);
  p.cash=100;assert.equal(economy.trade(p,m[0],"buy",1),0);
});
test("economy state round-trips with zero cash, holdings and turn",()=>{
  const m=market(),s=economy.restore(null,m);s.turn=5;s.profiles[economy.names[0]].cash=0;s.profiles[economy.names[0]].holdings.WHT=3;
  const store=new Map(),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
  economy.write(storage,s);assert.deepEqual(economy.read(storage,m),s);
});
test("dispatch changes only targeted sector",()=>{
  const m=market(),event=economy.dispatches[0];
  assert.deepEqual(economy.applyDispatch(m,event),["WHT"]);
  assert.equal(m[0].price,112.8);assert.equal(m[1].price,200);assert.equal(m[2].price,350);
});
test("sixth turn produces dispatch and price history equals quote",()=>{
  const m=market(),s=economy.restore(null,m);s.turn=5;
  const result=economy.turn(s,m,()=>0.01);
  assert.equal(s.turn,6);assert.ok(result.dispatch);
  for(const security of m)assert.equal(security.history.at(-1),security.price);
});
test("long simulation keeps nonnegative ledgers and bounded price history",()=>{
  const m=market(),s=economy.restore(null,m);
  let seed=42;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<1500;i++){economy.turn(s,m,rng);economy.settleAll(s,m);}
  for(const p of Object.values(s.profiles)){assert.ok(p.cash>=0);for(const units of Object.values(p.holdings))assert.ok(units>0&&Number.isInteger(units));}
  for(const security of m){assert.ok(security.price>=1&&Number.isFinite(security.price));assert.equal(security.history.length,1441);}
});
