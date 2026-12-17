// Provisional lot-based economy; routes are economic links, not surveyed geography.
const FMXCommerce=(()=>{
 const money=n=>Math.round(n*100)/100;
 const months=["First Ledger","Frostwane","Seedmarket","Raintrade","Bloomtide","Highsun","Longday","Harvestcall","Goldleaf","Mistfall","Emberwane","Last Reckoning"];
 const yearTurns=144;
 function date(turn){const n=Math.max(0,Math.floor(turn));return {year:Math.floor(n/yearTurns)+1,month:months[Math.floor(n%yearTurns/12)],day:n%12+1,turn:n};}
 function restoreHistory(raw){return (Array.isArray(raw)?raw:[]).filter(r=>r&&Number.isSafeInteger(r.turn)&&r.turn>=0&&r.indices&&Object.values(r.indices).every(n=>Number.isFinite(n)&&n>0)&&Number.isFinite(r.inventory)&&r.inventory>=0&&Number.isFinite(r.shipments)&&r.shipments>=0).sort((a,b)=>a.turn-b.turn).slice(-1441);}
 function closeHistory(state,market,indexer){const h=state.history||(state.history=[]),indices=Object.fromEntries(indexer(market).map(i=>[i.name,i.points])),codes=new Set(market.filter(s=>s.activeListing!==false).map(s=>s.code));const row={turn:state.turn,basis:"active20-v1",indices,inventory:Object.entries(state.commerce?.goods||{}).filter(([code])=>codes.has(code)).reduce((n,[,g])=>n+g.inventory,0),shipments:(state.commerce?.shipments||[]).filter(r=>codes.has(r.from)&&codes.has(r.to)).reduce((n,r)=>n+r.qty,0)};if(h.at(-1)?.turn===row.turn)h[h.length-1]=row;else h.push(row);state.history=h.slice(-1441);}
 function annual(history){const years=new Map();for(const r of history){const year=r.turn===0?1:Math.floor((r.turn-1)/yearTurns)+1;if(!years.has(year))years.set(year,[]);years.get(year).push(r);}return [...years].map(([year,rows])=>{const start=(year-1)*yearTurns,end=year*yearTurns,first=history.find(r=>r.turn===start)||rows[0],last=rows.at(-1),complete=first.turn===start&&last.turn===end&&rows.filter(r=>r.turn>start).length===yearTurns;return {year,from:first.turn,to:last.turn,complete,returns:Object.entries(last.indices).filter(([name])=>first.indices[name]>0).map(([name,value])=>({name,open:first.indices[name],close:value,change:(value/first.indices[name]-1)*100})),shipments:rows.filter(r=>r.turn>start).every(r=>Number.isFinite(r.shipments))?rows.filter(r=>r.turn>start).reduce((n,r)=>n+r.shipments,0):null,inventory:Number.isFinite(last.inventory)?last.inventory:null};});}

 const routes=[
 ["Commonwealth","Grand Duchy of Harm’s Way","Infrastructure",24],["Commonwealth","Sandust Republic","Grain",18],["Frog Kingdoms","Commonwealth","Grain",14],["Seldenia","Evergolds and Silvershaes","Commerce",20],["Leviathan Waste","Grand Duchy of Harm’s Way","Infrastructure",16],["Thirty Thousand Baronies","Quella","Mining",12],["Quella","Quellia","Commerce",10],["Evergolds and Silvershaes","Sandust Republic","Commerce",15],["Quellia","Evergolds and Silvershaes","Magical",10]
 ].map(([from,to,sector,capacity],i)=>({id:"R"+(i+1),from,to,sector,capacity}));
 // Existing route IDs retained; physical cargo is not a financial unit.
 const cargoCodes=["CWT","WHT","FGR","HMP","LWI","QLI","QLT","SST","QIA"],freightRates=[.07,.08,.06,.12,.10,.08,.06,.12,.14];
 const physicalRoutes=routes.map((r,i)=>({...r,from:i===5?r.to:r.from,to:i===5?r.from:r.to,code:cargoCodes[i],freightRate:freightRates[i],offset:i}));
 const regionalFields=["goodsReceipts","freightReceipts","tariffReceipts","producerCash","carrierCash","treasuryCash","producerSpent","carrierSpent","publicSpent","importPayments","importedLots","exportedLots","issuerReceipts"];
 const routeFields=["inventory","lots","consumed","unmet","shipments","goodsCents","freightCents","tariffCents","issuerCents"];
 const zeroFields=keys=>Object.fromEntries(keys.map(k=>[k,0]));
 const nonnegative=(v,keys)=>v&&keys.every(k=>Number.isSafeInteger(v[k])&&v[k]>=0);
 function createRegional(turn){return {version:1,started:turn,through:turn,regions:Object.fromEntries(Object.keys(taxRates).map(r=>[r,zeroFields(regionalFields)])),routes:Object.fromEntries(physicalRoutes.map(r=>[r.id,zeroFields(routeFields)]))};}
 function regionalTotals(reg){if(!reg)return null;const regions=Object.values(reg.regions),routes=Object.values(reg.routes),sum=(rows,k)=>rows.reduce((n,r)=>n+r[k],0),goods=sum(routes,"goodsCents"),freight=sum(routes,"freightCents"),tariffs=sum(routes,"tariffCents"),issuer=sum(routes,"issuerCents"),recycled=sum(regions,"producerSpent")+sum(regions,"carrierSpent")+sum(regions,"publicSpent");return {goods,freight,tariffs,gross:goods+freight+tariffs,issuer,recycled,cash:sum(regions,"producerCash")+sum(regions,"carrierCash")+sum(regions,"treasuryCash"),treasury:sum(regions,"treasuryCash"),lots:sum(routes,"lots"),imports:sum(routes,"inventory"),consumed:sum(routes,"consumed"),unmet:sum(routes,"unmet"),shipments:sum(routes,"shipments")};}
 function validRegional(reg){
   if(!reg||reg.version!==1||!nonnegative(reg,["started","through"])||reg.through<reg.started||!reg.regions||!reg.routes||Object.keys(reg.regions).length!==Object.keys(taxRates).length||Object.keys(reg.routes).length!==physicalRoutes.length)return false;
   for(const r of physicalRoutes){const x=reg.routes[r.id];if(!nonnegative(x,routeFields)||x.inventory!==x.lots-x.consumed||x.inventory>r.capacity||x.issuerCents>x.goodsCents||x.shipments>x.lots)return false;}
   for(const name of Object.keys(taxRates)){
     const x=reg.regions[name];if(!nonnegative(x,regionalFields)||x.producerCash!==x.goodsReceipts-x.producerSpent||x.carrierCash!==x.freightReceipts-x.carrierSpent||x.treasuryCash!==x.tariffReceipts-x.publicSpent)return false;
     const outgoing=physicalRoutes.filter(r=>r.from===name).map(r=>reg.routes[r.id]),incoming=physicalRoutes.filter(r=>r.to===name).map(r=>reg.routes[r.id]),sum=(xs,k)=>xs.reduce((n,r)=>n+r[k],0);
     if(x.goodsReceipts!==sum(outgoing,"goodsCents")-sum(outgoing,"issuerCents")||x.issuerReceipts!==sum(outgoing,"issuerCents")||x.freightReceipts!==sum(outgoing,"freightCents")||x.tariffReceipts!==sum(incoming,"tariffCents")||x.importPayments!==sum(incoming,"goodsCents")+sum(incoming,"freightCents")+sum(incoming,"tariffCents")||x.importedLots!==sum(incoming,"lots")||x.exportedLots!==sum(outgoing,"lots"))return false;
   }
   const t=regionalTotals(reg);return Object.values(t).every(n=>Number.isSafeInteger(n)&&n>=0)&&t.gross-t.issuer-t.recycled===t.cash;
 }
 function paidShipments(state,market,issuer,turn){
   const reg=issuer.regional||(issuer.regional=createRegional(turn-1));
   if(!validRegional(reg)||reg.through!==turn-1)throw Error("Regional trade ledger requires a consecutive close.");
   state.shipments=[];
   for(const acct of Object.values(reg.regions))for(const [balance,spent,rate] of [["producerCash","producerSpent",.20],["carrierCash","carrierSpent",.20],["treasuryCash","publicSpent",turn%12===0?.25:0]]){
       const n=Math.floor(acct[balance]*rate);acct[balance]-=n;acct[spent]+=n;issuer.pool+=n;
   }
   for(const r of physicalRoutes){
     const cargo=market.find(s=>s.code===r.code&&s.activeListing!==false&&s.region===r.from),goods=state.goods[r.code],x=reg.routes[r.id];if(!cargo||!goods)continue;
     const demand=1+Number((turn+r.offset)%5===0),consumed=Math.min(demand,x.inventory);
     x.inventory-=consumed;x.consumed+=consumed;x.unmet+=demand-consumed;
     if(!state.routeState[r.id]||turn%12!==r.offset)continue;
     const base=Math.max(1,Math.round(lotPrice(cargo)*100)),scarcity=Math.max(.85,Math.min(1.25,1+(100-goods.inventory)/200)),unit=Math.max(1,Math.round(base*scarcity)),freight=Math.max(1,Math.round(unit*r.freightRate)),tariff=Math.round(unit*(taxRates[r.to]?.[1]||0)),all=unit+freight+tariff;
     const qty=Math.floor(Math.max(0,Math.min(r.capacity,goods.inventory-70,r.capacity-x.inventory,Math.floor(Math.max(0,issuer.pool-2500000)/all))));
     if(!qty)continue;
     const source=reg.regions[r.from],dest=reg.regions[r.to],goodsCents=qty*unit,freightCents=qty*freight,tariffCents=qty*tariff,total=goodsCents+freightCents+tariffCents,company=issuer.rows[cargo.code]?.kind==="share"?issuer.rows[cargo.code]:null,issuerCents=company?goodsCents:0;
     issuer.pool-=total;goods.inventory-=qty;x.inventory+=qty;x.lots+=qty;x.shipments++;x.goodsCents+=goodsCents;x.freightCents+=freightCents;x.tariffCents+=tariffCents;x.issuerCents+=issuerCents;
     if(company){company.revenue+=goodsCents;company.cash+=goodsCents;source.issuerReceipts+=goodsCents;}else{source.goodsReceipts+=goodsCents;source.producerCash+=goodsCents;}
     source.freightReceipts+=freightCents;source.carrierCash+=freightCents;source.exportedLots+=qty;
     dest.tariffReceipts+=tariffCents;dest.treasuryCash+=tariffCents;dest.importPayments+=total;dest.importedLots+=qty;
     cargo.supply=Math.max(25,Math.min(250,goods.inventory));cargo.demand=Math.max(25,Math.min(250,(cargo.demand||100)+Math.min(8,qty*.4)));
     state.shipments.push({route:r.id,from:cargo.code,to:cargo.code,code:cargo.code,fromRegion:r.from,toRegion:r.to,qty,goodsCents,freightCents,tariffCents,totalCents:total,turn,basis:"paid-regional-v1"});
   }
   reg.through=turn;if(!validRegional(reg))throw Error("Regional cash or cargo invariant failed.");return state.shipments;
 }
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
 // Proposed exchange fiscal policies, not canon or real-world taxes.
 const taxRates={"Commonwealth":[.04,.02],"Grand Duchy of Harm’s Way":[.06,.04],"Thirty Thousand Baronies":[.05,.05],"Sandust Republic":[.03,.06],"Quella":[.07,.05],"Quellia":[.06,.04],"Evergolds and Silvershaes":[.08,.03],"Frog Kingdoms":[.03,.02],"Seldenia":[.05,.03],"Leviathan Waste":[.02,.07]};
 const wage=6, maxStaff=5;
 // Daily input demand and net output demand balance one autonomous batch of each recipe.
 const inputDemand=code=>recipes.reduce((n,r)=>n+(r.inputs[code]||0),0);
 const outputLots=code=>recipes.find(r=>r.output===code)?.lots||0;
 function baseline(code){const out=outputLots(code),inputs=inputDemand(code);return {production:out?0:12+inputs,consumption:out?Math.max(0,out-inputs):12};}
 function fiscal(raw){return Object.fromEntries(Object.keys(taxRates).map(r=>[r,{tax:finite(raw?.[r]?.tax,0,1e12),tariff:finite(raw?.[r]?.tariff,0,1e12)}]));}
 function workforce(raw,firms){return Object.fromEntries(firms.map(id=>{const w=raw?.[id];return [id,{count:Number.isSafeInteger(w?.count)&&w.count>=0&&w.count<=maxStaff?w.count:0,arrears:finite(w?.arrears,0,1e9),accrued:finite(w?.accrued,0,1e9)}];}));}
 function staff(c,id,action,a){if(!c.firms.includes(id))throw Error("Workshop not owned.");const w=c.workers[id]||(c.workers[id]={count:0,arrears:0});if(action==="hire"){if(w.count>=maxStaff||w.arrears||a.cash<10)throw Error("Recruitment unavailable: check cash, capacity or arrears.");a.cash=money(a.cash-10);w.count++;return 10;}if(action==="dismiss"){if(!w.count)throw Error("No employees to dismiss.");w.count--;return 0;}if(action==="pay"){const paid=money(Math.min(a.cash,w.arrears));if(!paid)throw Error("No payable wages or cash.");a.cash=money(a.cash-paid);w.arrears=money(w.arrears-paid);return paid;}throw Error("Unknown staffing action.");}
 function payroll(c,a,turn){if(turn<=c.lastPayroll)return 0;let paid=0;const elapsed=turn-c.lastPayroll,periods=Math.floor(turn/12)-Math.floor(c.lastPayroll/12);for(const w of Object.values(c.workers)){const rate=w.count*wage/12,tail=periods?turn%12:elapsed,due=periods?elapsed-tail:0;w.accrued=money(Math.min(1e9,(w.accrued||0)+rate*due));if(periods){w.arrears=money(Math.min(1e9,w.arrears+w.accrued));w.accrued=0;const n=money(Math.min(a.cash,w.arrears));a.cash=money(a.cash-n);w.arrears=money(w.arrears-n);paid+=n;}w.accrued=money(Math.min(1e9,w.accrued+rate*tail));}c.lastPayroll=turn;return money(paid);}
 function localCampaign(raw){return {mode:Object.hasOwn(difficulty,raw?.mode)?raw.mode:"standard",firms:recipes.filter(r=>Array.isArray(raw?.firms)&&raw.firms.includes(r.id)).map(r=>r.id),workers:workforce(raw?.workers,recipes.filter(r=>Array.isArray(raw?.firms)&&raw.firms.includes(r.id)).map(r=>r.id)),lastPayroll:Number.isSafeInteger(raw?.lastPayroll)&&raw.lastPayroll>=0?raw.lastPayroll:0,lastProduction:Number.isSafeInteger(raw?.lastProduction)&&raw.lastProduction>=0?raw.lastProduction:-1,accounts:Object.fromEntries(desks.map(d=>{const a=raw?.accounts?.[d.id];return [d.id,{cash:finite(a?.cash,5000),debt:finite(a?.debt),deposit:finite(a?.deposit)}]})),lastBankTurn:Number.isSafeInteger(raw?.lastBankTurn)&&raw.lastBankTurn>=0?raw.lastBankTurn:0};}
 function setting(mode){return Object.hasOwn(difficulty,mode)?difficulty[mode]:difficulty.standard;}
 function manufacturing(goods){const records=[];for(const r of recipes){const out=goods[r.output];if(!out||Object.entries(r.inputs).some(([c,n])=>!goods[c]||goods[c].inventory<n)||out.inventory+r.lots>10000)continue;for(const [c,n] of Object.entries(r.inputs))goods[c].inventory-=n;out.inventory+=r.lots;records.push(r.id);}return records;}
 function openFirm(c,id,a){const r=recipes.find(x=>x.id===id);if(!r||c.firms.includes(id))throw Error("Choose a new workshop.");const cost=money(r.cost*setting(c.mode).fee);if(a.cash<cost)throw Error("Insufficient cash for setup.");a.cash=money(a.cash-cost);c.firms.push(id);c.workers[id]={count:0,arrears:0,accrued:0};return cost;}
 function lotPrice(s){return money(s.price/20);}
 function estimate(c,id,market,treasury){const r=recipes.find(x=>x.id===id),quote=market.find(s=>s.code===r?.output);if(!r||!quote)throw Error("Unknown enterprise.");const workers=c.workers[id]?.count||0,lots=r.lots+Math.floor(workers/2),rates=taxRates[quote.region]||[0,0];const inputs=money(Object.entries(r.inputs).reduce((sum,[code,n])=>sum+lotPrice(market.find(s=>s.code===code))*n,0)),tariff=treasury?money(Object.entries(r.inputs).reduce((sum,[code,n])=>{const x=market.find(s=>s.code===code);return sum+(x.region!==quote.region?lotPrice(x)*n*rates[1]:0);},0)):0,fee=money(r.fee*setting(c.mode).fee),cost=money(inputs+fee+tariff),revenue=money(lotPrice(quote)*lots),tax=treasury?money(Math.max(0,revenue-cost)*rates[0]):0,profit=money(revenue-cost-tax),dailyWages=workers*wage/12,net=money(profit-dailyWages),setup=money(r.cost*setting(c.mode).fee);return {inputs,fee,cost,tariff,revenue,tax,profit,lots,dailyWages,net,setup,payback:net>0?Math.ceil(setup/net):null};}
 function operate(c,id,a,goods,market,turn,treasury){const r=recipes.find(x=>x.id===id);if(!r||!c.firms.includes(id))throw Error("Workshop not owned.");if(c.lastProduction===turn)throw Error("One commercial batch per market turn.");const w=c.workers[id]||{count:0,arrears:0};if(w.arrears)throw Error('Settle wage arrears before production.');const lots=r.lots+Math.floor(w.count/2),out=goods[r.output],quote=market.find(s=>s.code===r.output);if(!out||!quote||out.inventory+lots>10000||Object.entries(r.inputs).some(([code,n])=>!goods[code]||goods[code].inventory<n||!market.some(s=>s.code===code)))throw Error("Inputs unavailable or output warehouse full.");const {cost,revenue,tax,tariff,profit}=estimate(c,id,market,treasury);if(a.cash<cost)throw Error("Insufficient working capital.");
 for(const [code,n] of Object.entries(r.inputs))goods[code].inventory-=n;out.inventory+=lots;a.cash=money(a.cash-cost+revenue-tax);if(treasury&&treasury[quote.region]){treasury[quote.region].tax=money(treasury[quote.region].tax+tax);treasury[quote.region].tariff=money(treasury[quote.region].tariff+tariff);}c.lastProduction=turn;return {cost,revenue,profit:money(revenue-cost-tax),tax,tariff,lots};}
 function bankDesk(c,id,a,action,amount){const b=c.accounts[id];if(!desks.some(d=>d.id===id)||!b||!Number.isFinite(amount)||amount<=0||amount>1e6||money(amount)!==amount)throw Error("Invalid banking request.");if(action==="deposit"){if(a.cash<amount)throw Error("Insufficient cash.");a.cash-=amount;b.cash+=amount;b.deposit+=amount;}else if(action==="withdraw"){if(b.deposit<amount||b.cash<amount)throw Error("Insufficient deposit or bank liquidity.");a.cash+=amount;b.cash-=amount;b.deposit-=amount;}else if(action==="loan"){if(b.debt+amount>1000||b.cash<amount)throw Error("Desk credit or liquidity limit.");a.cash+=amount;b.cash-=amount;b.debt+=amount;}else if(action==="repayment"){if(b.debt<amount||a.cash<amount)throw Error("Repayment exceeds debt or cash.");a.cash-=amount;b.cash+=amount;b.debt-=amount;}else throw Error("Unknown action.");a.cash=money(a.cash);for(const k of ["cash","debt","deposit"])b[k]=money(b[k]);}
 function bankTick(c,turn){if(turn<=c.lastBankTurn)return;const periods=Math.min(1000,Math.floor(turn/12)-Math.floor(c.lastBankTurn/12)),d=setting(c.mode);for(const desk of desks){const b=c.accounts[desk.id];for(let i=0;i<periods;i++){b.debt=money(Math.min(1e9,b.debt*(1+desk.loan*d.loan/.02)));b.deposit=money(Math.min(1e9,b.deposit*(1+desk.deposit*d.deposit/.008)));}}c.lastBankTurn=turn;}
 function sharedCampaign(raw,mode){const c=localCampaign(raw);c.mode=mode;for(const b of Object.values(c.accounts))b.cash=0;return c;}
 function sharedDesk(c,reserves,id,a,action,amount){if(!desks.some(d=>d.id===id)||!Number.isFinite(reserves[id]))throw Error("Unknown bank desk.");const b=c.accounts[id];b.cash=reserves[id];try{bankDesk(c,id,a,action,amount);reserves[id]=b.cash;}finally{b.cash=0;}}
 function readClaims(storage){try{return netClaims(localCampaign(JSON.parse(storage.getItem("fmxEconomyV2")||"null")?.commerce?.campaign));}catch{return 0;}}
 function netClaims(c){return money(Object.values(c.accounts).reduce((n,b)=>n+b.deposit-b.debt,0)-Object.values(c.workers||{}).reduce((n,w)=>n+w.arrears+(w.accrued||0),0));}
 function restore(m,raw){const goods={};for(const s of m.filter(x=>["Grain","Mining","Commerce","Magical","Infrastructure"].includes(x.sector))){const v=raw?.goods?.[s.code];goods[s.code]={inventory:Number.isFinite(v?.inventory)?Math.max(0,Math.min(10000,v.inventory)):100,production:baseline(s.code).production,consumption:baseline(s.code).consumption};}return {goods,treasury:fiscal(raw?.treasury),campaign:localCampaign(raw?.campaign),shipments:Array.isArray(raw?.shipments)?raw.shipments.slice(-30):[],routeState:Object.fromEntries(routes.map(r=>[r.id,raw?.routeState?.[r.id]===false?false:true]))};}
 function step(state,m,rng=Math.random,legacyShip=true){
  const activeCodes=new Set(m.filter(s=>s.activeListing!==false).map(s=>s.code));for(const [code,g] of Object.entries(state.goods)){if(!activeCodes.has(code))continue;const adjust=Math.max(-4,Math.min(4,(100-g.inventory)/20));const production=g.production?Math.max(0,g.production+adjust):0;const consumption=Math.max(0,g.consumption-(g.production?0:adjust));g.inventory=Math.min(10000,Math.max(0,g.inventory+Math.round(production*(.9+.2*rng()))-Math.round(consumption*(.9+.2*rng()))));}
  state.manufacturing=manufacturing(Object.fromEntries(Object.entries(state.goods).filter(([code])=>activeCodes.has(code))));
  if(legacyShip)ship(state,m);else state.shipments=[];
  for(const s of m){const g=state.goods[s.code];if(!g||s.activeListing===false)continue;s.supply=Math.max(25,Math.min(250,g.inventory));s.demand=Math.max(25,Math.min(250,(s.demand||100)*.85+15));}
 }
 function ship(state,m){m=m.filter(s=>s.activeListing!==false);state.shipments=[];
  for(const r of routes){if(!state.routeState[r.id])continue;const a=m.find(s=>s.region===r.from&&s.sector===r.sector&&state.goods[s.code]),b=m.find(s=>s.region===r.to&&s.sector===r.sector&&state.goods[s.code]);if(!a||!b)continue;const x=state.goods[a.code],y=state.goods[b.code],qty=Math.floor(Math.max(0,Math.min(r.capacity,x.inventory-100,100-y.inventory)));if(qty){x.inventory-=qty;y.inventory+=qty;state.shipments.push({route:r.id,from:a.code,to:b.code,qty});}}
  return state.shipments;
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
 return {taxRates,fiscal,wage,maxStaff,staff,payroll,date,yearTurns,months,restoreHistory,closeHistory,annual,routes,physicalRoutes,createRegional,validRegional,regionalTotals,paidShipments,recipes,desks,difficulty,setting,localCampaign,manufacturing,openFirm,estimate,operate,bankDesk,sharedCampaign,sharedDesk,bankTick,netClaims,readClaims,lotPrice,restore,step,ship,bank,borrow,repay,interest,reorganize};
})();if(typeof module!=="undefined")module.exports=FMXCommerce;
