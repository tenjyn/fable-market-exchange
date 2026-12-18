const test=require('node:test'),assert=require('node:assert/strict');
const c=require('../commerce.js'),e=require('../economy.js'),r=require('../market-rules.js'),s=require('../securities.js'),saves=require('../save-manager.js');
function fixture(){
 const m=s.activeListings(s.SECURITIES).map(x=>r.restore({...x,basePrice:x.price,history:[x.price]},null));
 const st=e.restore(null,m);e.ensureIssuers(st,m);
 return {m,st,a:st.profiles['Selden Grain Trust'],cc:st.commerce.campaign};
}
test('regional recruitment is shared and wage payments increase household funds',()=>{
 const {m,st,a,cc}=fixture(),opening=a.cash*100+e.issuerTotals(st).cash;
 for(const id of ['mill','textile'])c.fundedFirm(cc,id,a,st,'found');
 for(let i=0;i<7;i++)c.fundedStaff(cc,i<4?'mill':'textile','hire',a,st);
 const row=st.issuers.households.regions.Commonwealth;
 assert.equal(row.cash,0);assert.equal(c.laborAvailable(st,'warehouse'),0);
 assert.throws(()=>c.fundedStaff(cc,'textile','hire',a,st),/regional/);
 c.fundedPayroll(cc,a,12,st);assert.equal(row.wages,4200);assert.equal(row.cash,4200);
 c.fundedFirm(cc,'mill',a,st,'winddown');assert.equal(row.recruits,4);
 assert.equal(Math.round(a.cash*100)+e.issuerTotals(st).cash,opening);
 assert.ok(e.validIssuers(st.issuers));
});
test('households consume real stock once, respect controls, and require purchasing power',()=>{
 for(const scenario of ['normal','halted','suspended','poor']){
   const {st,m}=fixture(),before=st.commerce.goods.CWT.inventory;
   if(scenario==='poor')st.issuers.pool=2500000;
   st.turn=3;st.issuers.settledThrough=2;const controls={halted:scenario==='halted',suspended:scenario==='suspended'?['CWT']:[]};
   if(scenario==='normal'){const cc=st.commerce.campaign,a=st.profiles['Moth Syndicate'];c.fundedFirm(cc,'mill',a,st,'found');c.fundedStaff(cc,'mill','hire',a,st);c.fundedPayroll(cc,a,48,st);}
   const cash=e.issuerTotals(st).cash;
   c.consumerStep(st,m,controls);const snapshot=JSON.stringify(st);
   c.consumerStep(st,m,controls);assert.equal(JSON.stringify(st),snapshot);
   assert.equal(e.issuerTotals(st).cash,cash);
   if(scenario!=='normal')assert.equal(st.commerce.goods.CWT.inventory,before);
   if(scenario==='poor')assert.ok(Object.values(st.issuers.households.regions).some(x=>x.unmet));
   if(scenario==='normal')assert.ok(st.commerce.goods.CWT.inventory<before);if(scenario==='normal')assert.ok(Object.values(st.issuers.households.regions).some(x=>x.lots));
 }
});
test('legacy migration, daily settlement, household save round trip and tamper rejection',()=>{
 const {st,m}=fixture();assert.equal(st.issuers.households,undefined);
 for(let i=1;i<=72;i++){e.turn(st,m,()=>.5);e.settleAll(st,m,[],i);r.roll(m,i);}
 const raw=JSON.parse(JSON.stringify(st)),copy=e.restore(raw,m);
 assert.deepEqual(copy.issuers.households,st.issuers.households);
 const data={format:'FMX-local',version:1,data:{fmxEconomyV2:copy}};
 assert.doesNotThrow(()=>saves.validate(data,m.map(x=>x.code)));
 copy.issuers.households.regions.Commonwealth.cash++;
 assert.throws(()=>saves.validate(data,m.map(x=>x.code)),/issuer/);
});
