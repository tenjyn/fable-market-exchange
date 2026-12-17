const SECURITIES = [
  { code: "WHT", name: "Wheat Futures", price: 120, desc: "Grain commodity.", sector: "Grain", volatility: 0.03, region: "Commonwealth" },
  { code: "OBL", name: "Oswald Bonds", price: 200, desc: "Infrastructure bond.", sector: "Infrastructure", volatility: 0.02, region: "Grand Duchy of Harm’s Way" },
  { code: "FMR", name: "Fae Mirror Shards", price: 350, desc: "Luxury magical good.", sector: "Magical", volatility: 0.08, region: "Evergolds and Silvershaes" },
  { code: "CNT", name: "Cattle Contracts", price: 160, desc: "Livestock asset.", sector: "Grain", volatility: 0.025, region: "Commonwealth" },
  { code: "BNS", name: "Beans Scrip", price: 95, desc: "Staple commodity.", sector: "Grain", volatility: 0.04, region: "Commonwealth" },
  { code: "CRN", name: "Corn Contracts", price: 110, desc: "Food staple.", sector: "Grain", volatility: 0.035, region: "Seldenia" },
  { code: "GHM", name: "Golem Housing Mortgages", price: 280, desc: "Magical construction credit.", sector: "Infrastructure", volatility: 0.06, region: "Grand Duchy of Harm’s Way" },
  { code: "LLF", name: "Living Lumber Futures", price: 210, desc: "Fey-grown timber.", sector: "Magical", volatility: 0.05, region: "Frog Kingdoms" },
  { code: "SLK", name: "Sunleaf Kettles", price: 75, desc: "Alchemical ingredient.", sector: "Magical", volatility: 0.07, region: "Quella" },
  { code: "BRK", name: "Barony Roadkeepers Bond", price: 180, desc: "Civic infrastructure bond.", sector: "Infrastructure", volatility: 0.03, region: "Thirty Thousand Baronies" },
  { code: "PRL", name: "Pearl Contracts", price: 260, desc: "Luxury marine goods.", sector: "Magical", volatility: 0.04, region: "Evergolds and Silvershaes" },
  { code: "SRL", name: "Salt Rail Shares", price: 190, desc: "Transportation network.", sector: "Infrastructure", volatility: 0.05, region: "Sandust Republic" },
  { code: "HMP", name: "Hemp Contracts", price: 105, desc: "Versatile fiber commodity.", sector: "Grain", volatility: 0.032, region: "Seldenia" },
  { code: "ALC", name: "Alchemist Supplies", price: 90, desc: "Basic alchemical reagents.", sector: "Magical", volatility: 0.06, region: "Quellia" },
  { code: "IRN", name: "Ironclad Rail Bonds", price: 175, desc: "Heavy transport infrastructure.", sector: "Infrastructure", volatility: 0.045, region: "Grand Duchy of Harm’s Way" },
  { code: "SPC", name: "Spice Caravans", price: 145, desc: "Exotic spice shipments.", sector: "Grain", volatility: 0.05, region: "Sandust Republic" },
  { code: "DRG", name: "Dragon Hoard Notes", price: 400, desc: "Treasure-backed notes.", sector: "Magical", volatility: 0.09, region: "Evergolds and Silvershaes" },
  {"code":"CWC","name":"Commonwealth Warehouse Certificates","price":165,"desc":"Storage and distribution receipts.","sector":"Commerce","volatility":0.026,"region":"Commonwealth"},
  {"code":"CWT","name":"Commonwealth Textile Shares","price":140,"desc":"Textile workshops and cloth merchants.","sector":"Commerce","volatility":0.04,"region":"Commonwealth"},
  {"code":"CWM","name":"Commonwealth Milling Notes","price":115,"desc":"Grain processing and milling.","sector":"Grain","volatility":0.025,"region":"Commonwealth"},
  {"code":"CWP","name":"Commonwealth Market Stall Bonds","price":90,"desc":"Market facilities and commercial stalls.","sector":"Infrastructure","volatility":0.02,"region":"Commonwealth"},
  {"code":"HWS","name":"Harm’s Way Shipyard Shares","price":245,"desc":"Ship construction and repair.","sector":"Maritime","volatility":0.045,"region":"Grand Duchy of Harm’s Way"},
  {"code":"HWC","name":"Harm’s Way Commercial Credit","price":210,"desc":"Commercial lending certificates.","sector":"Finance","volatility":0.025,"region":"Grand Duchy of Harm’s Way"},
  {"code":"HWT","name":"Ducal Transit Notes","price":155,"desc":"Transport infrastructure financing.","sector":"Infrastructure","volatility":0.028,"region":"Grand Duchy of Harm’s Way"},
  {"code":"BRM","name":"Baronial Mercenary Contracts","price":185,"desc":"Contracted security services.","sector":"Commerce","volatility":0.055,"region":"Thirty Thousand Baronies"},
  {"code":"BRC","name":"Baronial Copper Receipts","price":135,"desc":"Copper traded through regional markets.","sector":"Mining","volatility":0.045,"region":"Thirty Thousand Baronies"},
  {"code":"BRG","name":"Baronial Guild Shares","price":150,"desc":"Guild-backed commercial participation.","sector":"Commerce","volatility":0.038,"region":"Thirty Thousand Baronies"},
  {"code":"SDT","name":"Sandust Date Contracts","price":85,"desc":"Date harvest deliveries.","sector":"Grain","volatility":0.04,"region":"Sandust Republic"},
  {"code":"SDW","name":"Sandust Caravan Water Credits","price":105,"desc":"Water provision along caravan routes.","sector":"Commerce","volatility":0.05,"region":"Sandust Republic"},
  {"code":"SDF","name":"Sandust Freight Notes","price":160,"desc":"Caravan freight financing.","sector":"Infrastructure","volatility":0.044,"region":"Sandust Republic"},
  {"code":"QLI","name":"Quellan Iron Contracts","price":190,"desc":"Processed iron deliveries.","sector":"Mining","volatility":0.045,"region":"Quella"},
  {"code":"QLT","name":"Quellan Toolworks Shares","price":175,"desc":"Toolmaking and metal workshops.","sector":"Commerce","volatility":0.035,"region":"Quella"},
  {"code":"QLB","name":"Quellan Treasury Notes","price":205,"desc":"Fictional treasury credit instrument.","sector":"Finance","volatility":0.024,"region":"Quella"},
  {"code":"QIA","name":"Quellian Artificer Shares","price":240,"desc":"Artificer workshops.","sector":"Magical","volatility":0.07,"region":"Quellia"},
  {"code":"QIG","name":"Quellian Glass Contracts","price":125,"desc":"Glassmaking and merchant inventories.","sector":"Commerce","volatility":0.045,"region":"Quellia"},
  {"code":"QIB","name":"Quellian Treasury Notes","price":195,"desc":"Fictional treasury credit instrument.","sector":"Finance","volatility":0.03,"region":"Quellia"},
  {"code":"EGS","name":"Evergold Shipping Shares","price":280,"desc":"Maritime freight participation.","sector":"Maritime","volatility":0.05,"region":"Evergolds and Silvershaes"},
  {"code":"EGV","name":"Evergold Vintage Contracts","price":225,"desc":"Luxury vintages.","sector":"Commerce","volatility":0.055,"region":"Evergolds and Silvershaes"},
  {"code":"SST","name":"Silvershae Silver Receipts","price":215,"desc":"Silver commodity receipts.","sector":"Mining","volatility":0.055,"region":"Evergolds and Silvershaes"},
  {"code":"FGR","name":"Frog Kingdom Rice Contracts","price":95,"desc":"Wetland rice deliveries.","sector":"Grain","volatility":0.035,"region":"Frog Kingdoms"},
  {"code":"FGC","name":"Royal Frog Credit Notes","price":155,"desc":"Bank credit certificates.","sector":"Finance","volatility":0.025,"region":"Frog Kingdoms"},
  {"code":"FGH","name":"Frog Kingdom Reed Contracts","price":75,"desc":"Reed and fiber supplies.","sector":"Commerce","volatility":0.04,"region":"Frog Kingdoms"},
  {"code":"SLP","name":"Seldenian Paper Shares","price":110,"desc":"Paper workshops and distribution.","sector":"Commerce","volatility":0.035,"region":"Seldenia"},
  {"code":"SLM","name":"Seldenian Manufacturing Shares","price":185,"desc":"Manufacturing enterprise shares.","sector":"Commerce","volatility":0.043,"region":"Seldenia"},
  {"code":"SLB","name":"Seldenian Infrastructure Notes","price":170,"desc":"Civic works financing.","sector":"Infrastructure","volatility":0.027,"region":"Seldenia"},
  {"code":"LWI","name":"Leviathan Iron Ore Receipts","price":130,"desc":"Ore from independent mining colonies.","sector":"Mining","volatility":0.075,"region":"Leviathan Waste"},
  {"code":"LWC","name":"Leviathan Crystal Contracts","price":310,"desc":"Unusual crystal deliveries.","sector":"Magical","volatility":0.1,"region":"Leviathan Waste"},
  {"code":"LWM","name":"Leviathan Mining Equipment Shares","price":200,"desc":"Mining equipment and supply companies.","sector":"Mining","volatility":0.065,"region":"Leviathan Waste"},
  {"code":"LWS","name":"Waste Supply Convoy Notes","price":165,"desc":"Supply logistics financing.","sector":"Infrastructure","volatility":0.065,"region":"Leviathan Waste"},
  {"code":"LWR","name":"Leviathan Mineral Concessions","price":275,"desc":"Speculative mineral extraction rights.","sector":"Mining","volatility":0.09,"region":"Leviathan Waste"},
  {"code":"CWO","name":"Commonwealth Orchard Receipts","price":90,"desc":"Provisional commercial listing: Commonwealth Orchard Receipts. Simulation only.","sector":"Grain","volatility":0.035,"region":"Commonwealth"},
  {"code":"CWL","name":"Commonwealth Loom Shares","price":135,"desc":"Provisional commercial listing: Commonwealth Loom Shares. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Commonwealth"},
  {"code":"CWF","name":"Commonwealth Freight Certificates","price":155,"desc":"Provisional commercial listing: Commonwealth Freight Certificates. Simulation only.","sector":"Infrastructure","volatility":0.03,"region":"Commonwealth"},
  {"code":"CWB","name":"Commonwealth Merchant Credit","price":190,"desc":"Provisional commercial listing: Commonwealth Merchant Credit. Simulation only.","sector":"Finance","volatility":0.025,"region":"Commonwealth"},
  {"code":"CWV","name":"Commonwealth Vegetable Contracts","price":80,"desc":"Provisional commercial listing: Commonwealth Vegetable Contracts. Simulation only.","sector":"Grain","volatility":0.035,"region":"Commonwealth"},
  {"code":"DHF","name":"Ducal Foundry Shares","price":180,"desc":"Provisional commercial listing: Ducal Foundry Shares. Simulation only.","sector":"Mining","volatility":0.065,"region":"Grand Duchy of Harm’s Way"},
  {"code":"DHP","name":"Ducal Port Certificates","price":210,"desc":"Provisional commercial listing: Ducal Port Certificates. Simulation only.","sector":"Maritime","volatility":0.05,"region":"Grand Duchy of Harm’s Way"},
  {"code":"DHA","name":"Ducal Artisan Receipts","price":145,"desc":"Provisional commercial listing: Ducal Artisan Receipts. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Grand Duchy of Harm’s Way"},
  {"code":"DHB","name":"Ducal Bridge Notes","price":175,"desc":"Provisional commercial listing: Ducal Bridge Notes. Simulation only.","sector":"Infrastructure","volatility":0.03,"region":"Grand Duchy of Harm’s Way"},
  {"code":"DHC","name":"Ducal Cargo Insurance","price":200,"desc":"Provisional commercial listing: Ducal Cargo Insurance. Simulation only.","sector":"Finance","volatility":0.025,"region":"Grand Duchy of Harm’s Way"},
  {"code":"BRT","name":"Baronial Tin Receipts","price":125,"desc":"Provisional commercial listing: Baronial Tin Receipts. Simulation only.","sector":"Mining","volatility":0.065,"region":"Thirty Thousand Baronies"},
  {"code":"BRS","name":"Baronial Stone Contracts","price":110,"desc":"Provisional commercial listing: Baronial Stone Contracts. Simulation only.","sector":"Mining","volatility":0.065,"region":"Thirty Thousand Baronies"},
  {"code":"BRF","name":"Baronial Ferry Shares","price":155,"desc":"Provisional commercial listing: Baronial Ferry Shares. Simulation only.","sector":"Maritime","volatility":0.05,"region":"Thirty Thousand Baronies"},
  {"code":"BRL","name":"Baronial Linen Receipts","price":95,"desc":"Provisional commercial listing: Baronial Linen Receipts. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Thirty Thousand Baronies"},
  {"code":"BRB","name":"Baronial Commercial Notes","price":160,"desc":"Provisional commercial listing: Baronial Commercial Notes. Simulation only.","sector":"Finance","volatility":0.025,"region":"Thirty Thousand Baronies"},
  {"code":"SDS","name":"Sandust Salt Contracts","price":105,"desc":"Provisional commercial listing: Sandust Salt Contracts. Simulation only.","sector":"Mining","volatility":0.065,"region":"Sandust Republic"},
  {"code":"SDC","name":"Sandust Caravan Shares","price":175,"desc":"Provisional commercial listing: Sandust Caravan Shares. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Sandust Republic"},
  {"code":"SDG","name":"Sandust Glass Receipts","price":130,"desc":"Provisional commercial listing: Sandust Glass Receipts. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Sandust Republic"},
  {"code":"SDL","name":"Sandust Leather Contracts","price":115,"desc":"Provisional commercial listing: Sandust Leather Contracts. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Sandust Republic"},
  {"code":"SDB","name":"Sandust Merchant Notes","price":165,"desc":"Provisional commercial listing: Sandust Merchant Notes. Simulation only.","sector":"Finance","volatility":0.025,"region":"Sandust Republic"},
  {"code":"QLC","name":"Quellan Charcoal Receipts","price":85,"desc":"Provisional commercial listing: Quellan Charcoal Receipts. Simulation only.","sector":"Mining","volatility":0.065,"region":"Quella"},
  {"code":"QLS","name":"Quellan Steel Contracts","price":200,"desc":"Provisional commercial listing: Quellan Steel Contracts. Simulation only.","sector":"Mining","volatility":0.065,"region":"Quella"},
  {"code":"QLM","name":"Quellan Mill Shares","price":115,"desc":"Provisional commercial listing: Quellan Mill Shares. Simulation only.","sector":"Grain","volatility":0.035,"region":"Quella"},
  {"code":"QLF","name":"Quellan Freight Shares","price":155,"desc":"Provisional commercial listing: Quellan Freight Shares. Simulation only.","sector":"Infrastructure","volatility":0.03,"region":"Quella"},
  {"code":"QLR","name":"Quellan Merchant Credit","price":180,"desc":"Provisional commercial listing: Quellan Merchant Credit. Simulation only.","sector":"Finance","volatility":0.025,"region":"Quella"},
  {"code":"QIC","name":"Quellian Crystal Receipts","price":230,"desc":"Provisional commercial listing: Quellian Crystal Receipts. Simulation only.","sector":"Magical","volatility":0.08,"region":"Quellia"},
  {"code":"QIP","name":"Quellian Pottery Shares","price":120,"desc":"Provisional commercial listing: Quellian Pottery Shares. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Quellia"},
  {"code":"QIF","name":"Quellian Freight Notes","price":160,"desc":"Provisional commercial listing: Quellian Freight Notes. Simulation only.","sector":"Infrastructure","volatility":0.03,"region":"Quellia"},
  {"code":"QIM","name":"Quellian Manuscript Shares","price":145,"desc":"Provisional commercial listing: Quellian Manuscript Shares. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Quellia"},
  {"code":"QIR","name":"Quellian Commercial Credit","price":175,"desc":"Provisional commercial listing: Quellian Commercial Credit. Simulation only.","sector":"Finance","volatility":0.025,"region":"Quellia"},
  {"code":"EGO","name":"Evergold Orchard Contracts","price":140,"desc":"Provisional commercial listing: Evergold Orchard Contracts. Simulation only.","sector":"Grain","volatility":0.035,"region":"Evergolds and Silvershaes"},
  {"code":"EGT","name":"Evergold Tapestry Shares","price":220,"desc":"Provisional commercial listing: Evergold Tapestry Shares. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Evergolds and Silvershaes"},
  {"code":"EGP","name":"Evergold Port Certificates","price":260,"desc":"Provisional commercial listing: Evergold Port Certificates. Simulation only.","sector":"Maritime","volatility":0.05,"region":"Evergolds and Silvershaes"},
  {"code":"SSM","name":"Silvershae Metalworks Shares","price":190,"desc":"Provisional commercial listing: Silvershae Metalworks Shares. Simulation only.","sector":"Mining","volatility":0.065,"region":"Evergolds and Silvershaes"},
  {"code":"SSB","name":"Silvershae Merchant Credit","price":175,"desc":"Provisional commercial listing: Silvershae Merchant Credit. Simulation only.","sector":"Finance","volatility":0.025,"region":"Evergolds and Silvershaes"},
  {"code":"FGF","name":"Frog Kingdom Fish Contracts","price":85,"desc":"Provisional commercial listing: Frog Kingdom Fish Contracts. Simulation only.","sector":"Maritime","volatility":0.05,"region":"Frog Kingdoms"},
  {"code":"FGM","name":"Frog Kingdom Marsh Herb Receipts","price":125,"desc":"Provisional commercial listing: Frog Kingdom Marsh Herb Receipts. Simulation only.","sector":"Magical","volatility":0.08,"region":"Frog Kingdoms"},
  {"code":"FGP","name":"Frog Kingdom Pottery Shares","price":95,"desc":"Provisional commercial listing: Frog Kingdom Pottery Shares. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Frog Kingdoms"},
  {"code":"FGT","name":"Frog Kingdom Transit Notes","price":120,"desc":"Provisional commercial listing: Frog Kingdom Transit Notes. Simulation only.","sector":"Infrastructure","volatility":0.03,"region":"Frog Kingdoms"},
  {"code":"FGB","name":"Frog Kingdom Grain Certificates","price":100,"desc":"Provisional commercial listing: Frog Kingdom Grain Certificates. Simulation only.","sector":"Grain","volatility":0.035,"region":"Frog Kingdoms"},
  {"code":"SLW","name":"Seldenian Wool Receipts","price":105,"desc":"Provisional commercial listing: Seldenian Wool Receipts. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Seldenia"},
  {"code":"SLO","name":"Seldenian Oat Contracts","price":90,"desc":"Provisional commercial listing: Seldenian Oat Contracts. Simulation only.","sector":"Grain","volatility":0.035,"region":"Seldenia"},
  {"code":"SLT","name":"Seldenian Toolworks Shares","price":165,"desc":"Provisional commercial listing: Seldenian Toolworks Shares. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Seldenia"},
  {"code":"SLF","name":"Seldenian Freight Notes","price":155,"desc":"Provisional commercial listing: Seldenian Freight Notes. Simulation only.","sector":"Infrastructure","volatility":0.03,"region":"Seldenia"},
  {"code":"SLC","name":"Seldenian Merchant Credit","price":180,"desc":"Provisional commercial listing: Seldenian Merchant Credit. Simulation only.","sector":"Finance","volatility":0.025,"region":"Seldenia"},
  {"code":"LWT","name":"Waste Tin Receipts","price":140,"desc":"Provisional commercial listing: Waste Tin Receipts. Simulation only.","sector":"Mining","volatility":0.065,"region":"Leviathan Waste"},
  {"code":"LWP","name":"Waste Prospecting Shares","price":240,"desc":"Provisional commercial listing: Waste Prospecting Shares. Simulation only.","sector":"Mining","volatility":0.065,"region":"Leviathan Waste"},
  {"code":"LWA","name":"Waste Alchemical Mineral Contracts","price":290,"desc":"Provisional commercial listing: Waste Alchemical Mineral Contracts. Simulation only.","sector":"Magical","volatility":0.08,"region":"Leviathan Waste"},
  {"code":"LWD","name":"Waste Depot Certificates","price":170,"desc":"Provisional commercial listing: Waste Depot Certificates. Simulation only.","sector":"Commerce","volatility":0.04,"region":"Leviathan Waste"},
  {"code":"LWB","name":"Waste Convoy Credit Notes","price":210,"desc":"Provisional commercial listing: Waste Convoy Credit Notes. Simulation only.","sector":"Finance","volatility":0.025,"region":"Leviathan Waste"}
];

