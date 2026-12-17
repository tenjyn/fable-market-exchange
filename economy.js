// Standalone, deterministic-testable economy rules. All headlines are fictional demo scenarios.
const FMXEconomy = (() => {
  const names = [
    "Royal Frog Bank", "TLBN: Respectable Moneylenders", "Oswald Bank",
    "Moth Syndicate", "Selden Grain Trust", "Glimmer Consortium",
    "Crestvale Estates", "Ironbrace Ventures", "Bushai Maritime Credit",
    "Magisterial Reserves of Lockhede"
  ];
  const openingCash = 20000;
  const strategies = Object.fromEntries(names.map((name,i)=>[name, [{"label":"Prudent lender","sectors":["Finance","Infrastructure"],"regions":["Frog Kingdoms"],"style":"defensive","reserve":0.35,"maxOrder":6},{"label":"Contrarian moneylender","sectors":["Finance","Commerce"],"regions":[],"style":"contrarian","reserve":0.22,"maxOrder":12},{"label":"Ducal bond specialist","sectors":["Infrastructure","Finance"],"regions":["Grand Duchy of Harm’s Way"],"style":"defensive","reserve":0.3,"maxOrder":8},{"label":"Speculative momentum trader","sectors":["Magical","Mining"],"regions":[],"style":"momentum","reserve":0.08,"maxOrder":18},{"label":"Agricultural specialist","sectors":["Grain"],"regions":["Seldenia","Commonwealth"],"style":"value","reserve":0.18,"maxOrder":15},{"label":"Magical growth investor","sectors":["Magical"],"regions":[],"style":"momentum","reserve":0.12,"maxOrder":16},{"label":"Property and infrastructure investor","sectors":["Infrastructure","Commerce"],"regions":["Grand Duchy of Harm’s Way","Commonwealth"],"style":"value","reserve":0.25,"maxOrder":10},{"label":"Industrial opportunist","sectors":["Mining","Infrastructure"],"regions":["Thirty Thousand Baronies","Leviathan Waste"],"style":"contrarian","reserve":0.15,"maxOrder":14},{"label":"Maritime trade specialist","sectors":["Maritime","Commerce"],"regions":["Evergolds and Silvershaes","Sandust Republic"],"style":"momentum","reserve":0.18,"maxOrder":12},{"label":"Conservative reserve manager","sectors":["Finance","Infrastructure"],"regions":[],"style":"defensive","reserve":0.5,"maxOrder":5}][i]]));
  const dispatches = [
    {title:"Commonwealth harvest outlook improves", detail:"A favorable crop forecast increases expected supply.", sector:"Grain", factor:0.94},
    {title:"Road repairs commissioned in the Thirty Thousand Baronies",detail:"New transport orders raise infrastructure demand.",sector:"Infrastructure",factor:1.07},
    {title:"Alchemical suppliers report a shortage",detail:"Scarcer reagents raise magical commodity prices.",sector:"Magical",factor:1.09},
    {title:"Caravan traffic delayed in the Sandust Republic",detail:"Delayed spice shipments tighten supply.",codes:["SPC"],factor:1.12},
    {title:"Oswald credit conditions tighten",detail:"Higher funding costs weigh on bond prices.",codes:["OBL","BRK","IRN"],factor:0.93},
    {title:"Luxury demand softens in the Evergolds",detail:"Merchants lower bids for prestige goods.",codes:["FMR","PRL","DRG"],factor:0.92},
    {"title":"Commonwealth grain reserves released","detail":"Extra supply lowers staple prices.","codes":["WHT","BNS","CWM"],"factor":0.93},
    {"title":"Commonwealth warehouse expansion","detail":"Storage demand improves warehouse receipts.","codes":["CWC","CWP"],"factor":1.08},
    {"title":"Commonwealth cloth orders surge","detail":"Textile and hemp merchants report new orders.","codes":["CWT","HMP"],"factor":1.09},
    {"title":"Ducal shipyard contracts awarded","detail":"Shipbuilding and transit demand rises.","codes":["HWS","HWT"],"factor":1.12},
    {"title":"Ducal lending standards tighten","detail":"Commercial credit reprices.","codes":["HWC","OBL"],"factor":0.94},
    {"title":"Harm’s Way building materials scarce","detail":"Mortgage and transit costs weigh on credit.","codes":["GHM","HWT"],"factor":0.92},
    {"title":"Baronial guild fair opens","detail":"Guild merchants report brisk business.","codes":["BRG","BRC"],"factor":1.09},
    {"title":"Baronial toll dispute","detail":"Road and security contracts face delays.","codes":["BRK","BRM"],"factor":0.91},
    {"title":"Copper discovery reported","detail":"Increased copper supply lowers receipts.","codes":["BRC"],"factor":0.87},
    {"title":"Sandust date harvest expands","detail":"Increased date supply softens prices.","codes":["SDT"],"factor":0.91},
    {"title":"Sandust convoy shortage","detail":"Freight and water provision demand rises.","codes":["SDF","SDW"],"factor":1.13},
    {"title":"Sandust salt route restored","detail":"Freight disruption eases; salt rail receipts improve.","codes":["SRL","SDF"],"factor":1.07},
    {"title":"Quellan iron output expands","detail":"Larger metal supply pressures iron prices.","codes":["QLI"],"factor":0.92},
    {"title":"Quellan workshop orders rise","detail":"Toolmaking enjoys increased demand.","codes":["QLT"],"factor":1.1},
    {"title":"Quellan credit confidence weakens","detail":"Treasury notes face selling pressure.","codes":["QLB"],"factor":0.9},
    {"title":"Quellian artisans win orders","detail":"Artificer and glass workshops receive commissions.","codes":["QIA","QIG"],"factor":1.12},
    {"title":"Quellian glass surplus","detail":"Excess glass inventories depress prices.","codes":["QIG"],"factor":0.89},
    {"title":"Quellian treasury demand improves","detail":"Credit markets favor treasury notes.","codes":["QIB"],"factor":1.07},
    {"title":"Evergold freight demand rises","detail":"Maritime freight receipts improve.","codes":["EGS"],"factor":1.11},
    {"title":"Luxury vintages glut","detail":"Merchants reduce bids for luxury stocks.","codes":["EGV","PRL"],"factor":0.91},
    {"title":"Silvershae silver shipment delayed","detail":"Delayed deliveries tighten silver supply.","codes":["SST"],"factor":1.13},
    {"title":"Frog Kingdom rice surplus","detail":"Wetland harvest exceeds forecasts.","codes":["FGR"],"factor":0.91},
    {"title":"Royal Frog credit expansion","detail":"Bank notes enjoy increased demand.","codes":["FGC"],"factor":1.08},
    {"title":"Reed supply interrupted","detail":"Reed and living lumber buyers bid higher.","codes":["FGH","LLF"],"factor":1.1},
    {"title":"Seldenian paper orders surge","detail":"Demand for paper and manufactured goods rises.","codes":["SLP","SLM"],"factor":1.1},
    {"title":"Seldenian works postponed","detail":"Infrastructure credit demand weakens.","codes":["SLB"],"factor":0.93},
    {"title":"Leviathan mineral assay surprises","detail":"Speculators bid up concession rights.","codes":["LWR","LWC"],"factor":1.18},
    {"title":"Leviathan convoy disruptions","detail":"Equipment and logistics supplies become scarce.","codes":["LWM","LWS"],"factor":1.15},
    {"title":"Leviathan ore glut","detail":"New ore inventories reduce receipts.","codes":["LWI"],"factor":0.87},
    {"title":"Leviathan concession uncertainty","detail":"Risk perceptions depress concession notes.","codes":["LWR"],"factor":0.82},
    {"title":"Magical reagent bottleneck","detail":"Reagent shortages raise input prices.","codes":["ALC","SLK"],"factor":1.12},
    {"title":"Livestock market surplus","detail":"Cattle contracts face supply pressure.","codes":["CNT"],"factor":0.92},
    {"title":"Rail maintenance demand rises","detail":"Rail financing and toolworks attract bids.","codes":["IRN","QLT"],"factor":1.08},
    {"title":"Treasure-backed note skepticism","detail":"Speculation about reserves reduces demand.","codes":["DRG"],"factor":0.85},
    {"title":"Maritime insurance costs increase","detail":"Freight margins are squeezed.","sector":"Maritime","factor":0.93},
    {"title":"Commercial lending optimism","detail":"Financial instruments attract new bids.","sector":"Finance","factor":1.06},
    {"title":"Mining equipment supply improves","detail":"Mining investment sentiment rises.","sector":"Mining","factor":1.06},
    {"title":"Merchant confidence improves","detail":"Commerce shares gain demand.","sector":"Commerce","factor":1.05},
    {"title":"Commonwealth market closures","detail":"Regional demand and receipts weaken.","region":"Commonwealth","factor":0.95},
    {"title":"Leviathan exploration enthusiasm","detail":"Speculative investment spreads across the Waste.","region":"Leviathan Waste","factor":1.09}
  ];
  const rules=typeof module!=='undefined'?require('./market-rules.js'):(typeof FMXRules!=='undefined'?FMXRules:null);
  const commerce=typeof module!=='undefined'?require('./commerce.js'):(typeof FMXCommerce!=='undefined'?FMXCommerce:null);
  const regionalDesks=["Commonwealth","Grand Duchy of Harm’s Way","Thirty Thousand Baronies","Sandust Republic","Quella","Quellia","Evergolds and Silvershaes","Frog Kingdoms","Seldenia"];
  const patterns=[["warehouse receipts rise","Regional buyers replenish inventories.",1.04],["credit outlook deteriorates","Merchants reduce exposure as credit tightens.",.94],["unexpected commercial orders","New orders strengthen regional demand.",1.08],["insurance premiums rise","Higher operating costs weaken valuations.",.96],["merchant confidence returns","Improved sentiment attracts investment.",1.06],["distribution delays reported","Delivery uncertainty weakens commercial confidence.",.92]];
  for(const region of regionalDesks)for(const [title,detail,factor] of patterns)dispatches.push({title:region+" — "+title,detail,region,factor});
  const money = n => Math.round(n * 100) / 100;
  const validCash = n => Number.isFinite(n) && n >= 0;
  const fresh = () => ({cash:openingCash, holdings:{}, history:[]});
  function restore(raw, securities) {
    const state = {turn:0, profiles:{}};
    if(commerce)state.commerce=commerce.restore(securities,raw?.commerce);
    state.history=commerce?commerce.restoreHistory(raw?.history):[];
    if(raw?.dailyClock)state.dailyClock=raw.dailyClock;
    if(raw?.issueCaps)state.issueCaps={...raw.issueCaps};
    if(raw?.clearing)state.clearing={...raw.clearing};
    state.turn = Number.isSafeInteger(raw?.turn) && raw.turn >= 0 && raw.turn < Number.MAX_SAFE_INTEGER - 1 ? raw.turn : 0;
    for (const name of names) {
      const old = raw?.profiles?.[name];
      const p = fresh();
      if (validCash(old?.cash)) p.cash = money(old.cash);
      for (const s of securities) {
        const units = old?.holdings?.[s.code];
        if (Number.isSafeInteger(units) && units > 0) p.holdings[s.code] = units;
      }
      if (Array.isArray(old?.history)) p.history = old.history.filter(e => typeof e === "string").slice(-50);
      if(Number.isSafeInteger(old?.lastIncomeTurn))p.lastIncomeTurn=old.lastIncomeTurn;
      if(old?.status==='inactive')p.status='inactive';
      state.profiles[name] = p;
    }
    return state;
  }
  function read(storage,securities) {
    try { return restore(typeof window!=="undefined"&&window.FMXShared?window.FMXShared.economy:JSON.parse(storage.getItem("fmxEconomyV2")), securities); }
    catch { return restore(null,securities); }
  }
  function write(storage,state) {
    // Page-local campaign objects may predate initial migration. Never overwrite persisted caps.
    let prior;try{prior=JSON.parse(storage.getItem("fmxEconomyV2"));}catch{}
    if(prior?.issueCaps)state.issueCaps={...(state.issueCaps||{}),...prior.issueCaps};
    if(prior?.clearing&&!state.clearing)state.clearing={...prior.clearing};
    storage.setItem("fmxEconomyV2",JSON.stringify(state));
  }
  function equity(profile,securities) {
    return money(securities.reduce((total,s) => total + (profile.holdings[s.code] || 0)*s.price,profile.cash));
  }
  // Exchange stock is derived, never a second mutable ledger. Supply includes every account,
  // including inactive institutions with outstanding positions. External accounts use either
  // numeric holdings (server/sample) or {units,avgCost} holdings (local).
  function ownedUnits(holdings,code){const h=holdings?.[code],n=typeof h==="number"?h:h?.units;return Number.isSafeInteger(n)&&n>0?n:0;}
  function totals(state,securities,external=[]){
    const books=[...Object.values(state.profiles||{}).map(p=>p.holdings),...external];
    return Object.fromEntries(securities.filter(s=>s.activeListing!==false&&Number.isSafeInteger(s.issuedUnits)&&s.issuedUnits>0).map(s=>{const held=books.reduce((n,b)=>n+ownedUnits(b,s.code),0);if(!Number.isSafeInteger(held))throw Error("Outstanding units exceed safe range.");return [s.code,held];}));
  }
  function ensureSupply(state,securities,external=[]){
    const held=totals(state,securities,external);let changed=false;
    if(!state.issueCaps)state.issueCaps={};
    for(const s of securities){if(!Object.hasOwn(held,s.code))continue;const cap=state.issueCaps[s.code];
      if(cap===undefined){state.issueCaps[s.code]=Math.max(s.issuedUnits,held[s.code]);changed=true;}
      else if(!Number.isSafeInteger(cap)||cap<s.issuedUnits||cap<held[s.code])throw Error("Invalid finite supply ledger for "+s.code+". Preserve the save and inspect holdings.");
    }return changed;
  }
  function supply(state,securities,external=[]){
    ensureSupply(state,securities,external);const held=totals(state,securities,external);
    return Object.fromEntries(Object.entries(held).map(([code,n])=>[code,{issued:state.issueCaps[code],held:n,available:state.issueCaps[code]-n}]));
  }
  function viewSupply(state,securities,holdings={}){
    if(typeof window!=="undefined"&&window.FMXShared)return window.FMXShared.supply||{};
    return supply(state,securities,[holdings]);
  }
  function npcCapacity(profile,s,book){
    if(!book)return Infinity;
    // NPCs may not exhaust the final 5% of the issue, or own more than 25% each.
    return Math.max(0,Math.min(book.available-Math.ceil(book.issued*.05),Math.floor(book.issued*.25)-ownedUnits(profile.holdings,s.code)));
  }
  function trade(profile,security,action,requested,available=Infinity) {
    if (!Number.isSafeInteger(requested) || requested < 1 || !Number.isFinite(security.price) || security.price <= 0) return 0;
    const owned = profile.holdings[security.code] || 0;
    const qty = Math.min(requested, action === "buy" ? Math.min(available,Math.floor((profile.cash + 1e-9)/security.price)) : action === "sell" ? owned : 0);
    if (qty < 1) return 0;
    const cost = money(qty * security.price);
    if (action === "buy" && cost > profile.cash) return 0;
    profile.cash = money(profile.cash + (action === "buy" ? -cost : cost));
    const left = owned + (action === "buy" ? qty : -qty);
    if (left) profile.holdings[security.code] = left;
    else delete profile.holdings[security.code];
    return qty;
  }
  // Phase 1 monetary boundary: exchange and security-income clearing. Integer cents.
  // Banking, commercial fiscal accounts and issuer profitability remain a separate subsystem.
  const OPENING_CLEARING_CENTS=50000000, NPC_OPPORTUNITIES=4;
  const clearingFields=["openingCents","reserveCents","buyCents","sellCents","dividendCents","couponCents","redemptionCents","issuedCents","tradeCount","units","npcOpportunities","npcTrades","day","dayTrades","dayUnits","dayTurnoverCents"];
  function validClearing(l){
    return !!l&&typeof l==="object"&&!Array.isArray(l)&&l.version===1&&clearingFields.every(k=>Number.isSafeInteger(l[k])&&l[k]>=0)&&l.openingCents===OPENING_CLEARING_CENTS&&l.reserveCents===l.openingCents+l.buyCents+l.issuedCents-l.sellCents-l.dividendCents-l.couponCents-l.redemptionCents&&l.npcTrades<=l.npcOpportunities&&l.npcTrades<=l.tradeCount;
  }
  function ensureClearing(state){
    if(state.clearing===undefined){state.clearing={version:1,...Object.fromEntries(clearingFields.map(k=>[k,0])),openingCents:OPENING_CLEARING_CENTS,reserveCents:OPENING_CLEARING_CENTS,day:state.turn};return true;}
    if(!validClearing(state.clearing))throw Error("Invalid exchange clearing ledger. Preserve your save and inspect accounting.");
    return false;
  }
  function clearing(state){ensureClearing(state);return state.clearing;}
  function cents(n){const c=Math.round(n*100);if(!Number.isSafeInteger(c)||c<0)throw Error("Cash transfer exceeds safe range.");return c;}
  function resetDay(l,day){if(l.day!==day){l.day=day;l.dayTrades=0;l.dayUnits=0;l.dayTurnoverCents=0;}}
  function recordTrade(state,security,action,qty,npc=false){
    if(!Number.isSafeInteger(qty)||qty<1||!["buy","sell"].includes(action))throw Error("Invalid clearing trade.");
    const l=clearing(state),n=cents(security.price*qty);resetDay(l,state.turn);
    if(action==="sell"&&n>l.reserveCents)throw Error("Exchange cash reserve cannot fund this sale.");
    if(action==="buy"){l.buyCents+=n;l.reserveCents+=n;}else{l.sellCents+=n;l.reserveCents-=n;}
    l.tradeCount++;l.units+=qty;l.dayTrades++;l.dayUnits+=qty;l.dayTurnoverCents+=n;if(npc)l.npcTrades++;
    if(!validClearing(l))throw Error("Exchange clearing invariant failed.");
  }
  function exchangeTrade(state,profile,security,action,requested,available=Infinity,npc=false){
    const l=clearing(state),limit=action==="sell"?Math.floor(l.reserveCents/Math.max(1,cents(security.price))):available;
    const qty=trade(profile,security,action,Math.min(requested,limit),available);
    if(qty)recordTrade(state,security,action,qty,npc);return qty;
  }
  function settleIncome(state,account,market,turn){
    const l=clearing(state),rows=rules.settle(account,market,turn);
    for(const row of rows){const n=cents(row.amount),key=row.type+"Cents";if(!["dividendCents","couponCents","redemptionCents"].includes(key))throw Error("Unknown security payment.");
      // Explicit transitional clearing issuance protects existing obligations. No silent cash creation.
      const shortfall=Math.max(0,n-l.reserveCents);l.issuedCents+=shortfall;l.reserveCents+=shortfall;l[key]+=n;l.reserveCents-=n;
    }
    if(!validClearing(l))throw Error("Income clearing invariant failed.");return rows;
  }
  function applyDispatch(securities,event) {
    const affected = securities.filter(s => s.activeListing!==false && (event.codes ? event.codes.includes(s.code) : event.region ? s.region === event.region : s.sector === event.sector));
    for (const s of affected) s.price = Math.max(1,money(s.price*event.factor));
    return affected.map(s=>s.code);
  }
  function chooseOrder(name,p,securities,rng=Math.random,book={}){
    const st=strategies[name];
    const change=s=>{const h=s.history||[];return h.length>1?s.price/h[Math.max(0,h.length-6)]-1:0;};
    const weight=s=>{
      let w=1+(st.sectors.includes(s.sector)?4:0)+(st.regions.includes(s.region)?3:0);
      if(st.style==="defensive")w*=1/(1+20*s.volatility);
      if(st.style==="momentum")w*=Math.max(.2,1+6*change(s));
      if(st.style==="contrarian"||st.style==="value")w*=Math.max(.2,1-6*change(s));
      return w;
    };
    const wealth=equity(p,securities),reserve=Math.max(openingCash*st.reserve,wealth*st.reserve);
    const buyable=securities.filter(s=>s.activeListing!==false&&npcCapacity(p,s,book[s.code])>0&&s.price<=Math.max(0,p.cash-reserve));
    const owned=securities.filter(s=>(p.holdings[s.code]||0)>0);
    const exposure=wealth>0?Math.max(0,1-p.cash/wealth):0,targetExposure=1-st.reserve;
    const sellChance=Math.max(.12,Math.min(.85,(st.style==="momentum"?.25:st.style==="contrarian"?.45:.35)+(exposure-targetExposure)*.6));
    const sell=owned.length>0&&(!buyable.length||rng()<sellChance);
    const candidates=sell?owned:buyable;
    if(!candidates.length)return {target:securities[0],action:"buy",qty:0};
    const weights=candidates.map(s=>{const relative=s.basePrice?s.price/s.basePrice:1,share=wealth>0?(p.holdings[s.code]||0)*s.price/wealth:0,overweight=Math.max(0,share-.12);return sell?Math.max(.1,(1/weight(s))*(1+8*overweight+Math.max(0,relative-1)*3)):weight(s)*Math.max(.15,1-4*overweight)*Math.max(.35,Math.min(1.8,2-relative));});
    let draw=rng()*weights.reduce((a,b)=>a+b,0),target=candidates.at(-1);
    for(let i=0;i<candidates.length;i++){draw-=weights[i];if(draw<0){target=candidates[i];break;}}
    const qty=Math.min(1+Math.floor(rng()*st.maxOrder),sell?p.holdings[target.code]:Math.min(npcCapacity(p,target,book[target.code]),Math.floor(Math.max(0,p.cash-reserve)/target.price)));
    return {target,action:sell?"sell":"buy",qty};
  }
  function turn(state,securities,rng=Math.random,controls={halted:false,suspended:[]},external=[]){
    supply(state,securities,external);const ledger=clearing(state);state.turn++;resetDay(ledger,state.turn);
    if(commerce&&state.commerce)commerce.step(state.commerce,securities,rng);
    const cfg=commerce?commerce.setting(state.commerce?.campaign?.mode):{vol:1,interval:6};
    const active=names.filter(n=>state.profiles[n].status!=='inactive');
    const candidates=active.slice(),trades=[],net={};
    const tradable=securities.filter(s=>active.length&&!controls.halted&&!controls.suspended.includes(s.code));
    for(let i=0;i<NPC_OPPORTUNITIES&&candidates.length&&tradable.length;i++){
      const name=candidates.splice(Math.min(candidates.length-1,Math.floor(rng()*candidates.length)),1)[0],p=state.profiles[name];
      const book=supply(state,securities,external),{target,action,qty:requested}=chooseOrder(name,p,tradable,rng,book);
      ledger.npcOpportunities++;const price=target.price,qty=exchangeTrade(state,p,target,action,requested,npcCapacity(p,target,book[target.code]),true);
      if(!qty)continue;
      trades.push({name,target:target.code,action,qty,price});net[target.code]=(net[target.code]||0)+(action==="buy"?qty:-qty);
      if(rules&&target.activeListing!==false)rules.pressure(target,qty,action);
    }
    const after=supply(state,securities,external);
    for(const s of securities) {
      if(s.activeListing===false)continue; // preserve legacy liquidation reference; no active market repricing
      const drift = rules?rules.dailyShock(s.volatility,rng,cfg.vol):(rng()*2-1)*Math.sqrt(3)*s.volatility*cfg.vol;
      const pressure=Math.max(-.015,Math.min(.015,(net[s.code]||0)/4000));
      // Scarcity shifts the valuation anchor (maximum 20% premium), not the price upward every close.
      const scarce=after[s.code],scarcity=scarce?.issued?Math.max(0,1-2*scarce.available/scarce.issued)*.2:0;
      s.price = rules?rules.stabilize(s,drift+pressure+rules.fundamentals(s,rng),scarcity):Math.max(1,money(s.price*(1+drift+pressure)));
    }
    let dispatch = null;
    if (state.turn % cfg.interval === 0) {
      const eligible=dispatches.filter(event=>securities.some(s=>s.activeListing!==false&&(event.codes?event.codes.includes(s.code):event.region?s.region===event.region:s.sector===event.sector)));
      if(eligible.length){const event=eligible[Math.floor(rng()*eligible.length)];dispatch={...event,affected:applyDispatch(securities,event)};}
    }
    for (const s of securities) {
      if(rules)rules.safety(s);
      s.history.push(s.price);
      if(s.history.length>1441) s.history.shift();
    }
    return {...(trades[0]||{name:null,target:null,action:null,qty:0,price:null}),trades,dispatch};
  }
  return {names,openingCash,dispatches,strategies,chooseOrder,restore,read,write,equity,trade,applyDispatch,turn,ensureSupply,supply,viewSupply,npcCapacity,ownedUnits,clearing,ensureClearing,validClearing,recordTrade,exchangeTrade,settleIncome,NPC_OPPORTUNITIES};
})();
if (typeof module !== "undefined") module.exports = FMXEconomy;
