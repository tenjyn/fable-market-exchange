const test=require('node:test'),assert=require('node:assert/strict'),{SECURITIES,activeListings}=require('../securities.js'),e=require('../economy.js'),r=require('../market-rules.js'),saves=require('../save-manager.js');
const market=()=>activeListings(SECURITIES).map(s=>r.restore({...s,basePrice:s.price,history:[s.price]},null));
const cash=(st,external=[])=>Math.round([...Object.values(st.profiles),...external].reduce((n,p)=>n+p.cash,0)*100)+e.clearing(st).reserveCents+e.issuerTotals(st).cash;
test('bond purchase, sale, coupon and maturity transfer conserved funds',()=>{const m=market(),st=e.restore(null,m),a={cash:1000,holdings:{}},b=m.find(s=>s.code==='OBL');st.turn=119;e.ensureIssuers(st,m,[a.holdings]);const initial=cash(st,[a]);const i=st.issuers.rows.OBL;assert.equal(e.exchangeTrade(st,a,b,'buy',3,1500),3);assert.equal(i.principal,60000);assert.equal(i.coupon,3*i.couponPerUnitCents);assert.equal(e.exchangeTrade(st,a,b,'sell',1,1500),1);assert.equal(i.principal,40000);assert.equal(i.coupon,2*i.couponPerUnitCents);assert.equal(cash(st,[a]),initial);st.turn++;const p=e.settleAll(st,m,[{id:'a',account:a}]).a;assert.deepEqual(p.map(x=>x.type),['coupon','redemption']);assert.equal(a.cash,r.money(1000-3*(r.executionPrice(b,'buy')+.73)+(r.executionPrice(b,'sell')+.73)+400+p[0].amount));assert.equal(i.principal,0);assert.equal(i.coupon,0);assert.equal(cash(st,[a]),initial);assert.deepEqual(e.settleAll(st,m,[{id:'a',account:a}]).a,[]);});
test('share payout cannot exceed nominal rate or realized profits; fair across accounts',()=>{const m=market(),st=e.restore(null,m),a={cash:0,holdings:{CWT:1}},b={cash:0,holdings:{CWT:2}};st.turn=11;e.ensureIssuers(st,m,[a.holdings,b.holdings]);const x=st.issuers.rows.CWT,initial=cash(st,[a,b]);st.turn++;const rows=e.settleAll(st,m,[{id:'a',account:a},{id:'b',account:b}]);assert.ok(x.dividends<=Math.max(0,x.revenue-x.expense));assert.equal(b.cash,2*a.cash);assert.equal(cash(st,[a,b]),initial);assert.ok(a.cash<=1.12);});
test('buying a bond cannot exceed issuer coupon funding or exchange discount liquidity',()=>{const m=market(),st=e.restore(null,m),p=st.profiles[e.names[0]],b=m.find(s=>s.code==='OBL');e.ensureIssuers(st,m);const x=st.issuers.rows.OBL;x.expense=x.cash;st.issuers.pool+=x.cash;x.cash=0;assert.ok(e.validIssuers(st.issuers));assert.equal(e.tradeCapacity(st,b,'buy'),0);assert.equal(e.exchangeTrade(st,p,b,'buy',1,1500),0);});
test('issuer reserve save export validates and rejects corrupted principal',()=>{const m=market(),st=e.restore(null,m),p={marks:123,portfolio:{OBL:{units:4,avgCost:170}},tradeHistory:[]};e.ensureIssuers(st,m,[p.portfolio]);const x={format:'FMX-local',version:1,data:{fablePortfolio:p,fmxEconomyV2:st}};assert.doesNotThrow(()=>saves.validate(x,m.map(s=>s.code)));st.issuers.rows.OBL.principal--;assert.throws(()=>saves.validate(x,m.map(s=>s.code)),/issuer reserves/);});

test('later operating losses do not invalidate previously funded distributions',()=>{const m=market(),st=e.restore(null,m),a={cash:0,holdings:{CWT:2}};st.turn=11;e.ensureIssuers(st,m,[a.holdings]);st.turn=12;e.settleAll(st,m,[{id:'a',account:a}]);const x=st.issuers.rows.CWT;assert.ok(x.dividends>0);const loss=Math.min(x.cash,x.revenue+100);x.expense+=loss;x.cash-=loss;st.issuers.pool+=loss;assert.ok(x.revenue-x.expense<x.dividends);assert.ok(e.validIssuers(st.issuers));});

test('accrual follows the funded coupon on both sides and resets only after settlement',()=>{
 const m=market(),st=e.restore(null,m),bond=m.find(x=>x.code==='OBL'),a={cash:1000,holdings:{}};
 st.turn=11;e.ensureIssuers(st,m,[a.holdings]);const row=st.issuers.rows.OBL;
 row.couponPerUnitCents=240;
 const start=cash(st,[a]);assert.equal(e.accrued(st,bond),2.20);
 for(const side of ['buy','sell'])assert.equal(e.quote(st,bond,side),r.money(r.executionPrice(bond,side)+2.20));
 st.turn=12;assert.equal(e.accrued(st,bond),2.20);
 const charge=e.quote(st,bond,'buy');assert.equal(e.exchangeTrade(st,a,bond,'buy',1),1);
 assert.equal(a.cash,r.money(1000-charge));assert.equal(st.clearing.frictionCents,Math.round((r.executionPrice(bond,'buy')-bond.price)*100));
 e.settleAll(st,m,[{id:'a',account:a}]);assert.equal(e.accrued(st,bond),0);
 assert.equal(a.cash,r.money(1000-charge+2.40));assert.equal(cash(st,[a]),start);
 assert.equal(e.accrued(st,m.find(x=>x.code==='WHT')),0);
});
