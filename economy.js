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
  function validateProfiles(raw) {
    if(raw===null||raw===undefined)return;
    if(!raw||typeof raw!=="object"||Array.isArray(raw)||!Number.isSafeInteger(raw.turn)||raw.turn<0||raw.turn>=Number.MAX_SAFE_INTEGER-1||!raw.profiles||typeof raw.profiles!=="object"||Array.isArray(raw.profiles))throw Error("Invalid economy ledger.");
    for(const [name,p] of Object.entries(raw.profiles)){
      if(!names.includes(name)||!p||!validCash(p.cash)||!p.holdings||typeof p.holdings!=="object"||Array.isArray(p.holdings)||Object.values(p.holdings).some(n=>!Number.isSafeInteger(n)||n<0)||!Array.isArray(p.history)||p.history.some(x=>typeof x!=="string"))throw Error("Invalid institutional account: "+name);
    }
    if((raw.issueCaps||raw.issuers||raw.clearing)&&names.some(n=>!Object.hasOwn(raw.profiles,n)))throw Error("Missing institutional account.");
  }
  function restore(raw, securities) {
    validateProfiles(raw);
    const state = {turn:0, profiles:{}};
    if(commerce)state.commerce=commerce.restore(securities,raw?.commerce);
    state.history=commerce?commerce.restoreHistory(raw?.history):[];
    if(raw?.dailyClock)state.dailyClock=raw.dailyClock;
    if(raw?.issueCaps)state.issueCaps={...raw.issueCaps};
    if(raw?.clearing)state.clearing={...raw.clearing};
    if(raw?.issuers!==undefined)state.issuers=structuredClone(raw.issuers);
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
      if(old?.life!==undefined)p.life=structuredClone(old.life);state.profiles[name] = p;
    }
    if(commerce&&!commerce.validLife(state.profiles,state.turn,names))throw Error("Invalid corporate history.");
    return state;
  }
  function read(storage,securities) {
    try { if(typeof window!=="undefined"&&window.FMXShared)return restore(window.FMXShared.economy,securities);const raw=storage.getItem("fmxEconomyV2"),parsed=JSON.parse(raw??null);if(raw!=null&&parsed===null)throw Error("Invalid null economy ledger.");return restore(parsed,securities); }
    catch(e) { if(typeof FMXSaveTxn!=="undefined"&&!(typeof window!=="undefined"&&window.FMXShared))FMXSaveTxn.failRecovery(e);throw e; }
  }
  function write(storage,state) {
    // Page-local campaign objects may predate initial migration. Never overwrite persisted caps.
    let prior=JSON.parse(storage.getItem("fmxEconomyV2")??null);
    if(prior?.issueCaps)state.issueCaps={...(state.issueCaps||{}),...prior.issueCaps};
    if(prior?.clearing&&!state.clearing)state.clearing={...prior.clearing};
    if(prior?.issuers&&!state.issuers)state.issuers=structuredClone(prior.issuers);
    storage.setItem("fmxEconomyV2",JSON.stringify(state));
  }
  function equity(profile,securities,state) {
    return money(securities.reduce((total,s) => total + (profile.holdings[s.code] || 0)*(s.price+(state?accrued(state,s):0)),profile.cash));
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
    return !!l&&typeof l==="object"&&!Array.isArray(l)&&l.version===1&&clearingFields.every(k=>Number.isSafeInteger(l[k])&&l[k]>=0)&&l.openingCents===OPENING_CLEARING_CENTS&&['principalInCents','principalOutCents','commercialTransferCents','frictionCents'].every(k=>Number.isSafeInteger(l[k]??0)&&(l[k]??0)>=0)&&l.reserveCents===l.openingCents+l.buyCents+l.issuedCents-l.sellCents-l.dividendCents-l.couponCents-l.redemptionCents-(l.principalInCents??0)+(l.principalOutCents??0)-(l.commercialTransferCents??0)&&l.npcTrades<=l.npcOpportunities&&l.npcTrades<=l.tradeCount;
  }
  function ensureClearing(state){
    if(state.clearing===undefined){state.clearing={version:1,...Object.fromEntries(clearingFields.map(k=>[k,0])),openingCents:OPENING_CLEARING_CENTS,reserveCents:OPENING_CLEARING_CENTS,day:state.turn};return true;}
    if(!validClearing(state.clearing))throw Error("Invalid exchange clearing ledger. Preserve your save and inspect accounting.");
    return false;
  }
  function clearing(state){ensureClearing(state);return state.clearing;}
  function cents(n){const c=Math.round(n*100);if(!Number.isSafeInteger(c)||c<0)throw Error("Cash transfer exceeds safe range.");return c;}
  function resetDay(l,day){if(l.day!==day){l.day=day;l.dayTrades=0;l.dayUnits=0;l.dayTurnoverCents=0;}}
  // Phase 2: segregated issuer operating cash and fully funded bond obligations.
  // Every transfer is denominated in integer cents. No recurring monetary issuance.
  const COMMERCIAL_OPENING=50000000;
  const issuerFields=["faceCents","couponPerUnitCents","openingCash","openingPrincipal","openingCoupon","cash","principal","coupon","revenue","expense","dividends","coupons","redemptions","principalIn","principalOut","couponIn","couponOut"];
  const periodsLeft=day=>10-Math.floor((day%120)/12);
  function allBooks(state,external=[]){return [...Object.values(state.profiles||{}).map(p=>p.holdings),...external];}
  function outstanding(state,code,external=[]){return allBooks(state,external).reduce((n,b)=>n+ownedUnits(b,code),0);}
  function validIssuers(v){
    if(!v||v.version!==1||!Number.isSafeInteger(v.settledThrough)||v.settledThrough<0||v.openingPool!==COMMERCIAL_OPENING||!['exchangeReceipts','npcExpenses'].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0)||!Number.isSafeInteger(v.pool)||v.pool<0||!v.rows||typeof v.rows!=="object"||Array.isArray(v.rows))return false;
    let revenue=0,expense=0;
    for(const [code,x] of Object.entries(v.rows)){
      if(!/^[A-Z0-9]{2,5}$/.test(code)||!x||!["bond","share"].includes(x.kind)||!issuerFields.every(k=>Number.isSafeInteger(x[k])&&x[k]>=0)||!Number.isSafeInteger(x.reinvested??0)||(x.reinvested??0)<0||(x.reinvested??0)>x.expense||x.faceCents<1||x.couponPerUnitCents<1)return false;
      if(x.cash!==x.openingCash+x.revenue-x.expense-x.dividends-x.couponIn+x.couponOut||x.principal!==x.openingPrincipal+x.principalIn-x.principalOut-x.redemptions||x.coupon!==x.openingCoupon+x.couponIn-x.couponOut-x.coupons)return false;
      if(x.kind==="share"&&[x.principal,x.coupon,x.openingPrincipal,x.openingCoupon,x.principalIn,x.principalOut,x.couponIn,x.couponOut,x.redemptions,x.coupons].some(Boolean))return false;
      if(x.kind==="bond"&&x.dividends)return false;
      revenue+=x.revenue;expense+=x.expense;
    }
    if(!commerce.validHouseholds(v)||v.regional!==undefined&&!commerce.validRegional(v.regional)||v.enterprise!==undefined&&!commerce.validEnterprise(v.enterprise))return false;const regional=commerce.regionalTotals(v.regional),enterprise=v.enterprise;return Number.isSafeInteger(revenue)&&Number.isSafeInteger(expense)&&v.pool===v.openingPool+v.exchangeReceipts+v.npcExpenses-revenue+expense-(regional?.gross||0)+(regional?.issuer||0)+(regional?.recycled||0)+(enterprise?.poolIn||0)-(enterprise?.poolOut||0)+(enterprise?.publicSpent||0)-commerce.householdCash(v);
  }
  function ensureIssuers(state,market,external=[]){
    if(state.issuers!==undefined){if(!validIssuers(state.issuers))throw Error("Invalid issuer ledger. Preserve your save and inspect accounting.");return false;}
    const rows={};
    for(const s of market){const t=rules.terms(s);if(!t.rate)continue;const held=outstanding(state,s.code,external),face=cents(s.basePrice||s.price),coupon=cents(rules.money((s.basePrice||s.price)*t.rate)),active=s.activeListing!==false;
      const openingCash=active||held?Math.max(500000,Math.round(face*(s.issuedUnits||held||1000)*.08)):0,openingPrincipal=t.term?held*face:0,openingCoupon=t.term?held*coupon*periodsLeft(state.turn):0;
      rows[s.code]={kind:t.kind,...Object.fromEntries(issuerFields.map(k=>[k,0])),faceCents:face,couponPerUnitCents:coupon,openingCash,openingPrincipal,openingCoupon,cash:openingCash,principal:openingPrincipal,coupon:openingCoupon};
    }
    state.issuers={version:1,settledThrough:state.turn,openingPool:COMMERCIAL_OPENING,pool:COMMERCIAL_OPENING,exchangeReceipts:0,npcExpenses:0,rows};
    if(!validIssuers(state.issuers))throw Error("Issuer capitalization exceeds safe range.");return true;
  }
  function checkIssuers(state,market,external=[]){
    const v=state.issuers;if(!validIssuers(v)||v.settledThrough>state.turn||v.exchangeReceipts!==(state.clearing?.commercialTransferCents??0)||v.regional&&v.regional.through!==v.settledThrough)return false;
    for(const s of market){const t=rules.terms(s),x=v.rows[s.code];if(!t.rate){if(x)return false;continue;}if(!x||x.kind!==t.kind||s.basePrice&&x.faceCents!==cents(s.basePrice))return false;
      if(t.term){const held=outstanding(state,s.code,external);if(x.principal!==held*x.faceCents||x.coupon!==held*x.couponPerUnitCents*periodsLeft(v.settledThrough))return false;}
    }
    return Object.keys(v.rows).every(code=>market.some(s=>s.code===code&&rules.terms(s).rate));
  }
  function issuerTotals(state){const v=state.issuers;if(!v)return null;const rows=Object.values(v.rows),sum=k=>rows.reduce((n,x)=>n+x[k],0);return {opening:v.openingPool+sum("openingCash")+sum("openingPrincipal")+sum("openingCoupon"),pool:v.pool,exchangeReceipts:v.exchangeReceipts,npcExpenses:v.npcExpenses,reinvested:rows.reduce((n,x)=>n+(x.reinvested||0),0),revenue:sum("revenue"),operating:sum("cash"),principal:sum("principal"),couponReserve:sum("coupon"),dividends:sum("dividends"),coupons:sum("coupons"),redemptions:sum("redemptions"),regional:commerce.regionalTotals(v.regional),enterprise:commerce.enterpriseTotals(v.enterprise),cash:commerce.householdCash(v)+v.pool+sum("cash")+sum("principal")+sum("coupon")+(commerce.regionalTotals(v.regional)?.cash||0)+(commerce.enterpriseTotals(v.enterprise)?.cash||0)};}
  // Orders clear before the next coupon settlement. Keep accrual out of spread revenue.
  function accrued(state,s){
    const t=rules.terms(s);if(!t.term)return 0;
    const v=state.issuers,unit=v?.rows[s.code]?.couponPerUnitCents??cents(rules.money((s.basePrice||s.price)*t.rate));
    return Math.round(unit*((v?.settledThrough??state.turn)%t.interval)/t.interval)/100;
  }
  function quote(state,s,side){return rules.money(rules.executionPrice(s,side)+accrued(state,s));}
  function tradeCapacity(state,s,action){
    const l=clearing(state),x=state.issuers?.rows[s.code],price=cents(quote(state,s,action));
    if(rules.terms(s).term&&!x)throw Error("Bond issuer reserves have not been initialized.");
    if(x?.kind==="bond"){const face=x.faceCents,coupon=x.couponPerUnitCents*periodsLeft(state.issuers.settledThrough),gap=action==="buy"?face-price:price-face,liquidity=gap>0?Math.floor(l.reserveCents/gap):Infinity;
      return action==="buy"?Math.min(liquidity,Math.floor(x.cash/coupon)):Math.min(liquidity,Math.floor(x.principal/face),Math.floor(x.coupon/coupon));}
    return action==="sell"?Math.floor(l.reserveCents/Math.max(1,price)):Infinity;
  }
  function recordTrade(state,security,action,qty,npc=false){
    if(!Number.isSafeInteger(qty)||qty<1||!["buy","sell"].includes(action)||qty>tradeCapacity(state,security,action))throw Error("Exchange or issuer reserves cannot fund this order.");
    const l=clearing(state),n=cents(quote(state,security,action)*qty),x=state.issuers?.rows[security.code];resetDay(l,state.turn);l.frictionCents=(l.frictionCents||0)+Math.abs(n-cents((security.price+accrued(state,security))*qty));
    if(action==="buy"){l.buyCents+=n;l.reserveCents+=n;}else{l.sellCents+=n;l.reserveCents-=n;}
    if(x?.kind==="bond"){
      const principal=x.faceCents*qty,coupon=x.couponPerUnitCents*periodsLeft(state.issuers.settledThrough)*qty;
      if(action==="buy"){l.reserveCents-=principal;l.principalInCents=(l.principalInCents||0)+principal;x.principalIn+=principal;x.principal+=principal;x.couponIn+=coupon;x.cash-=coupon;x.coupon+=coupon;}
      else{l.reserveCents+=principal;l.principalOutCents=(l.principalOutCents||0)+principal;x.principalOut+=principal;x.principal-=principal;x.couponOut+=coupon;x.cash+=coupon;x.coupon-=coupon;}
    }
    l.tradeCount++;l.units+=qty;l.dayTrades++;l.dayUnits+=qty;l.dayTurnoverCents+=n;if(npc)l.npcTrades++;
    if(!validClearing(l)||state.issuers&&!validIssuers(state.issuers))throw Error("Exchange or issuer clearing invariant failed.");
  }
  function exchangeTrade(state,profile,security,action,requested,available=Infinity,npc=false){
    const limit=tradeCapacity(state,security,action),qty=trade(profile,{...security,price:quote(state,security,action)},action,Math.min(requested,limit),available);
    if(qty)recordTrade(state,security,action,qty,npc);return qty;
  }
  function circulate(state,turn,market){
    // Surplus redistribution is an explicit exchange expense/transfer, not a new mint.
    // Preserve half the opening reserve as a redistribution floor; ordinary orders may still draw below it.
    const l=clearing(state),v=state.issuers,excess=Math.max(0,l.reserveCents-25000000),need=Math.max(0,Math.floor(COMMERCIAL_OPENING*.25)-v.pool),transfer=Math.min(need,25000,Math.floor(excess*.01));
    l.reserveCents-=transfer;l.commercialTransferCents=(l.commercialTransferCents||0)+transfer;v.exchangeReceipts+=transfer;v.pool+=transfer;
    // Previously proposed institutional operating costs: 5–15 Marks every 12 days.
    // Periodic custody (0.22% of positions) and added administration (0.18% of
    // equity above five opening stakes) fund commercial activity from actual cash.
    if(turn%12===0)for(const [name,p] of Object.entries(state.profiles)){if(p.status==='inactive')continue;const due=(5+Math.round((strategies[name].maxOrder-5)*10/13))*100+Math.round(Math.max(0,equity(p,market)-p.cash)*.22+Math.max(0,equity(p,market)-openingCash*5)*.18),n=Math.min(cents(p.cash),due);p.cash=money(p.cash-n/100);v.npcExpenses+=n;v.pool+=n;}
    if(!validClearing(l)||!validIssuers(v))throw Error('Commercial circulation invariant failed.');
  }
  function operateIssuers(state,market){
    const v=state.issuers;
    // A finite commercial counterparty buys modeled issuer services; operating costs
    // return cash to it. Demand and supply influence margin. This is not yet a goods-sale ledger.
    const eligible=market.filter(s=>s.activeListing!==false&&v.rows[s.code]),budget=Math.floor(Math.max(0,v.pool-2500000)/Math.max(1,eligible.length));
    for(const s of eligible){const x=v.rows[s.code],d=Math.max(.65,Math.min(1.35,(s.demand||100)/100)),marginCost=Math.max(.65,Math.min(1.15,.90+((s.supply||100)-(s.demand||100))/250)),revenue=Math.min(budget,Math.round(x.faceCents*(s.issuedUnits||1000)*.001*d)),cost=Math.min(x.cash+revenue,Math.round(revenue*marginCost));v.pool-=revenue;v.pool+=cost;x.cash+=revenue-cost;x.revenue+=revenue;x.expense+=cost;
      // Surplus working capital is reinvested in commercial services and infrastructure.
      // Do not touch earmarked principal or coupons, or operating capital below target.
      const excess=Math.max(0,x.cash-Math.round(x.openingCash*1.25)),reinvestment=Math.min(50000,Math.floor(excess*.05));x.cash-=reinvestment;x.expense+=reinvestment;x.reinvested=(x.reinvested||0)+reinvestment;v.pool+=reinvestment;
    }
  }
  function settleAll(state,market,externalAccounts=[],turn=state.turn){
    const external=externalAccounts.map(x=>x.account.holdings),accounts=[...Object.entries(state.profiles).map(([name,account])=>({id:"npc:"+name,account})),...externalAccounts];
    if(new Set(accounts.map(x=>x.id)).size!==accounts.length)throw Error("Duplicate settlement account.");
    ensureIssuers(state,market,external);const v=state.issuers,records=Object.fromEntries(accounts.map(x=>[x.id,[]]));
    if(turn===v.settledThrough)return records;
    if(turn!==v.settledThrough+1||turn!==state.turn||!checkIssuers(state,market,external))throw Error("Issuer settlement requires exactly one reconciled daily close.");
    circulate(state,turn,market);commerce.recycleEnterprise(v,turn);commerce.paidShipments(state.commerce,market,v,turn);operateIssuers(state,market);
    for(const s of market){const x=v.rows[s.code],t=rules.terms(s);if(!x||turn%t.interval!==0)continue;const held=outstanding(state,s.code,external);if(!held){if(t.term&&turn%t.term===0)x.couponPerUnitCents=Math.max(1,Math.round(x.faceCents*rules.bondRate(s,x)));continue;}
      const pay=(entry,type,n)=>{if(!n)return;entry.account.cash=money(entry.account.cash+n/100);records[entry.id].push({code:s.code,type,amount:n/100});};
      if(x.kind==="share"){
        const profit=Math.max(0,x.revenue-x.expense-x.dividends),perUnit=Math.min(x.couponPerUnitCents,Math.floor(Math.min(x.cash,Math.floor(profit/2))/held));
        for(const entry of accounts){const n=ownedUnits(entry.account.holdings,s.code)*perUnit;x.cash-=n;x.dividends+=n;pay(entry,"dividend",n);}
      }else{
        for(const entry of accounts){const units=ownedUnits(entry.account.holdings,s.code);if(!units)continue;const n=units*x.couponPerUnitCents;x.coupon-=n;x.coupons+=n;pay(entry,"coupon",n);
          if(turn%t.term===0){const principal=units*x.faceCents;x.principal-=principal;x.redemptions+=principal;pay(entry,"redemption",principal);delete entry.account.holdings[s.code];}}
        if(turn%t.term===0)x.couponPerUnitCents=Math.max(1,Math.round(x.faceCents*rules.bondRate(s,x)));
      }
    }
    for(const {account} of accounts)account.lastIncomeTurn=turn;v.settledThrough=turn;
    if(!checkIssuers(state,market,external))throw Error("Issuer settlement invariant failed.");return records;
  }
  function applyDispatch(securities,event) {
    const affected = securities.filter(s => s.activeListing!==false && (event.codes ? event.codes.includes(s.code) : event.region ? s.region === event.region : s.sector === event.sector));
    for (const s of affected) s.price = Math.max(1,money(s.price*event.factor));
    return affected.map(s=>s.code);
  }
  function chooseOrder(name,p,securities,rng=Math.random,book={},state=null){
    const st=strategies[name];
    const change=s=>{const h=s.history||[];return h.length>1?s.price/h[Math.max(0,h.length-6)]-1:0;};
    const weight=s=>{
      let w=1+(st.sectors.includes(s.sector)?4:0)+(st.regions.includes(s.region)?3:0);
      if(st.style==="defensive")w*=1/(1+20*s.volatility);
      if(st.style==="momentum")w*=Math.max(.2,1+6*change(s));
      if(st.style==="contrarian"||st.style==="value")w*=Math.max(.2,1-(st.style==='contrarian'?2:6)*change(s));
      return w;
    };
    const wealth=equity(p,securities),reserve=Math.max(openingCash*st.reserve,wealth*st.reserve);
    const cap=st.style==='momentum'? .30 : st.style==='defensive'? .18 : .25, buyLimit=s=>Math.max(0,Math.min(npcCapacity(p,s,book[s.code]),Math.floor(Math.max(0,p.cash-reserve)/(state?quote(state,s,'buy'):rules.executionPrice(s,'buy'))),Math.floor(wealth*cap/s.price)-(p.holdings[s.code]||0)));const buyable=securities.filter(s=>s.activeListing!==false&&buyLimit(s)>0);
    const owned=securities.filter(s=>(p.holdings[s.code]||0)>0);
    const exposure=wealth>0?Math.max(0,1-p.cash/wealth):0,targetExposure=1-st.reserve;
    const sellChance=Math.max(.12,Math.min(.85,(st.style==="momentum"?.25:st.style==="contrarian"?.45:.35)+(exposure-targetExposure)*.6));
    const sell=owned.length>0&&(!buyable.length||rng()<sellChance);
    const candidates=sell?owned:buyable;
    if(!candidates.length)return {target:securities[0],action:"buy",qty:0};
    const weights=candidates.map(s=>{const relative=s.basePrice?s.price/s.basePrice:1,share=wealth>0?(p.holdings[s.code]||0)*s.price/wealth:0,overweight=Math.max(0,share-.12);return sell?Math.max(.1,(1/weight(s))*(1+8*overweight+(st.style==='contrarian'?0:Math.max(0,relative-1)*3))):weight(s)*Math.max(.15,1-4*overweight)*(st.style==='contrarian'?1:Math.max(.35,Math.min(1.8,2-relative)));});
    let draw=rng()*weights.reduce((a,b)=>a+b,0),target=candidates.at(-1);
    for(let i=0;i<candidates.length;i++){draw-=weights[i];if(draw<0){target=candidates[i];break;}}
    // Contrarians seek reversal opportunities, not guaranteed recovery to the opening quote.
    // Reduce notional for volatile listings. Keep a one-unit minimum for small accounts.
    const qty=Math.min(1+Math.floor(rng()*st.maxOrder),Math.max(1,Math.floor(wealth*Math.min(.035,.0009/Math.max(.001,target.volatility||0))/target.price)),sell?p.holdings[target.code]:buyLimit(target));
    return {target,action:sell?"sell":"buy",qty};
  }
  function turn(state,securities,rng=Math.random,controls={halted:false,suspended:[]},external=[]){
    supply(state,securities,external);const ledger=clearing(state);ensureIssuers(state,securities,external);if(state.issuers.settledThrough!==state.turn||!checkIssuers(state,securities,external))throw Error('Previous issuer close not settled.');state.turn++;resetDay(ledger,state.turn);
    if(commerce&&state.commerce){commerce.step(state.commerce,securities,rng,false);commerce.consumerStep(state,securities,controls);commerce.industryStep(state,securities,controls);commerce.reviewCompanies(state,securities,controls);}
    const cfg=commerce?commerce.setting(state.commerce?.campaign?.mode):{vol:1,interval:6};
    const active=names.filter(n=>state.profiles[n].status!=='inactive');
    const candidates=active.slice(),trades=[],net={};
    const tradable=securities.filter(s=>active.length&&!controls.halted&&!controls.suspended.includes(s.code));
    for(let i=0;i<NPC_OPPORTUNITIES&&candidates.length&&tradable.length;i++){
      const name=candidates.splice(Math.min(candidates.length-1,Math.floor(rng()*candidates.length)),1)[0],p=state.profiles[name];
      const book=supply(state,securities,external),eligible=tradable.filter(s=>tradeCapacity(state,s,'buy')>0||(p.holdings[s.code]||0)>0);if(!eligible.length){ledger.npcOpportunities++;continue;}const sale=p.life?.phase==="Restructuring";
      const asset=sale&&eligible.filter(s=>p.holdings[s.code]>0).sort((a,b)=>b.price*p.holdings[b.code]-a.price*p.holdings[a.code])[0];
      if(sale&&!asset){ledger.npcOpportunities++;continue;}
      const {target,action,qty:requested}=sale?{target:asset,action:"sell",qty:Math.min(20,p.holdings[asset.code])}:chooseOrder(name,p,eligible,rng,book,state);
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
      if(rules){if(s.activeListing!==false)s.price=rules.bondClose(s,state.turn);rules.safety(s);}
      s.history.push(s.price);
      if(s.history.length>1441) s.history.shift();
    }
    return {...(trades[0]||{name:null,target:null,action:null,qty:0,price:null}),trades,dispatch};
  }
  return {validateProfiles,quote,accrued,names,openingCash,dispatches,strategies,chooseOrder,restore,read,write,equity,trade,applyDispatch,turn,ensureSupply,supply,viewSupply,npcCapacity,ownedUnits,clearing,ensureClearing,validClearing,recordTrade,exchangeTrade,ensureIssuers,checkIssuers,validIssuers,issuerTotals,tradeCapacity,settleAll,NPC_OPPORTUNITIES};
})();
if (typeof module !== "undefined") module.exports = FMXEconomy;


