const SECURITIES = [
  { code: "WHT", name: "Wheat Futures", price: 120, desc: "Grain commodity.", sector: "Grain", volatility: 0.03 },
  { code: "OBL", name: "Oswald Bonds", price: 200, desc: "Infrastructure bond.", sector: "Infrastructure", volatility: 0.02 },
  { code: "FMR", name: "Fae Mirror Shards", price: 350, desc: "Luxury magical good.", sector: "Magical", volatility: 0.08 },
  { code: "CNT", name: "Cattle Contracts", price: 160, desc: "Livestock asset.", sector: "Grain", volatility: 0.025 },
  { code: "BNS", name: "Beans Scrip", price: 95, desc: "Staple commodity.", sector: "Grain", volatility: 0.04 },
  { code: "CRN", name: "Corn Contracts", price: 110, desc: "Food staple.", sector: "Grain", volatility: 0.035 },
  { code: "GHM", name: "Golem Housing Mortgages", price: 280, desc: "Magical construction credit.", sector: "Infrastructure", volatility: 0.06 },
  { code: "LLF", name: "Living Lumber Futures", price: 210, desc: "Fey-grown timber.", sector: "Magical", volatility: 0.05 },
  { code: "SLK", name: "Sunleaf Kettles", price: 75, desc: "Alchemical ingredient.", sector: "Magical", volatility: 0.07 },
  { code: "BRK", name: "Barony Roadkeepers Bond", price: 180, desc: "Civic infrastructure bond.", sector: "Infrastructure", volatility: 0.03 },
  { code: "PRL", name: "Pearl Contracts", price: 260, desc: "Luxury marine goods.", sector: "Magical", volatility: 0.04 },
  { code: "SRL", name: "Salt Rail Shares", price: 190, desc: "Transportation network.", sector: "Infrastructure", volatility: 0.05 },
  { code: "HMP", name: "Hemp Contracts", price: 105, desc: "Versatile fiber commodity.", sector: "Grain", volatility: 0.032 },
  { code: "ALC", name: "Alchemist Supplies", price: 90, desc: "Basic alchemical reagents.", sector: "Magical", volatility: 0.06 },
  { code: "IRN", name: "Ironclad Rail Bonds", price: 175, desc: "Heavy transport infrastructure.", sector: "Infrastructure", volatility: 0.045 },
  { code: "SPC", name: "Spice Caravans", price: 145, desc: "Exotic spice shipments.", sector: "Grain", volatility: 0.05 },
  { code: "DRG", name: "Dragon Hoard Notes", price: 400, desc: "Treasure-backed notes.", sector: "Magical", volatility: 0.09 }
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
    return { ...sec, basePrice: sec.price, price, history };
  });
}
