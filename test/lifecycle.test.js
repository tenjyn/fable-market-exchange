const test=require('node:test'),assert=require('node:assert/strict');
const c=require('../commerce.js'),e=require('../economy.js'),r=require('../market-rules.js'),s=require('../securities.js'),saves=require('../save-manager.js');
const owner='Selden Grain Trust';
function fixture(){
 const m=s.activeListings(s.SECURITIES).map(x=>r.restore({...x,basePrice:x.price,history:[x.price]},null));
 const st=e.restore(null,m);e.ensureIssuers(st,m);
 const sum=()=>Math.round(Object.values(st.profiles).reduce((n,p)=>n+p.cash,0)*100)+e.clearing(st).reserveCents+e.issuerTotals(st).cash;
 const review=day=>{st.turn=day;c.reviewCompanies(st,m,{});};
 return {m,st,p:st.profiles[owner],sum,review};
}
for(const [cash,phase] of [[800,'Acquired'],[230,'Merged']])test('three stressed reviews resolve via '+phase+' without destroying proceeds',()=>{
 const {m,st,p,sum,review}=fixture();p.cash=cash;const start=sum();
 review(12);assert.equal(p.life.phase,'Restructuring');review(12);assert.equal(p.life.stress,1);
 review(24);review(36);assert.equal(p.life.phase,phase);assert.equal(p.status,'inactive');assert.equal(sum(),start);
 assert.equal(p.cash,phase==='Acquired'?cash:0);assert.ok(st.profiles[p.life.parent]);
 const copied=e.restore(JSON.parse(JSON.stringify(st)),m);assert.deepEqual(copied.profiles[owner].life,p.life);
 p.life.parent=owner;assert.throws(()=>e.restore(st,m),/corporate/);
 assert.throws(()=>saves.validate({format:'FMX-local',version:1,data:{fmxEconomyV2:st}},m.map(x=>x.code)),/corporate/);
});
test('wage creditor survives bankruptcy, funded rescue and paid reopening',()=>{
 const {m,st,p,sum,review}=fixture();st.turn=1;st.commerce.goods.CWM.inventory=60;c.industryStep(st,m);
 const mill=st.commerce.industry.mill;c.fundedStaff(mill,'mill','hire',p,st);p.cash=0;
 const start=sum();
 for(let day=12;day<=108;day+=12){
   st.turn=day;c.industryStep(st,m);review(day);
   if(day===36){assert.equal(p.life.phase,'Bankrupt');assert.ok(mill.workers.mill.arrears);assert.equal(mill.workers.mill.count,0);}
   if(day===96)assert.equal(p.status,'inactive');
   assert.equal(sum(),start);
 }
 assert.equal(p.life.restarts,1);assert.equal(mill.workers.mill.arrears,0);assert.ok(st.issuers.households.regions.Commonwealth.wages>0);
 review(120);assert.equal(mill.firms.length,0);
 for(const day of [121,169]){st.turn=day;st.commerce.goods.CWM.inventory=60;c.industryStep(st,m);assert.equal(mill.firms.length,day===121?0:1);}
 assert.equal(sum(),start);assert.ok(e.validIssuers(st.issuers));
});
test('merger transfers holdings and payroll, acquisition conserves seller consideration',()=>{
 const {m,st,p,sum}=fixture();st.turn=1;st.commerce.goods.CWM.inventory=60;c.industryStep(st,m);
 const mill=st.commerce.industry.mill;c.fundedStaff(mill,'mill','hire',p,st);
 p.holdings.WHT=5;const initial=sum(),target=e.names[0],buyer=e.names[1];st.profiles[buyer].cash+=30000;
 c.reorganize(st.profiles,m,'merge',owner,target,1);assert.equal(st.profiles[target].holdings.WHT,5);
 c.reorganize(st.profiles,m,'acquire',target,buyer,1);
 assert.equal(c.industryReport(st)[0].owner,buyer);assert.equal(st.profiles[buyer].holdings.WHT,5);
 const before=st.profiles[buyer].cash;st.turn=12;c.industryStep(st,m);assert.equal(st.profiles[buyer].cash,before-5.5);
 assert.equal(sum(),initial+3000000);
});
test('distress restricts orders to sales and allows recovery',()=>{
 const {m,st,p,review}=fixture();p.cash=100;p.holdings.WHT=30;
 st.turn=0;c.reviewCompanies(st,m,{halted:true});assert.equal(p.life,undefined);
 let sold=0;for(let day=1;day<=25;day++){
   const close=e.turn(st,m,()=>0.41,{halted:day<12,suspended:[]});if(day>=12&&day<24)for(const t of close.trades.filter(t=>t.name===owner)){assert.equal(t.action,'sell');sold++;}
   e.settleAll(st,m,[],day);r.roll(m,day);
 }
 assert.ok(sold>0);assert.equal(p.life.phase,'Operating');
});
