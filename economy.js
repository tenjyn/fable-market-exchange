// Standalone, deterministic-testable economy rules. All headlines are fictional demo scenarios.
const FMXEconomy = (() => {
  const names = [
    "Royal Frog Bank", "TLBN: Respectable Moneylenders", "Oswald Bank",
    "Moth Syndicate", "Selden Grain Trust", "Glimmer Consortium",
    "Crestvale Estates", "Ironbrace Ventures", "Bushai Maritime Credit",
    "Magisterial Reserves of Lockhede"
  ];
  const openingCash = 20000;
  const dispatches = [
    {title:"Commonwealth harvest outlook improves", detail:"A favorable crop forecast increases expected supply.", sector:"Grain", factor:0.94},
    {title:"Road repairs commissioned in the Thirty Thousand Baronies",detail:"New transport orders raise infrastructure demand.",sector:"Infrastructure",factor:1.07},
    {title:"Alchemical suppliers report a shortage",detail:"Scarcer reagents raise magical commodity prices.",sector:"Magical",factor:1.09},
    {title:"Caravan traffic delayed in the Sandust Republic",detail:"Delayed spice shipments tighten supply.",codes:["SPC"],factor:1.12},
    {title:"Oswald credit conditions tighten",detail:"Higher funding costs weigh on bond prices.",codes:["OBL","BRK","IRN"],factor:0.93},
    {title:"Luxury demand softens in the Evergolds",detail:"Merchants lower bids for prestige goods.",codes:["FMR","PRL","DRG"],factor:0.92}
  ];
  const money = n => Math.round(n * 100) / 100;
  const validCash = n => Number.isFinite(n) && n >= 0;
  const fresh = () => ({cash:openingCash, holdings:{}, history:[]});
  function restore(raw, securities) {
    const state = {turn:0, profiles:{}};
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
      state.profiles[name] = p;
    }
    return state;
  }
  function read(storage,securities) {
    try { return restore(JSON.parse(storage.getItem("fmxEconomyV2")), securities); }
    catch { return restore(null,securities); }
  }
  function write(storage,state) { storage.setItem("fmxEconomyV2",JSON.stringify(state)); }
  function equity(profile,securities) {
    return money(securities.reduce((total,s) => total + (profile.holdings[s.code] || 0)*s.price,profile.cash));
  }
  function trade(profile,security,action,requested) {
    if (!Number.isSafeInteger(requested) || requested < 1 || !Number.isFinite(security.price) || security.price <= 0) return 0;
    const owned = profile.holdings[security.code] || 0;
    const qty = Math.min(requested, action === "buy" ? Math.floor((profile.cash + 1e-9)/security.price) : action === "sell" ? owned : 0);
    if (qty < 1) return 0;
    const cost = money(qty * security.price);
    if (action === "buy" && cost > profile.cash) return 0;
    profile.cash = money(profile.cash + (action === "buy" ? -cost : cost));
    const left = owned + (action === "buy" ? qty : -qty);
    if (left) profile.holdings[security.code] = left;
    else delete profile.holdings[security.code];
    return qty;
  }
  function applyDispatch(securities,event) {
    const affected = securities.filter(s => event.codes ? event.codes.includes(s.code) : s.sector === event.sector);
    for (const s of affected) s.price = Math.max(1,money(s.price*event.factor));
    return affected.map(s=>s.code);
  }
  function turn(state,securities,rng=Math.random) {
    state.turn++;
    const name = names[Math.floor(rng()*names.length)];
    const target = securities[Math.floor(rng()*securities.length)];
    const p = state.profiles[name];
    const action = (p.holdings[target.code] || 0) > 0 && (p.cash < target.price || rng() < .5) ? "sell" : "buy";
    const price = target.price;
    const qty = trade(p,target,action,Math.floor(rng()*20)+1);
    for(const s of securities) {
      const drift = (rng()*2-1)*s.volatility;
      const pressure = s === target ? (action === "buy" ? 1 : -1)*qty/4000 : 0;
      s.price = Math.max(1,money(s.price*(1+drift+pressure)));
    }
    let dispatch = null;
    if (state.turn % 6 === 0) {
      const event = dispatches[Math.floor(rng()*dispatches.length)];
      dispatch = {...event, affected:applyDispatch(securities,event)};
    }
    for (const s of securities) {
      s.history.push(s.price);
      if(s.history.length>90) s.history.shift();
    }
    return {name,target:target.code,action,qty,price,dispatch};
  }
  return {names,openingCash,dispatches,restore,read,write,equity,trade,applyDispatch,turn};
})();
if (typeof module !== "undefined") module.exports = FMXEconomy;
