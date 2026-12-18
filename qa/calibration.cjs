// Deterministic Phase V.A diagnostic. Run: node qa/calibration.cjs [days] [seedCount]
const c=require('../commerce.js'),r=require('../market-rules.js'),s=require('../securities.js'),e=require('../economy.js');
const rngFor=initial=>{let seed=initial;return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};};
const seeds=[20261217,914231,71231,424242,17031,64071,5501,90231,35129,78231,8041,1201,9973,1123,713,8057,19231,4301,5819,1709];
function run(seed,mode='standard',days=1000,stress=false){
 const market=s.activeListings(s.SECURITIES).map(x=>r.restore({...x,basePrice:x.price,history:[x.price]},null)),st=e.restore(null,market);st.commerce.campaign.mode=mode;
 const traders=['Moth Syndicate','Ironbrace Ventures','Magisterial Reserves of Lockhede'].map((name,i)=>({id:'trader'+i,name,account:{cash:20000,holdings:{}},rng:rngFor(seed+82517),peak:20000,drawdown:0,coupons:0,trades:0}));
 const firms=c.recipes.map(x=>({id:x.id,account:{cash:1000,holdings:{}},campaign:c.localCampaign({mode}),positive:0,negative:0,skipped:0,net:0}));
 const agents=[...traders,...firms.map(x=>({id:'firm:'+x.id,account:x.account}))],books=agents.map(a=>a.account.holdings),rand=rngFor(seed);
 e.ensureIssuers(st,market,books);const cash=()=>Math.round((Object.values(st.profiles).reduce((n,p)=>n+p.cash,0)+agents.reduce((n,a)=>n+a.account.cash,0))*100)+e.clearing(st).reserveCents+e.issuerTotals(st).cash;
 const opening=cash();for(const f of firms)c.fundedFirm(f.campaign,f.id,f.account,st,'found');
 let minPool=st.issuers.pool;
 for(let day=1;day<=days;day++){
  e.turn(st,market,rand,undefined,books);const rec=e.settleAll(st,market,agents,day);r.roll(market,day);for(const x of market){r.safety(x);x.history[x.history.length-1]=x.price;}
  for(const a of (day%2?traders:[...traders].reverse())){for(const x of rec[a.id])if(x.type==='coupon')a.coupons+=x.amount;
   const book=e.supply(st,market,books),eligible=market.filter(x=>e.tradeCapacity(st,x,'buy')>0||a.account.holdings[x.code]>0),o=e.chooseOrder(a.name,a.account,eligible,a.rng,book);
   if(o.qty>0){const q=e.exchangeTrade(st,a.account,o.target,o.action,o.qty,e.npcCapacity(a.account,o.target,book[o.target.code]));if(q){a.trades++;r.pressure(o.target,q,o.action);}}
  }
  // Rotate one independent workshop order per close, so all six compete for the same goods.
  for(const f of (stress?firms:[firms[(day-1)%firms.length]])){const recipe=c.recipes.find(x=>x.id===f.id),q=c.fundedEstimate(f.campaign,f.id,market,st),g=st.commerce.goods;
  if(q.funded&&f.account.cash>=q.cost&&g[recipe.output].inventory+q.lots<=10000&&Object.entries(recipe.inputs).every(([k,n])=>g[k].inventory>=n*q.level)){
   const result=c.fundedOperate(f.campaign,f.id,f.account,st,market);f[result.net>0?'positive':'negative']++;f.net+=result.net;
  }else f.skipped++;}
  for(const a of traders){const v=e.equity(a.account,market);a.peak=Math.max(a.peak,v);a.drawdown=Math.max(a.drawdown,1-v/a.peak);}
  minPool=Math.min(minPool,st.issuers.pool);
  if(cash()!==opening||!e.checkIssuers(st,market,books)||Object.values(e.supply(st,market,books)).some(x=>x.held+x.available!==x.issued||x.available<0)||st.clearing.issuedCents!==0)throw Error('Invariant failed: '+seed+' '+mode+' day '+day);
 }
 return {seed,mode,days,stress,traders:traders.map(a=>({name:a.name,returnPct:(e.equity(a.account,market)/20000-1)*100,drawdown:a.drawdown*100,coupons:a.coupons,trades:a.trades})),firms:firms.map(f=>({id:f.id,positive:f.positive,negative:f.negative,skipped:f.skipped,net:f.net,finalCash:f.account.cash})),friction:(st.clearing.frictionCents||0)/100,minPool:minPool/100,issued:st.clearing.issuedCents/100};
}
module.exports={run,seeds};
if(require.main===module){const days=Number(process.argv[2]||1000),count=Number(process.argv[3]||5);if(!Number.isSafeInteger(days)||days<1||days>25000||!Number.isSafeInteger(count)||count<1||count>seeds.length)throw Error('Invalid days or seed count');for(const mode of ['relaxed','standard','hard'])for(const seed of seeds.slice(0,count))console.log('CALIBRATION '+JSON.stringify(run(seed,mode,days,process.argv.includes('--stress'))));}