// Initial curated player-facing market. Retired listings remain priced for legacy holdings and economic history.
const ACTIVE_CODES=Object.freeze(["WHT","CWM","CWT","CWC","HMP","LWI","QLI","QLT","ALC","QIG","QIA","HWT","OBL","BRK","SPC","EGS","FGR","FGC","SST","HWC"]);
const isActiveListing=code=>ACTIVE_CODES.includes(code);
const ISSUE_LIMITS=Object.freeze({"WHT":2000,"CWM":1500,"CWT":1500,"CWC":1200,"HMP":1800,"LWI":600,"QLI":900,"QLT":1000,"ALC":500,"QIG":800,"QIA":400,"HWT":1200,"OBL":1500,"BRK":1200,"SPC":1000,"EGS":800,"FGR":2000,"FGC":1400,"SST":600,"HWC":1200});
for(const s of SECURITIES){s.activeListing=isActiveListing(s.code);if(s.activeListing)s.issuedUnits=ISSUE_LIMITS[s.code];}
function activeListings(market){return market.filter(s=>isActiveListing(s.code));}
function tradingListings(market,holdings={}){return market.filter(s=>isActiveListing(s.code)||(typeof holdings[s.code]==="number"?holdings[s.code]:holdings[s.code]?.units)>0);}
/** Restore validated quotes and actual simulated closing history. */
function loadMarketSecurities() {
  const previous = loadSavedArray("securitiesData");
  return SECURITIES.map(sec => {
    const saved = previous.find(s => s && s.code === sec.code);
    const price = Number.isFinite(saved?.price) && saved.price >= 0.01 ? saved.price : sec.price;
    const history = Array.isArray(saved?.history)
      ? saved.history.filter(p => Number.isFinite(p) && p >= 0.01).slice(-1440) : [];
    if (!history.length || history[history.length - 1] !== price) history.push(price);
    const item={ ...sec, basePrice: sec.price, price, history }; return typeof FMXRules==='undefined'?item:FMXRules.restore(item,saved);
  });
}

