const test=require("node:test");
const assert=require("node:assert/strict");
const gm=require("../gm-events.js");
const market=()=>[{code:"WHT",price:100},{code:"OBL",price:200},{code:"FMR",price:100}];
const state=()=>({events:[],serial:0});
const config=(o={})=>({title:"Harvest shock",description:"Fictional event",codes:["WHT","FMR"],direction:"down",magnitude:20,pattern:"shock",duration:1,startTurn:2,visibility:"public",delay:0,...o});
test("scheduled shock affects only targets, once, at activation",()=>{
 const s=state(),m=market(),e=gm.create(s,config(),m,0);
 assert.equal(gm.apply(s,m,1).effects.length,0);
 const a=gm.apply(s,m,2);
 assert.deepEqual(m.map(x=>x.price),[80,200,80]);assert.equal(a.announcements.length,1);assert.equal(e.status,"completed");
 assert.equal(gm.apply(s,m,2).effects.length,0);assert.equal(gm.apply(s,m,3).announcements.length,0);
});
test("gradual compounds to cumulative impact",()=>{
 const s=state(),m=market();gm.create(s,config({direction:"up",magnitude:21,pattern:"gradual",duration:2}),m,0);
 gm.apply(s,m,2);assert.equal(m[0].price,110);gm.apply(s,m,3);assert.equal(m[0].price,121);
});
test("sustained pressure stops on cancellation, hidden event never announced",()=>{
 const s=state(),m=market(),e=gm.create(s,config({pattern:"sustained",duration:3,visibility:"hidden"}),m,0);
 assert.equal(gm.apply(s,m,2).announcements.length,0);assert.equal(m[0].price,80);
 gm.cancel(s,e.id,2);gm.apply(s,m,3);assert.equal(m[0].price,80);
});
test("delayed announcement survives completion and persisted ledger",()=>{
 const s=state(),m=market();gm.create(s,config({visibility:"delayed",delay:2}),m,0);
 assert.equal(gm.apply(s,m,2).announcements.length,0);
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 gm.write(storage,s);const r=gm.read(storage);assert.equal(gm.apply(r,m,3).announcements.length,0);
 assert.equal(gm.apply(r,m,4).announcements.length,1);assert.equal(m[0].price,80);
});
test("volatility and validation, preview is nonmutating",()=>{
 const s=state(),m=market(),c=config({direction:"volatile"});
 assert.deepEqual(gm.preview(c,m,0)[0],{code:"WHT",current:100,low:80,high:120});
 assert.equal(m[0].price,100);gm.create(s,c,m,0);gm.apply(s,m,2,()=>0);assert.equal(m[0].price,80);
 assert.throws(()=>gm.create(s,config({codes:["BAD"]}),m,0));assert.throws(()=>gm.create(s,config({startTurn:0}),m,0));
 assert.throws(()=>gm.create(s,config({magnitude:91}),m,0));
});
