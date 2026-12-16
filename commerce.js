// Provisional lot-based economy; routes are economic links, not surveyed geography.
const FMXCommerce=(()=>{
 const money=n=>Math.round(n*100)/100;
 const routes=[
 ["Commonwealth","Grand Duchy of Harm’s Way","Infrastructure",24],["Commonwealth","Sandust Republic","Grain",18],["Frog Kingdoms","Commonwealth","Grain",14],["Seldenia","Evergolds and Silvershaes","Commerce",20],["Leviathan Waste","Grand Duchy of Harm’s Way","Infrastructure",16],["Thirty Thousand Baronies","Quella","Mining",12],["Quella","Quellia","Commerce",10],["Evergolds and Silvershaes","Sandust Republic","Commerce",15],["Quellia","Evergolds and Silvershaes","Magical",10]
 ].map(([from,to,sector,capacity],i)=>({id:"R"+(i+1),from,to,sector,capacity}));
 const recipes=[
 {id:"mill",name:"Milling house",inputs:{WHT:2},output:"CWM",lots:3,cost:120,fee:8},
 {id:"textile",name:"Textile workshop",inputs:{HMP:2},output:"CWT",lots:3,cost:160,fee:10},
 {id:"metal",name:"Toolworks",inputs:{LWI:1,QLI:1},output:"QLT",lots:3,cost:180,fee:12},
 {id:"artificer",name:"Artificer workshop",inputs:{ALC:1,QIG:1},output:"QIA",lots:2,cost:220,fee:15},
 {id:"construction",name:"Construction supplier",inputs:{QLT:1,CWT:1},output:"HWT",lots:3,cost:200,fee:12},
 {id:"warehouse",name:"Packing and distribution house",inputs:{CWM:1,CWT:1},output:"CWC",lots:3,cost:180,fee:10}
 ];
 const difficulty={relaxed:{vol:.65,interval:9,fee:.75,loan:.015,deposit:.006},standard:{vol:1,interval:6,fee:1,loan:.02,deposit:.008},hard:{vol:1.35,interval:4,fee:1.5,loan:.03,deposit:.01}};
 const desks=[{id:"frog",name:"Royal Frog Bank",loan:.018,deposit:.006},{id:"oswald",name:"Oswald Bank",loan:.022,deposit:.009},{id:"tlbn",name:"TLBN: Respectable Moneylenders",loan:.03,deposit:.012}];
 const finite=(n,fallback=0,max=1e9)=>Number.isFinite(n)&&n>=0&&n<=max?n:fallback;
 function localCampaign(raw){return {mode:Object.hasOwn(difficulty,raw?.mode)?raw.mode:"standard",firms:recipes.filter(r=>Array.isArray(raw?.firms)&&raw.firms.includes(r.id)).map(r=>r.id),lastProduction:Number.isSafeInteger(raw?.lastProduction)&&raw.lastProduction>=0?raw.lastProduction:-1,accounts:Object.fromEntries(desks.map(d=>{const a=raw?.accounts?.[d.id];return [d.id,{cash:finite(a?.cash,5000),debt:finite(a?.debt),deposit:finite(a?.deposit)}]})),lastBankTurn:Number.isSafeInteger(raw?.lastBankTurn)&&raw.lastBankTurn>=0?raw.lastBankTurn:0};}
 function setting(mode){return Object.hasOwn(difficulty,mode)?difficulty[mode]:difficulty.standard;}
 function manufacturing(goods){const records=[];for(const r of recipes){const out=goods[r.output];if(!out||Object.entries(r.inputs).some(([c,n])=>!goods[c]||goods[c].inventory<n)||out.inventory+r.lots>10000)continue;for(const [c,n] of Object.entries(r.inputs))goods[c].inventory-=n;out.inventory+=r.lots;records.push(r.id);}return records;}
 function openFirm(c,id,a){const r=recipes.find(x=>x.id===id);if(!r||c.firms.includes(id))throw Error("Choose a new workshop.");const cost=money(r.cost*setting(c.mode).fee);if(a.cash<cost)throw Error("Insufficient cash for setup.");a.cash=money(a.cash-cost);c.firms.push(id);return cost;}
 function lotPrice(s){return money(s.price/20);}
 function operate(c,id,a,goods,market,turn){const r=recipes.find(x=>x.id===id);if(!r||!c.firms.includes(id))throw Error("Workshop not owned.");if(c.lastProduction===turn)throw Error("One commercial batch per market turn.");const out=goods[r.output],quote=market.find(s=>s.code===r.output);if(!out||!quote||out.inventory+r.lots>10000||Object.entries(r.inputs).some(([code,n])=>!goods[code]||goods[code].inventory<n||!market.some(s=>s.code===code)))throw Error("Inputs unavailable or output warehouse full.");const cost=money(Object.entries(r.inputs).reduce((sum,[code,n])=>sum+lotPrice(market.find(s=>s.code===code))*n,0)+r.fee*setting(c.mode).fee);if(a.cash<cost)throw Error("Insufficient working capital.");const revenue=money(lotPrice(quote)*r.lots);for(const [code,n] of Object.entries(r.inputs))goods[code].inventory-=n;out.inventory+=r.lots;a.cash=money(a.cash-cost+revenue);c.lastProduction=turn;return {cost,revenue,profit:money(revenue-cost)};}
 function bankDesk(c,id,a,action,amount){const b=c.accounts[id];if(!desks.some(d=>d.id===id)||!b||!Number.isFinite(amount)||amount<=0||amount>1e6||money(amount)!==amount)throw Error("Invalid banking request.");if(action==="deposit"){if(a.cash<amount)throw Error("Insufficient cash.");a.cash-=amount;b.cash+=amount;b.deposit+=amount;}else if(action==="withdraw"){if(b.deposit<amount||b.cash<amount)throw Error("Insufficient deposit or bank liquidity.");a.cash+=amount;b.cash-=amount;b.deposit-=amount;}else if(action==="loan"){if(b.debt+amount>1000||b.cash<amount)throw Error("Desk credit or liquidity limit.");a.cash+=amount;b.cash-=amount;b.debt+=amount;}else if(action==="repayment"){if(b.debt<amount||a.cash<amount)throw Error("Repayment exceeds debt or cash.");a.cash-=amount;b.cash+=amount;b.debt-=amount;}else throw Error("Unknown action.");a.cash=money(a.cash);for(const k of ["cash","debt","deposit"])b[k]=money(b[k]);}
 function bankTick(c,turn){if(turn<=c.lastBankTurn)return;const periods=Math.min(1000,Math.floor(turn/12)-Math.floor(c.lastBankTurn/12)),d=setting(c.mode);for(const desk of desks){const b=c.accounts[desk.id];for(let i=0;i<periods;i++){b.debt=money(Math.min(1e9,b.debt*(1+desk.loan*d.loan/.02)));b.deposit=money(Math.min(1e9,b.deposit*(1+desk.deposit*d.deposit/.008)));}}c.lastBankTurn=turn;}
 function readClaims(storage){try{return netClaims(localCampaign(JSON.parse(storage.getItem("fmxEconomyV2")||"null")?.commerce?.campaign));}catch{return 0;}}
 function netClaims(c){return money(Object.values(c.accounts).reduce((n,b)=>n+b.deposit-b.debt,0));}
 function restore(m,raw){const goods={};for(const s of m.filter(x=>["Grain","Mining","Commerce","Magical","Infrastructure"].includes(x.sector))){const v=raw?.goods?.[s.code];goods[s.code]={inventory:Number.isFinite(v?.inventory)?Math.max(0,Math.min(10000,v.inventory)):100,production:recipes.some(r=>r.output===s.code)?0:Number.isFinite(v?.production)?Math.max(0,Math.min(100,v.production)):12,consumption:Number.isFinite(v?.consumption)?Math.max(0,Math.min(100,v.consumption)):12};}return {goods,campaign:localCampaign(raw?.campaign),shipments:Array.isArray(raw?.shipments)?raw.shipments.slice(-30):[],routeState:Object.fromEntries(routes.map(r=>[r.id,raw?.routeState?.[r.id]===false?false:true]))};}
 function step(state,m,rng=Math.random){
  for(const g of Object.values(state.goods))g.inventory=Math.min(10000,Math.max(0,g.inventory+Math.round(g.production*(.8+.4*rng()))-Math.round(g.consumption*(.8+.4*rng()))));
  state.manufacturing=manufacturing(state.goods);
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
 return {routes,recipes,desks,difficulty,setting,localCampaign,manufacturing,openFirm,operate,bankDesk,bankTick,netClaims,readClaims,lotPrice,restore,step,bank,borrow,repay,interest,reorganize};
})();if(typeof module!=="undefined")module.exports=FMXCommerce;
