// Deterministic Phase V.E NPC-only production diagnostic. Run: node qa/industry.cjs [seed] [days] [difficulty]
const c=require('../commerce.js'),r=require('../market-rules.js'),s=require('../securities.js'),e=require('../economy.js');
const seed0=Number(process.argv[2]||20261217),days=Number(process.argv[3]||5000),mode=process.argv[4]||'standard';if(!Number.isSafeInteger(seed0)||seed0<0||!Number.isSafeInteger(days)||days<1||days>25000||!['relaxed','standard','hard'].includes(mode))throw Error('Usage: node qa/industry.cjs [seed] [days:1-25000] [relaxed|standard|hard]');let seed=seed0;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const market=s.activeListings(s.SECURITIES).map(x=>r.restore({...x,basePrice:x.price,history:[x.price]},null)),st=e.restore(null,market);st.commerce.campaign.mode=mode;e.ensureIssuers(st,market);const cash=()=>Math.round(Object.values(st.profiles).reduce((n,p)=>n+p.cash,0)*100)+e.clearing(st).reserveCents+e.issuerTotals(st).cash;const initial=cash();
let peakShare=0,peakHolding=0,peakHHI=0,minFloat=1;
const phases={},last={};
function sample(day,book){
 const rows=c.corporateReport(st,market),total=rows.reduce((v,x)=>v+Math.max(0,x.net),0);
 let hhi=0;
 for(const x of rows){
   const share=Math.max(0,x.net)/total;
   hhi+=share*share;peakShare=Math.max(peakShare,share);
   if(last[x.name]!==x.phase){phases[x.phase]=(phases[x.phase]||0)+1;last[x.name]=x.phase;}
   for(const [code,n] of Object.entries(st.profiles[x.name].holdings))peakHolding=Math.max(peakHolding,n/book[code].issued);
 }
 peakHHI=Math.max(peakHHI,hhi);
 for(const x of Object.values(book))minFloat=Math.min(minFloat,x.available/x.issued);
 if(day%1000===0){
   const copy=e.restore(JSON.parse(JSON.stringify(st)),market);
   if(!e.checkIssuers(copy,market)||JSON.stringify(copy.commerce.industry)!==JSON.stringify(st.commerce.industry)||!c.validLife(copy.profiles,day,e.names))throw Error('Restore failed '+day);
 }
}
let min=st.issuers.pool,initialSupply=e.supply(st,market);for(let day=1;day<=days;day++){const before=st.issuers.enterprise?.batches||0;e.turn(st,market,rng);e.settleAll(st,market,[],day);r.roll(market,day);for(const x of market){r.safety(x);x.history[x.history.length-1]=x.price;}min=Math.min(min,st.issuers.pool);const delta=(st.issuers.enterprise?.batches||0)-before,book=e.supply(st,market);sample(day,book);if(delta>2||Object.values(book).some(x=>x.available<0||x.held+x.available!==x.issued)||Object.keys(book).some(k=>book[k].issued!==initialSupply[k].issued))throw Error('Capacity or supply invariant '+day);if(cash()!==initial||!e.checkIssuers(st,market)||st.clearing.issuedCents!==0||!c.validIndustry(st.commerce.industry,day))throw Error('Invariant '+day);}
console.log(JSON.stringify({mode,days,seed0,peakShare,peakHolding,peakHHI,minFloat,phases,companies:c.corporateReport(st,market),closures:Object.values(st.commerce.industry).filter(x=>x.closedAt!==undefined).length,households:st.issuers.households.regions,minPool:min/100,industry:c.industryReport(st).map(x=>({id:x.id,key:x.key,owner:x.owner,level:x.level,staff:x.staff,batches:x.batches,lots:x.lots,share:x.share,hires:x.hires,dismissals:x.dismissals,expansions:x.expansions,skipped:x.skipped,reviews:x.reviews,net:(x.revenue-x.cost-x.tax-x.setup-x.wages)/100})),cash:initial/100,issued:st.clearing.issuedCents},null,2));


