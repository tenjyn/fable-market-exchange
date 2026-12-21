// Provisional lot-based economy; routes are economic links, not surveyed geography.
const FMXCommerce=(()=>{
 const money=n=>Math.round(n*100)/100;
 const months=["First Ledger","Frostwane","Seedmarket","Raintrade","Bloomtide","Highsun","Longday","Harvestcall","Goldleaf","Mistfall","Emberwane","Last Reckoning"];
 const yearTurns=144;
 function date(turn){const n=Math.max(0,Math.floor(turn));return {year:Math.floor(n/yearTurns)+1,month:months[Math.floor(n%yearTurns/12)],day:n%12+1,turn:n};}
 function restoreHistory(raw){return (Array.isArray(raw)?raw:[]).filter(r=>r&&Number.isSafeInteger(r.turn)&&r.turn>=0&&r.indices&&Object.values(r.indices).every(n=>Number.isFinite(n)&&n>0)&&Number.isFinite(r.inventory)&&r.inventory>=0&&Number.isFinite(r.shipments)&&r.shipments>=0).sort((a,b)=>a.turn-b.turn).slice(-1441);}
 function closeHistory(state,market,indexer){const h=state.history||(state.history=[]),indices=Object.fromEntries(indexer(market).map(i=>[i.name,i.points])),codes=new Set(market.filter(s=>s.activeListing!==false).map(s=>s.code));const row={turn:state.turn,basis:"active20-v1",indices,inventory:Object.entries(state.commerce?.goods||{}).filter(([code])=>codes.has(code)).reduce((n,[,g])=>n+g.inventory,0),shipments:(state.commerce?.shipments||[]).filter(r=>codes.has(r.from)&&codes.has(r.to)).reduce((n,r)=>n+r.qty,0)};if(state.issuers?.regional?.through===state.turn){row.regionalBasis='paid-regional-v1';row.paidTurnoverCents=(state.commerce.shipments||[]).filter(x=>x.basis===row.regionalBasis).reduce((n,x)=>n+x.totalCents,0);row.importInventory=regionalTotals(state.issuers.regional).imports;}if(h.at(-1)?.turn===row.turn)h[h.length-1]=row;else h.push(row);state.history=h.slice(-1441);}
 function annual(history){const years=new Map();for(const r of history){const year=r.turn===0?1:Math.floor((r.turn-1)/yearTurns)+1;if(!years.has(year))years.set(year,[]);years.get(year).push(r);}return [...years].map(([year,rows])=>{const start=(year-1)*yearTurns,end=year*yearTurns,first=history.find(r=>r.turn===start)||rows[0],last=rows.at(-1),complete=first.turn===start&&last.turn===end&&rows.filter(r=>r.turn>start).length===yearTurns;return {year,from:first.turn,to:last.turn,complete,returns:Object.entries(last.indices).filter(([name])=>first.indices[name]>0).map(([name,value])=>({name,open:first.indices[name],close:value,change:(value/first.indices[name]-1)*100})),shipments:rows.filter(r=>r.turn>start).every(r=>Number.isFinite(r.shipments))?rows.filter(r=>r.turn>start).reduce((n,r)=>n+r.shipments,0):null,inventory:Number.isFinite(last.inventory)?last.inventory:null,paidTurnoverCents:rows.filter(r=>r.turn>start).length&&rows.filter(r=>r.turn>start).every(r=>r.regionalBasis==='paid-regional-v1'&&Number.isSafeInteger(r.paidTurnoverCents))?rows.filter(r=>r.turn>start).reduce((n,r)=>n+r.paidTurnoverCents,0):null,importInventory:last.regionalBasis==='paid-regional-v1'&&Number.isSafeInteger(last.importInventory)?last.importInventory:null};});}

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
 function dispatchCargo(state,issuer,reg,r,cargo,goods,x,qty,unit,freight,tariff,turn){
     const source=reg.regions[r.from],dest=reg.regions[r.to],goodsCents=qty*unit,freightCents=qty*freight,tariffCents=qty*tariff,total=goodsCents+freightCents+tariffCents,company=issuer.rows[cargo.code]?.kind==="share"?issuer.rows[cargo.code]:null,issuerCents=company?goodsCents:0;
     issuer.pool-=total;goods.inventory-=qty;x.inventory+=qty;x.lots+=qty;x.shipments++;x.goodsCents+=goodsCents;x.freightCents+=freightCents;x.tariffCents+=tariffCents;x.issuerCents+=issuerCents;
     if(company){company.revenue+=goodsCents;company.cash+=goodsCents;source.issuerReceipts+=goodsCents;}else{source.goodsReceipts+=goodsCents;source.producerCash+=goodsCents;}
     source.freightReceipts+=freightCents;source.carrierCash+=freightCents;source.exportedLots+=qty;
     dest.tariffReceipts+=tariffCents;dest.treasuryCash+=tariffCents;dest.importPayments+=total;dest.importedLots+=qty;
     cargo.supply=Math.max(25,Math.min(250,goods.inventory));cargo.demand=Math.max(25,Math.min(250,(cargo.demand||100)+Math.min(8,qty*.4)));
     state.shipments.push({route:r.id,from:cargo.code,to:cargo.code,code:cargo.code,fromRegion:r.from,toRegion:r.to,qty,goodsCents,freightCents,tariffCents,totalCents:total,turn,basis:"paid-regional-v1"});
   return state.shipments.at(-1);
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
     const unit=spotCents(cargo,goods.inventory),freight=Math.max(1,Math.round(unit*r.freightRate)),tariff=Math.round(unit*(taxRates[r.to]?.[1]||0)),all=unit+freight+tariff;
     const qty=Math.floor(Math.max(0,Math.min(r.capacity,goods.inventory-70,r.capacity-x.inventory,Math.floor(Math.max(0,issuer.pool-2500000)/all))));
     if(!qty)continue;
     dispatchCargo(state,issuer,reg,r,cargo,goods,x,qty,unit,freight,tariff,turn);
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
 function payroll(c,a,turn,onPaid=()=>{}){if(turn<=c.lastPayroll)return 0;let paid=0;const elapsed=turn-c.lastPayroll,periods=Math.floor(turn/12)-Math.floor(c.lastPayroll/12);for(const [id,w] of Object.entries(c.workers)){const rate=w.count*wage/12,tail=periods?turn%12:elapsed,due=periods?elapsed-tail:0;w.accrued=money(Math.min(1e9,(w.accrued||0)+rate*due));if(periods){w.arrears=money(Math.min(1e9,w.arrears+w.accrued));w.accrued=0;const n=money(Math.min(a.cash,w.arrears));a.cash=money(a.cash-n);w.arrears=money(w.arrears-n);paid+=n;if(n)onPaid(id,n);}w.accrued=money(Math.min(1e9,w.accrued+rate*tail));}c.lastPayroll=turn;return money(paid);}
 const statsFields=["batches","revenue","cost","tax","setup","wages"];
 const emptyStats=()=>({level:1,...zeroFields(statsFields)});
 function validBusiness(c){return (!c.business||typeof c.business==="object"&&!Array.isArray(c.business)&&Object.entries(c.business).every(([id,x])=>recipes.some(r=>r.id===id)&&nonnegative(x,statsFields)&&Number.isSafeInteger(x.level)&&x.level>=1&&x.level<=3&&(x.windingDown===undefined||typeof x.windingDown==='boolean')))&&(!c.merchant||nonnegative(c.merchant,["orders","lots","revenue","cost","tax"]))}
 function business(c,id){if(!c.business)c.business={};return c.business[id]||(c.business[id]=emptyStats());}
 function localCampaign(raw){return {business:JSON.parse(JSON.stringify(raw?.business||{})),merchant:JSON.parse(JSON.stringify(raw?.merchant||zeroFields(["orders","lots","revenue","cost","tax"]))),mode:Object.hasOwn(difficulty,raw?.mode)?raw.mode:"standard",firms:recipes.filter(r=>Array.isArray(raw?.firms)&&raw.firms.includes(r.id)).map(r=>r.id),workers:workforce(raw?.workers,recipes.filter(r=>Array.isArray(raw?.firms)&&raw.firms.includes(r.id)).map(r=>r.id)),lastPayroll:Number.isSafeInteger(raw?.lastPayroll)&&raw.lastPayroll>=0?raw.lastPayroll:0,lastProduction:Number.isSafeInteger(raw?.lastProduction)&&raw.lastProduction>=0?raw.lastProduction:-1,accounts:Object.fromEntries(desks.map(d=>{const a=raw?.accounts?.[d.id];return [d.id,{cash:finite(a?.cash,5000),debt:finite(a?.debt),deposit:finite(a?.deposit)}]})),lastBankTurn:Number.isSafeInteger(raw?.lastBankTurn)&&raw.lastBankTurn>=0?raw.lastBankTurn:0};}
 function setting(mode){return Object.hasOwn(difficulty,mode)?difficulty[mode]:difficulty.standard;}
 function manufacturing(goods){const records=[];for(const r of recipes){const out=goods[r.output];if(!out||Object.entries(r.inputs).some(([c,n])=>!goods[c]||goods[c].inventory<n)||out.inventory+r.lots>10000)continue;for(const [c,n] of Object.entries(r.inputs))goods[c].inventory-=n;out.inventory+=r.lots;records.push(r.id);}return records;}
 function openFirm(c,id,a){const r=recipes.find(x=>x.id===id);if(!r||c.firms.includes(id))throw Error("Choose a new workshop.");const cost=money(r.cost*setting(c.mode).fee);if(a.cash<cost)throw Error("Insufficient cash for setup.");a.cash=money(a.cash-cost);c.firms.push(id);c.workers[id]={count:0,arrears:0,accrued:0};return cost;}
 function lotPrice(s){return money(s.price/20);}
 function estimate(c,id,market,treasury){const r=recipes.find(x=>x.id===id),quote=market.find(s=>s.code===r?.output);if(!r||!quote)throw Error("Unknown enterprise.");const workers=c.workers[id]?.count||0,lots=r.lots+Math.floor(workers/2),rates=taxRates[quote.region]||[0,0];const inputs=money(Object.entries(r.inputs).reduce((sum,[code,n])=>sum+lotPrice(market.find(s=>s.code===code))*n,0)),tariff=treasury?money(Object.entries(r.inputs).reduce((sum,[code,n])=>{const x=market.find(s=>s.code===code);return sum+(x.region!==quote.region?lotPrice(x)*n*rates[1]:0);},0)):0,fee=money(r.fee*setting(c.mode).fee),cost=money(inputs+fee+tariff),revenue=money(lotPrice(quote)*lots),tax=treasury?money(Math.max(0,revenue-cost)*rates[0]):0,profit=money(revenue-cost-tax),dailyWages=workers*wage/12,net=money(profit-dailyWages),setup=money(r.cost*setting(c.mode).fee);return {inputs,fee,cost,tariff,revenue,tax,profit,lots,dailyWages,net,setup,payback:net>0?Math.ceil(setup/net):null};}
 function operate(c,id,a,goods,market,turn,treasury){const r=recipes.find(x=>x.id===id);if(!r||!c.firms.includes(id))throw Error("Workshop not owned.");if(c.lastProduction===turn)throw Error("One commercial batch per market turn.");const w=c.workers[id]||{count:0,arrears:0};if(w.arrears)throw Error('Settle wage arrears before production.');const lots=r.lots+Math.floor(w.count/2),out=goods[r.output],quote=market.find(s=>s.code===r.output);if(!out||!quote||out.inventory+lots>10000||Object.entries(r.inputs).some(([code,n])=>!goods[code]||goods[code].inventory<n||!market.some(s=>s.code===code)))throw Error("Inputs unavailable or output warehouse full.");const {cost,revenue,tax,tariff,profit}=estimate(c,id,market,treasury);if(a.cash<cost)throw Error("Insufficient working capital.");
 for(const [code,n] of Object.entries(r.inputs))goods[code].inventory-=n;out.inventory+=lots;a.cash=money(a.cash-cost+revenue-tax);if(treasury&&treasury[quote.region]){treasury[quote.region].tax=money(treasury[quote.region].tax+tax);treasury[quote.region].tariff=money(treasury[quote.region].tariff+tariff);}c.lastProduction=turn;return {cost,revenue,profit:money(revenue-cost-tax),tax,tariff,lots};}
 // Phase IV: funded production, trade and fiscal transactions. No new capitalization.
 const commercialFields=["poolIn","poolOut","setup","inputs","fees","wages","merchantCosts","workshopSales","merchantSales","loans","repayments","taxes","tariffs","publicSpent","batches","merchantOrders","merchantLots"];
 function createEnterprise(){return {version:1,...zeroFields(commercialFields),public:Object.fromEntries(Object.keys(taxRates).map(r=>[r,{tax:0,tariff:0,cash:0,spent:0}]))};}
 function validEnterprise(v){
   if(!v||v.version!==1||!nonnegative(v,commercialFields)||!v.public||Object.keys(v.public).length!==Object.keys(taxRates).length)return false;
   for(const r of Object.keys(taxRates)){const x=v.public[r];if(!nonnegative(x,["tax","tariff","cash","spent"])||x.cash!==x.tax+x.tariff-x.spent)return false;}
   const sum=k=>Object.values(v.public).reduce((n,x)=>n+x[k],0);
   return v.poolIn===v.setup+v.inputs+v.fees+v.wages+v.merchantCosts+v.repayments&&v.poolOut===v.workshopSales+v.merchantSales+v.loans&&sum("tax")===v.taxes&&sum("tariff")===v.tariffs&&sum("spent")===v.publicSpent;
 }
 function enterpriseTotals(v){return v?{...v,cash:Object.values(v.public).reduce((n,x)=>n+x.cash,0)}:null;}
 function ledger(issuer){if(!issuer)throw Error("Commercial funding is not initialized.");const v=issuer.enterprise||(issuer.enterprise=createEnterprise());if(!validEnterprise(v))throw Error("Invalid enterprise ledger.");return v;}
 function cent(n){const v=Math.round(n*100);if(!Number.isSafeInteger(v)||v<0)throw Error("Invalid monetary amount.");return v;}
 function inflow(issuer,key,n){const v=ledger(issuer);v[key]+=n;v.poolIn+=n;issuer.pool+=n;}
 function outflow(issuer,key,n){if(n>Math.max(0,issuer.pool-2500000))throw Error("Commercial buyer has insufficient funded liquidity.");const v=ledger(issuer);v[key]+=n;v.poolOut+=n;issuer.pool-=n;}
 function publicReceipt(issuer,region,tax,tariff){const v=ledger(issuer),x=v.public[region];if(!x)throw Error("Unknown tax jurisdiction.");x.tax+=tax;x.tariff+=tariff;x.cash+=tax+tariff;v.taxes+=tax;v.tariffs+=tariff;}
 function recycleEnterprise(issuer,turn){const v=issuer.enterprise;if(!v||turn%12!==0)return;for(const x of Object.values(v.public)){const n=Math.floor(x.cash*.25);x.cash-=n;x.spent+=n;v.publicSpent+=n;issuer.pool+=n;}}
 // Phase V: physical goods have independent opening benchmarks, not financial face values.
 // Calibrated in cents per lot against standard recipe inputs, freight, tariff and fees.
 // Finished goods retain exposure to financial sentiment but are less volatile than shares.
 const manufacturedBenchmarks=Object.freeze({CWM:940,CWT:1000,QLT:1300,QIA:1800,HWT:1650,CWC:1300});
 function physicalBaseCents(s){
   const benchmark=manufacturedBenchmarks[s.code];
   const opening=benchmark||Math.round((s.basePrice||s.price)*5),relative=s.price/(s.basePrice||s.price);
   // Both raw and finished goods respond to sentiment, but physical prices are less volatile.
   return Math.max(1,Math.round(opening*Math.max(.55,Math.min(1.8,Math.pow(relative,benchmark ? .25 : .5)))));
 }
 function spotCents(s,inventory){const made=!!manufacturedBenchmarks[s.code],floor=made ? .45 : .85;return Math.max(1,Math.round(physicalBaseCents(s)*Math.max(floor,Math.min(1.35,1+(100-inventory)/(made?150:200)))));}
 function fundedEstimate(c,id,market,state){
   const r=recipes.find(x=>x.id===id),quote=market.find(s=>s.code===r?.output&&s.activeListing!==false);if(!r||!quote)throw Error("Unknown enterprise.");
   const w=c.workers[id]?.count||0,level=c.business?.[id]?.level||1,lots=r.lots*level+Math.floor(w/2),rates=taxRates[quote.region],g=state.commerce.goods;
   let inputs=0,tariff=0,freight=0;for(const [code,n] of Object.entries(r.inputs)){const x=market.find(s=>s.code===code&&s.activeListing!==false);if(!x||!g[code])throw Error("Input unavailable.");const value=spotCents(x,g[code].inventory)*n*level;inputs+=value;if(x.region!==quote.region){tariff+=Math.round(value*rates[1]);freight+=Math.round(value*.06);}}
   const fee=cent(r.fee*setting(c.mode).fee*(1+.8*(level-1))*.8),cost=inputs+tariff+freight+fee,revenue=spotCents(quote,g[r.output]?.inventory??100)*lots,tax=Math.round(Math.max(0,revenue-cost)*rates[0]),profit=revenue-cost-tax,dailyWages=w*wage/12,setup=money(r.cost*setting(c.mode).fee);
   return {inputs:inputs/100,fee:fee/100,freight:freight/100,cost:cost/100,tariff:tariff/100,revenue:revenue/100,tax:tax/100,profit:profit/100,lots,level,dailyWages,net:money(profit/100-dailyWages),setup,payback:profit/100>dailyWages?Math.ceil(setup/(profit/100-dailyWages)):null,region:quote.region,funded:revenue<=Math.max(0,(state.issuers?.pool||0)+inputs+fee+freight-2500000)};
 }
 function fundedOperate(c,id,a,state,market){
   const r=recipes.find(x=>x.id===id);if(!r||!c.firms.includes(id))throw Error("Workshop not owned.");if(c.lastProduction===state.turn)throw Error("One commercial batch or merchant shipment per market turn.");if(c.business?.[id]?.windingDown)throw Error('Workshop is winding down.');if(c.workers[id]?.arrears)throw Error("Settle wage arrears before production.");
   const g=state.commerce.goods,q=fundedEstimate(c,id,market,state),issuer=state.issuers;ledger(issuer);
   if(!g[r.output]||g[r.output].inventory+q.lots>10000||Object.entries(r.inputs).some(([code,n])=>!g[code]||g[code].inventory<n*q.level))throw Error("Inputs unavailable or output warehouse full.");
   if(cent(a.cash)<cent(q.cost))throw Error("Insufficient working capital.");if(!q.funded)throw Error("Commercial buyer lacks funded demand.");
   inflow(issuer,"inputs",cent(q.inputs));inflow(issuer,"fees",cent(q.fee+q.freight));outflow(issuer,"workshopSales",cent(q.revenue));publicReceipt(issuer,q.region,cent(q.tax),cent(q.tariff));
   a.cash=money(a.cash-q.cost+q.revenue-q.tax);
   for(const [code,n] of Object.entries(r.inputs))g[code].inventory-=n*q.level;g[r.output].inventory+=q.lots;
   const b=business(c,id);b.batches++;b.revenue+=cent(q.revenue);b.cost+=cent(q.cost);b.tax+=cent(q.tax);c.lastProduction=state.turn;
   const t=state.commerce.treasury[q.region];t.tax=money(t.tax+q.tax);t.tariff=money(t.tariff+q.tariff);issuer.enterprise.batches++;
   return q;
 }
 function fundedFirm(c,id,a,state,action){
   const r=recipes.find(x=>x.id===id),issuer=state.issuers;ledger(issuer);if(!r)throw Error("Unknown workshop.");let cost=0;
   if(action==="found"){cost=openFirm(c,id,a);business(c,id).level=1;business(c,id).windingDown=false;}
   else {if(!c.firms.includes(id))throw Error("Workshop not owned.");const b=business(c,id),w=c.workers[id];if(action==="expand"){if(b.level>=3||w?.arrears||b.windingDown)throw Error("Expansion unavailable.");cost=money(r.cost*setting(c.mode).fee*b.level);if(a.cash<cost)throw Error("Insufficient expansion capital.");a.cash=money(a.cash-cost);b.level++;}
   else if(action==='winddown'){if(b.windingDown)throw Error('Workshop already winding down.');if(w){while(w.count)fundedStaff(c,id,"dismiss",a,state);}b.windingDown=true;}
   else if(action==='resume'){if(!b.windingDown||w?.arrears||w?.accrued)throw Error('Settle wage obligations before resuming.');b.windingDown=false;}
   else if(action==="close"){if(w&&(w.arrears||w.accrued||w.count))throw Error("Dismiss staff and settle all wage obligations before closing.");c.firms=c.firms.filter(x=>x!==id);delete c.workers[id];}
   else throw Error("Unknown enterprise action.");}
   if(cost){inflow(issuer,"setup",cent(cost));business(c,id).setup+=cent(cost);}return cost;
 }
 // V.C regions represent aggregate buyers. Population weights are simulation parameters.
 const laborRegion={mill:"Commonwealth",textile:"Commonwealth",warehouse:"Commonwealth",metal:"Quella",artificer:"Quellia",construction:"Grand Duchy of Harm’s Way"};
 const populations=[4,3,2,2,2,2,3,1,2,1];
 const householdFields=["cash","income","wages","spent","lots","unmet","recruits","hires"];
 const regions=Object.keys(taxRates);
 const capacity=i=>populations[i]+3;
 function households(v){
   return v.households||(v.households={version:1,through:v.settledThrough,regions:Object.fromEntries(regions.map((name,i)=>[name,{...zeroFields(householdFields),recruits:capacity(i)}]))});
 }
 function validHouseholds(v){
   const h=v.households;if(h===undefined)return true;
   if(!h||h.version!==1||!Number.isSafeInteger(h.through)||h.through<0||h.through>v.settledThrough+1||!h.regions||Object.keys(h.regions).length!==regions.length)return false;
   let wages=0,cash=0;
   for(const [i,name] of regions.entries()){
     const x=h.regions[name];
     if(!nonnegative(x,householdFields)||x.recruits>capacity(i)||x.cash!==x.income+x.wages-x.spent)return false;
     wages+=x.wages;cash+=x.cash;
   }
   return Number.isSafeInteger(cash)&&wages<=(v.enterprise?.wages||0);
 }
 function householdCash(v){return Object.values(v.households?.regions||{}).reduce((sum,x)=>sum+x.cash,0);}
 function laborAvailable(state,id){
   const name=laborRegion[id];
   return state.issuers?.households?.regions[name]?.recruits??capacity(regions.indexOf(name));
 }
 function transferPay(v,id,n){
   const row=households(v).regions[laborRegion[id]];
   row.cash+=n;row.wages+=n;v.pool-=n;
 }
 function consumerStep(state,market,controls={}){
   const v=state.issuers,day=state.turn,h=households(v);
   if(day<=h.through)return;
   if(day!==v.settledThrough+1)throw Error("Missing household close.");
   h.through=day;
   if(controls.halted||controls.paused)return;
   const goods=state.commerce.goods;
   // Rotate priority when stock or commercial liquidity is scarce.
   for(let j=0;j<regions.length;j++){
     const i=(day+j)%regions.length,x=h.regions[regions[i]],weight=populations[i];
     if(day%12===0)x.recruits=Math.min(capacity(i),x.recruits+1+(x.cash>=1500?1:0));
     const income=Math.min(Math.max(0,v.pool-2500000),Math.max(0,weight*1600-x.cash),weight*135);
     x.income+=income;x.cash+=income;v.pool-=income;
     // Each region shops every third day. Rotate all six goods across shopping days.
     if((day+i)%3)continue;
     const code=recipes[(Math.floor(day/3)+i)%recipes.length].output;
     if(code==="CWM"&&Math.floor(day/18)%3)continue;
     const item=market.find(s=>s.code===code&&s.activeListing!==false),g=goods[code];
     if(!item||!g||controls.suspended?.includes(code))continue;
     const price=spotCents(item,g.inventory);
     const wanted=1+(weight>=3&&x.cash>=price*3?1:0);
     const qty=Math.min(wanted,Math.floor(x.cash/price),Math.max(0,Math.floor(g.inventory)-40));
     const cost=qty*price;
     x.spent+=cost;x.cash-=cost;v.pool+=cost;x.lots+=qty;x.unmet+=wanted-qty;g.inventory-=qty;
     item.supply=Math.max(25,Math.min(250,g.inventory));
   }
 }
 function fundedStaff(c,id,action,a,state){if(action==='hire'&&c.business?.[id]?.windingDown)throw Error('Workshop is winding down.');ledger(state.issuers);if(action==='hire'&&!laborAvailable(state,id))throw Error('No regional recruits available.');
   const n=staff(c,id,action,a);
   if(action==='hire'){const row=households(state.issuers).regions[laborRegion[id]];row.recruits--;row.hires++;}
   if(action==='dismiss'){const name=laborRegion[id],row=households(state.issuers).regions[name];row.recruits=Math.min(capacity(regions.indexOf(name)),row.recruits+1);}
   if(n){inflow(state.issuers,"wages",cent(n));business(c,id).wages+=cent(n);if(action==="pay")transferPay(state.issuers,id,cent(n));}return n;}
 function fundedPayroll(c,a,turn,state){const payments=[];
   const n=payroll(c,a,turn,(id,paid)=>{business(c,id).wages+=cent(paid);payments.push([id,cent(paid)]);});
   if(n)inflow(state.issuers,"wages",cent(n));
   for(const [id,amount] of payments)transferPay(state.issuers,id,amount);
   return n;}
 // Phase V.B: two potential operators compete for a funded recipe slot per six closes, plus a shortage-only slot.
 // The original recipe keys and owners are retained for backward-compatible saves.
 const industrialOwners=Object.freeze({mill:"Selden Grain Trust",textile:"Moth Syndicate",metal:"Ironbrace Ventures",artificer:"Glimmer Consortium",construction:"Crestvale Estates",warehouse:"Bushai Maritime Credit"});
 const industrialRivals=Object.freeze({mill:"Bushai Maritime Credit",textile:"Selden Grain Trust",metal:"Crestvale Estates",artificer:"Moth Syndicate",construction:"Ironbrace Ventures",warehouse:"Glimmer Consortium"});
 const industryKeys=id=>[id,id+":rival"];
 const industryRecipe=key=>key.split(":")[0];
 const industryOwner=key=>key.endsWith(":rival")?industrialRivals[industryRecipe(key)]:industrialOwners[key];
 const industrialFields=["reviews","skipped","lots","hires","dismissals","expansions"];
 const industryPolicy=()=>({...zeroFields(industrialFields),streak:0,lastReview:-1,lastDecision:"Founded"});
 const decisions=["Founded","Produced","Competing","Oversupply","Low margin","Inputs unavailable","Funding unavailable","Inactive","Wage arrears"];
 function validPolicy(p,turn){return !!p&&nonnegative(p,industrialFields)&&p.skipped<=p.reviews&&Number.isSafeInteger(p.streak)&&Math.abs(p.streak)<=12&&Number.isSafeInteger(p.lastReview)&&p.lastReview>=-1&&p.lastReview<=turn&&decisions.includes(p.lastDecision);}
 function validIndustry(industry,turn=Number.MAX_SAFE_INTEGER){
   return !!industry&&typeof industry==="object"&&!Array.isArray(industry)&&Object.entries(industry).every(([key,x])=>{
     const id=industryRecipe(key);
     if(x&&((x.closedAt!==undefined&&(!Number.isSafeInteger(x.closedAt)||x.closedAt<0||x.closedAt>turn))||(x.lastResult!==undefined&&!Number.isSafeInteger(x.lastResult))||(x.lossPeriods!==undefined&&(!Number.isSafeInteger(x.lossPeriods)||x.lossPeriods<0))))return false;
     if(!Object.hasOwn(industrialOwners,id)||!industryKeys(id).includes(key)||!x||!["relaxed","standard","hard"].includes(x.mode)||!Array.isArray(x.firms)||x.firms.length>1||x.firms.some(k=>k!==id)||!Number.isSafeInteger(x.lastProduction)||x.lastProduction< -1||x.lastProduction>turn||!Number.isSafeInteger(x.lastPayroll)||x.lastPayroll<0||x.lastPayroll>turn||!x.workers||!x.business||!validBusiness(x)||x.policy!==undefined&&!validPolicy(x.policy,turn))return false;
     if(Object.keys(x.business).some(k=>k!==id)||Object.keys(x.workers).length!==x.firms.length)return false;
     return x.firms.every(k=>{const w=x.workers[k];return !!x.business[k]&&w&&Number.isSafeInteger(w.count)&&w.count>=0&&w.count<=maxStaff&&[w.accrued,w.arrears].every(n=>Number.isFinite(n)&&n>=0&&n<=1e9);});
   });
 }
 function industryReport(state){
   const rows=Object.entries(state.commerce.industry||{}).map(([key,c])=>{const id=industryRecipe(key),p=c.policy||industryPolicy();return {id,key,owner:ownerOf(state,key),active:c.firms.includes(id),...c.business[id],staff:c.workers[id]?.count||0,arrears:c.workers[id]?.arrears||0,...p};});
   return rows.map(x=>{const lots=rows.filter(y=>y.id===x.id).reduce((n,y)=>n+y.lots,0);return {...x,share:lots?x.lots/lots:null};});
 }
 function industryStep(state,market,controls={}){
   const industry=state.commerce.industry||(state.commerce.industry={}),turn=state.turn,mode=state.commerce.campaign.mode;
   if(!validIndustry(industry,turn))throw Error("Invalid institutional workshop ledger.");
   for(const [key,c] of Object.entries(industry)){const a=state.profiles[ownerOf(state,key)];if(!a)continue;c.mode=mode;fundedPayroll(c,a,turn,state);}
   if(controls.halted||controls.paused)return;
   industryRecipeStep(state,market,controls,recipes[(turn-1)%recipes.length],industry,turn,mode);
   const extra=recipes[(turn+2)%recipes.length];
   // A mature industry can bid for a second, staggered slot only during material shortages.
   if((industry[extra.id]?.business[extra.id]?.batches||0)>=6&&state.commerce.goods[extra.output]?.inventory<=85)industryRecipeStep(state,market,controls,extra,industry,turn,mode);
 }
 function industryRecipeStep(state,market,controls,r,industry,turn,mode){
   const id=r.id,g=state.commerce.goods,keys=industryKeys(id);
   if([r.output,...Object.keys(r.inputs)].some(code=>controls.suspended?.includes(code)||!g[code]||!market.some(s=>s.code===code&&s.activeListing!==false)))return;
   if(keys.some(key=>industry[key]?.policy?.lastReview===turn||industry[key]?.lastProduction===turn))return;
   const quoted=(c,level,staff)=>fundedEstimate({...c,business:{[id]:{level}},workers:{[id]:{count:staff}}},id,market,state);
   // Price labor against the observed time between batches. Nine days is the
   // minimum conservative planning horizon even when a shortage creates an extra slot.
   const wageDays=c=>Math.max(9,Math.min(24,c.lastProduction<0?12:turn-c.lastProduction));
   const margin=(q,c)=>q.profit-wageDays(c)*q.dailyWages;
   const reason=(a,c,q)=>{
     if(!a||a.status==="inactive"||a.life?.phase==="Restructuring"||c.business[id]?.windingDown)return "Inactive";
     if(c.workers[id]?.arrears)return "Wage arrears";
     if(g[r.output].inventory>90||g[r.output].inventory+q.lots>10000)return "Oversupply";
     if(Object.entries(r.inputs).some(([code,n])=>g[code].inventory<50+n*q.level))return "Inputs unavailable";
     if(a.cash<1000+q.cost||!q.funded)return "Funding unavailable";
     if(margin(q,c)<2)return "Low margin";
     return null;
   };
   const candidates=[];
   for(const key of keys){
     const a=state.profiles[ownerOf(state,key)];if(!a)continue;
     let c=industry[key];
     if(!c||!c.firms.includes(id)){
       if(key!==id&&((industry[id]?.business[id]?.batches||0)<6||g[r.output].inventory>88))continue;
       if(c&&(c.closedAt===undefined||turn-c.closedAt<48))continue;
       c=c||{mode,firms:[],workers:{},business:{},lastPayroll:turn,lastProduction:-1};
       const q=c.closedAt!==undefined?quoted(c,1,0):fundedEstimate(c,id,market,state);
       if(!reason(a,c.closedAt!==undefined?{business:{},workers:{}}:c,q)&&a.cash>=1000+q.setup+q.cost)candidates.push({key,c,a,q,found:true});
       continue;
     }
     const p=c.policy||(c.policy=industryPolicy()),b=c.business[id],w=c.workers[id];
     let q=fundedEstimate(c,id,market,state),why=reason(a,c,q);
     p.reviews++;p.lastReview=turn;p.streak=why?Math.max(-12,Math.min(0,p.streak)-1):Math.min(12,Math.max(0,p.streak)+1);
     // Retrench staff after three adverse reviews; accrued/overdue wages remain payable.
     if(w.count&&(p.streak<=-3||why==="Inactive"||why==="Wage arrears")){
       const n=Math.min(2,w.count);for(let i=0;i<n;i++)fundedStaff(c,id,"dismiss",a,state);p.dismissals+=n;p.streak=0;q=fundedEstimate(c,id,market,state);why=reason(a,c,q);
     }
     if(why){p.skipped++;p.lastDecision=why;continue;}
     candidates.push({key,c,a,q,found:false});
   }
   // Longest-waiting viable producer wins the shared slot; an entrant must fund its own setup.
   // No extra production slot is created, and incumbent/rival ties are stable.
   candidates.sort((a,b)=>a.c.lastProduction-b.c.lastProduction||keys.indexOf(a.key)-keys.indexOf(b.key));
   const winner=candidates.shift();
   for(const x of candidates)if(!x.found){x.c.policy.skipped++;x.c.policy.lastDecision="Competing";}
   if(!winner)return;
   const {key,c,a}=winner;
   let q=winner.q;
   if(winner.found){fundedFirm(c,id,a,state,"found");industry[key]=c;if(c.closedAt!==undefined){delete c.closedAt;c.lossPeriods=0;note(a,turn,"Reopened "+id);}
     c.policy=c.policy||industryPolicy();c.policy.reviews++;c.policy.lastReview=turn;c.policy.streak=1;}
   else {
     const p=c.policy,b=c.business[id],w=c.workers[id],base=margin(q,c);
     // Reinvest only after sustained viable demand and demonstrated production, at most
     // one capital decision per winning review. Test the actual marginal quote before paying.
     if(p.streak>=4&&b.batches>=4&&g[r.output].inventory<=88){
       const expand=b.level<3?quoted(c,b.level+1,w.count):null,setup=money(r.cost*setting(mode).fee*b.level);
       const hire=w.count+2<=maxStaff&&laborAvailable(state,id)>=2?quoted(c,b.level,w.count+2):null;
       const canGrow=(v,cost)=>v&&margin(v,c)-base>=2&&cost/(margin(v,c)-base)<=36&&a.cash>=1000+cost+v.cost+wageDays(c)*v.dailyWages&&g[r.output].inventory+v.lots<=100&&!reason(a,c,v);
       const expansion=canGrow(expand,setup),recruitment=canGrow(hire,20);
       // Prefer the faster-payback investment instead of automatically purchasing fixed capacity.
       if(recruitment&&(!expansion||20/(margin(hire,c)-base)<setup/(margin(expand,c)-base))){for(let i=0;i<2;i++)fundedStaff(c,id,"hire",a,state);p.hires+=2;p.streak=0;}
       else if(expansion){fundedFirm(c,id,a,state,"expand");p.expansions++;p.streak=0;}
       q=fundedEstimate(c,id,market,state);
     }
   }
   const result=fundedOperate(c,id,a,state,market);c.policy.lots+=result.lots;c.policy.lastDecision="Produced";
 }
 function fundedLoan(a,amount,turn,state,action){const issuer=state.issuers;ledger(issuer);if(action==="borrow"){if(!Number.isSafeInteger(amount)||amount<1||a.bank.debt+amount>1000)throw Error("Loan must be whole Marks, within the ₥1,000 credit limit.");if(cent(amount)>Math.max(0,issuer.pool-2500000))throw Error("Commercial lender lacks liquidity.");borrow(a,amount,turn);outflow(issuer,"loans",cent(amount));}else if(action==="repay"){repay(a,amount);inflow(issuer,"repayments",cent(amount));}else throw Error("Invalid bank action.");}
 function merchantQuote(state,market,id){
   const r=physicalRoutes.find(x=>x.id===id),issuer=state.issuers,reg=issuer?.regional,cargo=market.find(s=>s.code===r?.code&&s.activeListing!==false),g=state.commerce.goods[r?.code];if(!r||!cargo||!g)throw Error("Unknown merchant route.");const stock=reg?.routes[id]?.inventory||0;
   const unit=spotCents(cargo,g.inventory),freight=Math.max(1,Math.round(unit*r.freightRate)),tariff=Math.round(unit*taxRates[r.to][1]),cost=unit+freight+tariff;
   // Destination bids rise when imported stock is scarce. Price spread can be negative.
   const sale=Math.max(1,Math.round(physicalBaseCents(cargo)*(1.05+.65*(1-stock/r.capacity)))),max=state.commerce.routeState[id]?Math.floor(Math.max(0,Math.min(r.capacity-stock,g.inventory-70,r.capacity-(state.commerce.shipments||[]).filter(x=>x.route===id&&x.turn===state.turn).reduce((n,x)=>n+x.qty,0),Math.floor(Math.max(0,(issuer?.pool||0)-2500000)/sale)))):0;
   return {route:r,unit,freight,tariff,cost,sale,max,stock};
 }
 function merchantTrade(c,a,state,market,id,qty){
   if(c.lastProduction===state.turn)throw Error("One commercial batch or merchant shipment per market turn.");
   const issuer=state.issuers,q=merchantQuote(state,market,id),r=q.route;if(!Number.isSafeInteger(qty)||qty<1||qty>q.max)throw Error("Quantity exceeds route, stock, or funded demand.");const cost=q.cost*qty,revenue=q.sale*qty,tax=Math.round(Math.max(0,revenue-cost)*taxRates[r.to][0]);if(cent(a.cash)<cost)throw Error("Insufficient merchant working capital.");
   ledger(issuer);const reg=issuer.regional||(issuer.regional=createRegional(state.turn));if(reg.through!==state.turn)throw Error("Regional market must be settled first.");
   const cargo=market.find(s=>s.code===r.code),g=state.commerce.goods[r.code],x=reg.routes[id];inflow(issuer,"merchantCosts",cost);const shipment=dispatchCargo(state.commerce,issuer,reg,r,cargo,g,x,qty,q.unit,q.freight,q.tariff,state.turn);shipment.merchant=true;
   outflow(issuer,"merchantSales",revenue);publicReceipt(issuer,r.to,tax,0);a.cash=money(a.cash+(revenue-cost-tax)/100);
   const m=c.merchant||(c.merchant=zeroFields(["orders","lots","revenue","cost","tax"]));m.orders++;m.lots+=qty;m.revenue+=revenue;m.cost+=cost;m.tax+=tax;c.lastProduction=state.turn;issuer.enterprise.merchantOrders++;issuer.enterprise.merchantLots+=qty;
   if(!validRegional(reg))throw Error("Regional trade invariant failed.");return {qty,cost:cost/100,revenue:revenue/100,tax:tax/100,profit:(revenue-cost-tax)/100};
 }
 function bankDesk(c,id,a,action,amount){const b=c.accounts[id];if(!desks.some(d=>d.id===id)||!b||!Number.isFinite(amount)||amount<=0||amount>1e6||money(amount)!==amount)throw Error("Invalid banking request.");if(action==="deposit"){if(a.cash<amount)throw Error("Insufficient cash.");a.cash-=amount;b.cash+=amount;b.deposit+=amount;}else if(action==="withdraw"){if(b.deposit<amount||b.cash<amount)throw Error("Insufficient deposit or bank liquidity.");a.cash+=amount;b.cash-=amount;b.deposit-=amount;}else if(action==="loan"){if(b.debt+amount>1000||b.cash<amount)throw Error("Desk credit or liquidity limit.");a.cash+=amount;b.cash-=amount;b.debt+=amount;}else if(action==="repayment"){if(b.debt<amount||a.cash<amount)throw Error("Repayment exceeds debt or cash.");a.cash-=amount;b.cash+=amount;b.debt-=amount;}else throw Error("Unknown action.");a.cash=money(a.cash);for(const k of ["cash","debt","deposit"])b[k]=money(b[k]);}
 function bankTick(c,turn){if(turn<=c.lastBankTurn)return;const periods=Math.min(1000,Math.floor(turn/12)-Math.floor(c.lastBankTurn/12)),d=setting(c.mode);for(const desk of desks){const b=c.accounts[desk.id];for(let i=0;i<periods;i++){b.debt=money(Math.min(1e9,b.debt*(1+desk.loan*d.loan/.02)));b.deposit=money(Math.min(1e9,b.deposit*(1+desk.deposit*d.deposit/.008)));}}c.lastBankTurn=turn;}
 function sharedCampaign(raw,mode){const c=localCampaign(raw);c.mode=mode;for(const b of Object.values(c.accounts))b.cash=0;return c;}
 function sharedDesk(c,reserves,id,a,action,amount){if(!desks.some(d=>d.id===id)||!Number.isFinite(reserves[id]))throw Error("Unknown bank desk.");const b=c.accounts[id];b.cash=reserves[id];try{bankDesk(c,id,a,action,amount);reserves[id]=b.cash;}finally{b.cash=0;}}
 function readClaims(storage){try{return netClaims(localCampaign(JSON.parse(storage.getItem("fmxEconomyV2")||"null")?.commerce?.campaign));}catch{return 0;}}
 function netClaims(c){return money(Object.values(c.accounts).reduce((n,b)=>n+b.deposit-b.debt,0)-Object.values(c.workers||{}).reduce((n,w)=>n+w.arrears+(w.accrued||0),0));}
 function restore(m,raw){const goods={};for(const s of m.filter(x=>["Grain","Mining","Commerce","Magical","Infrastructure"].includes(x.sector))){const v=raw?.goods?.[s.code];goods[s.code]={inventory:Number.isFinite(v?.inventory)?Math.max(0,Math.min(10000,v.inventory)):100,production:baseline(s.code).production,consumption:baseline(s.code).consumption};}if(raw?.industry!==undefined&&!validIndustry(raw.industry))throw Error('Invalid institutional workshop ledger.');return {goods,industry:JSON.parse(JSON.stringify(raw?.industry||{})),treasury:fiscal(raw?.treasury),campaign:localCampaign(raw?.campaign),shipments:Array.isArray(raw?.shipments)?raw.shipments.slice(-30):[],routeState:Object.fromEntries(routes.map(r=>[r.id,raw?.routeState?.[r.id]===false?false:true]))};}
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
 // V.D. Resolve subsidiaries through subsequent mergers without rewriting their history.
 function parentOf(profiles,name){
   const seen=new Set();
   while(profiles[name]?.life?.parent){
     if(seen.has(name))throw Error("Circular ownership.");
     seen.add(name);name=profiles[name].life.parent;
   }
   return name;
 }
 function ownerOf(state,key){return parentOf(state.profiles,industryOwner(key));}
 const phases=["Operating","Restructuring","Bankrupt","Merged","Acquired"];
 function lifeOf(p){
   return p.life||(p.life={phase:"Operating",parent:null,stress:0,score:75,review:0,since:0,restarts:0});
 }
 function validLife(profiles,turn,names){
   if(!profiles)return false;
   for(const [name,p] of Object.entries(profiles)){
     const x=p?.life;if(x===undefined)continue;
     if(!names.includes(name)||!x||!phases.includes(x.phase)||!nonnegative(x,["score","stress","review","since","restarts"])||x.score>100||x.since>turn||x.review>turn)return false;
     const absorbed=["Merged","Acquired"].includes(x.phase);
     if(absorbed?(!names.includes(x.parent)||!Object.hasOwn(profiles,x.parent)):x.parent!==null)return false;
     if((absorbed||x.phase==="Bankrupt")!==(p.status==="inactive"))return false;
     try{parentOf(profiles,name);}catch{return false;}
   }
   return true;
 }
 function note(p,day,message){p.history.push("[Turn "+day+"] "+message);p.history=p.history.slice(-50);}
 function workshops(state,name){return Object.entries(state.commerce.industry).filter(([key])=>ownerOf(state,key)===name);}
 function claims(state,name){
   return money(workshops(state,name).reduce((sum,[key,c])=>{
     const w=c.workers[industryRecipe(key)];return sum+(w?.arrears||0)+(w?.accrued||0);
   },0));
 }
 function markedPrice(s,state){
   const e=typeof module!=="undefined"?require("./economy.js"):FMXEconomy;
   return s.price+(state?e.accrued(state,s):0);
 }
 function corporateReport(state,market){
   return Object.entries(state.profiles).map(([name,p])=>{
     const debt=claims(state,name),net=money(p.cash+market.reduce((n,s)=>n+(p.holdings[s.code]||0)*markedPrice(s,state),0)-debt);
     const phase=p.life?.phase||(p.status==="inactive"?"Inactive":"Operating");
     return {name,phase,net,debt,cash:p.cash,score:p.life?.score??75,parent:p.life?.parent,
       rating:phase==="Bankrupt"?"D":phase!=="Operating"?"Under review":net>=20000&&p.cash>=3000?"A":net>=5000&&p.cash>=1000?"B":"C"};
   });
 }
 function combinationAllowed(a,b,market,caps={},suspended=[]){
   return market.every(s=>{
     const source=a.holdings[s.code]||0, target=b.holdings[s.code]||0;
     if(!source)return true;
     if(suspended.includes(s.code))return false;
     const cap=caps[s.code]??s.issuedUnits;
     return s.activeListing===false||!Number.isSafeInteger(cap)||source+target<=Math.floor(cap*.25);
   });
 }
 function reviewCompanies(state,market,controls){
   const day=state.turn,profiles=state.profiles;
   if(day%12||controls.halted||controls.paused)return;
   const values=corporateReport(state,market);
   for(const {name,net,debt} of values){
     const p=profiles[name];if(p.status==="inactive"&&p.life?.phase!=="Bankrupt")continue;
     const x=lifeOf(p);if(x.review>=day)continue;x.review=day;
     const owned=workshops(state,name);
     const sponsors=Object.keys(profiles).filter(k=>k!==name&&profiles[k].status!=="inactive"&&
       (profiles[k].life?.phase||"Operating")==="Operating"&&profiles[k].cash>=8000+debt+Math.max(0,net))
       .sort((a,b)=>profiles[b].cash-profiles[a].cash);
     if(x.phase==="Bankrupt"){
       if(day-x.since<72||!sponsors.length)continue;
       const donor=profiles[sponsors[0]],amount=money(2000+debt);
       donor.cash=money(donor.cash-amount);p.cash=money(p.cash+amount);
       delete p.status;x.phase="Operating";x.stress=0;x.since=day;x.restarts++;
       note(donor,day,"Rescue contribution to "+name+" ₥"+amount);
       note(p,day,"Recapitalized by "+sponsors[0]+" ₥"+amount);
       for(const [key,c] of owned){const id=industryRecipe(key);if(c.workers[id]?.arrears)fundedStaff(c,id,"pay",p,state);}
       continue;
     }
     const distressed=net<=1000||p.cash<500+debt||owned.some(([k,c])=>c.workers[industryRecipe(k)]?.arrears);
     x.stress=distressed?x.stress+1:0;x.score=Math.max(0,Math.min(100,x.score+(distressed?-12:1)));
     if(!distressed&&x.phase==="Restructuring"){x.phase="Operating";x.since=day;note(p,day,"Returned to normal trading.");}
     if(distressed&&x.phase==="Operating"){x.phase="Restructuring";x.since=day;note(p,day,"Liquidity review. Sales only until recovery.");}
     for(const [key,c] of owned){
       const id=industryRecipe(key),w=c.workers[id],b=c.business[id];if(!w||!b)continue;
       const result=b.revenue-b.cost-b.tax-b.wages;
       if(result<(c.lastResult??result))c.lossPeriods=(c.lossPeriods||0)+1;
       else c.lossPeriods=0;
       c.lastResult=result;
       if((x.stress>=2||c.lossPeriods>=3)&&!b.windingDown){
         if(c.policy)c.policy.dismissals+=w.count;
         fundedFirm(c,id,p,state,"winddown");note(p,day,"Winding down "+id);
       }
       if(b.windingDown&&!w.arrears&&!w.accrued&&!w.count){
         fundedFirm(c,id,p,state,"close");c.closedAt=day;note(p,day,"Closed "+id);
       }
     }
     if(x.stress<3)continue;
     if(net<=0||(!sponsors.length&&net<=1000)){
       p.status="inactive";x.phase="Bankrupt";x.since=day;note(p,day,"Insolvent. Outstanding claims retained.");
     }else if(sponsors.length&&Object.values(profiles).filter(a=>a.status!=="inactive").length>4){
       const buyer=sponsors.find(k=>combinationAllowed(p,profiles[k],market,state.issueCaps,controls.suspended));
       if(!buyer)continue; // remain in restructuring; try another sponsor at the next review
       reorganize(profiles,market,net>500?"acquire":"merge",name,buyer,day,debt,state.issueCaps,controls.suspended,state);
       // The receiving company has changed its balance sheet during this review.
       lifeOf(profiles[buyer]).review=day;
     }
   }
 }
 function reorganize(profiles,market,action,source,target,turn,debt=0,caps={},suspended=[],state){
  const a=Object.hasOwn(profiles,source)?profiles[source]:null,b=Object.hasOwn(profiles,target)?profiles[target]:null;if(!a||a.status==="inactive")throw Error("Institution unavailable.");
  const value=Math.max(0,money(a.cash+market.reduce((n,s)=>n+(a.holdings[s.code]||0)*markedPrice(s,state),0)-debt));
  if(action==="bankrupt"){if(value>1000)throw Error("Bankruptcy requires equity at or below ₥1,000.");a.status="inactive";Object.assign(lifeOf(a),{phase:"Bankrupt",since:turn});note(a,turn,"Bankrupt. Assets frozen pending recovery.");return;}
  if(!["merge","acquire"].includes(action)||!b||a===b||b.status==="inactive")throw Error("Choose two distinct active institutions.");
  if(!combinationAllowed(a,b,market,caps,suspended))throw Error("Combination exceeds institutional ownership limit or transfers suspended securities.");
  if(action==="acquire"){if(b.cash<value)throw Error("Acquirer cannot fund purchase.");b.cash=money(b.cash-value);a.history.push("[Turn "+turn+"] Acquisition consideration "+value+" paid to exiting owners.");}
  b.cash=money(b.cash+a.cash);for(const [code,qty] of Object.entries(a.holdings))b.holdings[code]=(b.holdings[code]||0)+qty;
  a.cash=action==="acquire"?value:0;a.holdings={};a.status="inactive";Object.assign(lifeOf(a),{phase:action==="acquire"?"Acquired":"Merged",parent:target,since:turn});a.history.push("[Turn "+turn+"] "+action+" into "+target);b.history.push("[Turn "+turn+"] "+action+" of "+source);a.history=a.history.slice(-50);b.history=b.history.slice(-50);
 }
 return {reviewCompanies,corporateReport,combinationAllowed,validLife,consumerStep,validHouseholds,householdCash,laborAvailable,laborRegion,taxRates,fiscal,wage,maxStaff,staff,payroll,date,yearTurns,months,restoreHistory,closeHistory,annual,routes,physicalRoutes,createRegional,validRegional,regionalTotals,paidShipments,validBusiness,validEnterprise,enterpriseTotals,recycleEnterprise,fundedEstimate,fundedOperate,fundedFirm,fundedStaff,fundedPayroll,fundedLoan,merchantQuote,merchantTrade,physicalBaseCents,spotCents,validIndustry,industryStep,industryReport,recipes,desks,difficulty,setting,localCampaign,manufacturing,openFirm,estimate,operate,bankDesk,sharedCampaign,sharedDesk,bankTick,netClaims,readClaims,lotPrice,restore,step,ship,bank,borrow,repay,interest,reorganize};
})();if(typeof module!=="undefined")module.exports=FMXCommerce;


