// Provisional lot-based economy; routes are economic links, not surveyed geography.
const FMXCommerce=(()=>{
 const money=n=>Math.round(n*100)/100;
 const routes=[
 ["Commonwealth","Grand Duchy of Harm’s Way","Infrastructure",24],["Commonwealth","Sandust Republic","Grain",18],["Frog Kingdoms","Commonwealth","Grain",14],["Seldenia","Evergolds and Silvershaes","Commerce",20],["Leviathan Waste","Grand Duchy of Harm’s Way","Infrastructure",16],["Thirty Thousand Baronies","Quella","Mining",12],["Quella","Quellia","Commerce",10],["Evergolds and Silvershaes","Sandust Republic","Commerce",15],["Quellia","Evergolds and Silvershaes","Magical",10]
 ].map(([from,to,sector,capacity],i)=>({id:"R"+(i+1),from,to,sector,capacity}));
 function restore(m,raw){const goods={};for(const s of m.filter(x=>["Grain","Mining","Commerce","Magical","Infrastructure"].includes(x.sector))){const v=raw?.goods?.[s.code];goods[s.code]={inventory:Number.isFinite(v?.inventory)?Math.max(0,Math.min(10000,v.inventory)):100,production:Number.isFinite(v?.production)?Math.max(0,Math.min(100,v.production)):12,consumption:Number.isFinite(v?.consumption)?Math.max(0,Math.min(100,v.consumption)):12};}return {goods,shipments:Array.isArray(raw?.shipments)?raw.shipments.slice(-30):[],routeState:Object.fromEntries(routes.map(r=>[r.id,raw?.routeState?.[r.id]===false?false:true]))};}
 function step(state,m,rng=Math.random){
  for(const g of Object.values(state.goods))g.inventory=Math.min(10000,Math.max(0,g.inventory+Math.round(g.production*(.8+.4*rng()))-Math.round(g.consumption*(.8+.4*rng()))));
  state.shipments=[];
  for(const r of routes){if(!state.routeState[r.id])continue;const a=m.find(s=>s.region===r.from&&s.sector===r.sector&&state.goods[s.code]),b=m.find(s=>s.region===r.to&&s.sector===r.sector&&state.goods[s.code]);if(!a||!b)continue;const x=state.goods[a.code],y=state.goods[b.code],qty=Math.floor(Math.max(0,Math.min(r.capacity,x.inventory-100,100-y.inventory)));if(qty){x.inventory-=qty;y.inventory+=qty;state.shipments.push({route:r.id,from:a.code,to:b.code,qty});}}
  for(const s of m){const g=state.goods[s.code];if(!g)continue;s.supply=Math.max(25,Math.min(250,g.inventory));s.demand=Math.max(25,Math.min(250,(s.demand||100)*.8+g.consumption/12*20));}
 }
 function bank(raw){return {debt:Number.isFinite(raw?.debt)&&raw.debt>=0?money(raw.debt):0,lastTurn:Number.isSafeInteger(raw?.lastTurn)&&raw.lastTurn>=0?raw.lastTurn:0};}
 function borrow(a,amount,turn){if(!Number.isSafeInteger(amount)||amount<1||a.bank.debt+amount>1000)throw Error("Loan must be whole Marks, within the ₥1,000 credit limit.");a.cash=money(a.cash+amount);a.bank.debt=money(a.bank.debt+amount);a.bank.lastTurn=Math.max(a.bank.lastTurn,turn);}
 function repay(a,amount){if(!Number.isFinite(amount)||amount<=0||amount>a.cash||amount>a.bank.debt||money(amount)!==amount)throw Error("Invalid repayment.");a.cash=money(a.cash-amount);a.bank.debt=money(a.bank.debt-amount);}
 function interest(a,turn){if(turn<=a.bank.lastTurn)return 0;const periods=Math.floor(turn/12)-Math.floor(a.bank.lastTurn/12),old=a.bank.debt;for(let i=0;i<Math.min(periods,10000)&&a.bank.debt<1e12;i++)a.bank.debt=money(a.bank.debt*1.02);a.bank.lastTurn=turn;return money(a.bank.debt-old);}
 function reorganize(profiles,market,action,source,target,turn){
  const a=Object.hasOwn(profiles,source)?profiles[source]:null,b=Object.hasOwn(profiles,target)?profiles[target]:null;if(!a||a.status==="inactive")throw Error("Institution unavailable.");
  const value=money(a.cash+market.reduce((n,s)=>n+(a.holdings[s.code]||0)*s.price,0));
  if(action==="bankrupt"){if(value>1000)throw Error("Bankruptcy requires equity at or below ₥1,000.");a.status="inactive";a.history.push("[Turn "+turn+"] Bankruptcy; residual assets frozen.");return;}
  if(!["merge","acquire"].includes(action)||!b||a===b||b.status==="inactive")throw Error("Choose two distinct active institutions.");
  if(action==="acquire"){if(b.cash<value)throw Error("Acquirer cannot fund purchase.");b.cash=money(b.cash-value);a.history.push("[Turn "+turn+"] Acquisition consideration "+value+" paid to exiting owners.");}
  b.cash=money(b.cash+a.cash);for(const [code,qty] of Object.entries(a.holdings))b.holdings[code]=(b.holdings[code]||0)+qty;
  a.cash=0;a.holdings={};a.status="inactive";a.history.push("[Turn "+turn+"] "+action+" into "+target);b.history.push("[Turn "+turn+"] "+action+" of "+source);a.history=a.history.slice(-50);b.history=b.history.slice(-50);
 }
 return {routes,restore,step,bank,borrow,repay,interest,reorganize};
})();if(typeof module!=="undefined")module.exports=FMXCommerce;
