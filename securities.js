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
  {"code":"LWR","name":"Leviathan Mineral Concessions","price":275,"desc":"Speculative mineral extraction rights.","sector":"Mining","volatility":0.09,"region":"Leviathan Waste"}
];

/** Restore validated quotes and actual simulated closing history. */
function loadMarketSecurities() {
  const previous = loadSavedArray("securitiesData");
  return SECURITIES.map(sec => {
    const saved = previous.find(s => s && s.code === sec.code);
    const price = Number.isFinite(saved?.price) && saved.price >= 0.01 ? saved.price : sec.price;
    const history = Array.isArray(saved?.history)
      ? saved.history.filter(p => Number.isFinite(p) && p >= 0.01).slice(-89) : [];
    if (!history.length || history[history.length - 1] !== price) history.push(price);
    const item={ ...sec, basePrice: sec.price, price, history }; return typeof FMXRules==='undefined'?item:FMXRules.restore(item,saved);
  });
}

// Equal-weight normalized price indices. 100 = each constituent's catalog opening price.
function marketIndices(securities) {
  const groups = new Map();
  groups.set("FMX Composite",securities);
  for(const s of securities){if(!s.region)continue;if(!groups.has(s.region))groups.set(s.region,[]);groups.get(s.region).push(s);}
  return [...groups].map(([name,items])=>{
    const points=items.reduce((sum,s)=>sum+s.price/(s.basePrice||s.price)*100,0)/items.length;
    return {name,count:items.length,points,change:points-100};
  });
}
if(typeof module!=="undefined")module.exports={SECURITIES,marketIndices};