// Equal-weight price relatives for the fixed 20 active constituents only. 100 = opening reference, not listing count.
const FMX_INDEX_BASIS='active20-v1';
function marketIndices(securities) {
  securities=activeListings(securities);
  if(!securities.length)return [];
  const groups = new Map();
  groups.set("FMX Composite",securities);
  for(const s of securities){if(!s.region)continue;if(!groups.has(s.region))groups.set(s.region,[]);groups.get(s.region).push(s);}
  return [...groups].map(([name,items])=>{
    const points=items.reduce((sum,s)=>sum+s.price/(s.basePrice||s.price)*100,0)/items.length;
    return {name,count:items.length,points,change:points-100};
  });
}
// Reconstruct comparable history only when every constituent has a retained close for that turn.
// Old aggregate rows are not overwritten or relabeled. Old 100-instrument goods totals are not convertible.
function activeMarketHistory(state,market){
  const active=activeListings(market),turn=state.turn;
  if(active.length!==ACTIVE_CODES.length||!Number.isSafeInteger(turn)||turn<0)return [];
  const byTurn=new Map((state.history||[]).map(row=>[row.turn,row]));
  const start=Math.max(0,...active.map(s=>turn-(s.history?.length||0)+1));
  const out=[];
  for(let day=start;day<=turn;day++){
    const closes=active.map(s=>({...s,price:s.history[day-turn+s.history.length-1]}));
    if(closes.some(s=>!Number.isFinite(s.price)||s.price<=0))continue;
    const old=byTurn.get(day),compatible=old?.basis===FMX_INDEX_BASIS;
    out.push({turn:day,basis:FMX_INDEX_BASIS,indices:Object.fromEntries(marketIndices(closes).map(i=>[i.name,i.points])),inventory:compatible&&Number.isFinite(old.inventory)?old.inventory:null,shipments:compatible&&Number.isFinite(old.shipments)?old.shipments:null,regionalBasis:old?.regionalBasis==='paid-regional-v1'?'paid-regional-v1':undefined,paidTurnoverCents:old?.regionalBasis==='paid-regional-v1'&&Number.isSafeInteger(old.paidTurnoverCents)?old.paidTurnoverCents:null,importInventory:old?.regionalBasis==='paid-regional-v1'&&Number.isSafeInteger(old.importInventory)?old.importInventory:null});
  }
  return out;
}
if(typeof module!=="undefined")module.exports={SECURITIES,marketIndices,ACTIVE_CODES,isActiveListing,activeListings,tradingListings,activeMarketHistory,FMX_INDEX_BASIS,ISSUE_LIMITS};
