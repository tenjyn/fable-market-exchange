let cachedData;

function loadPortfolioData() {
  if(typeof window!=="undefined"&&window.FMXShared){return structuredClone(window.FMXShared.portfolio);}
  if (cachedData) {
    return cachedData;
  }
  try {
    const raw = localStorage.getItem("fablePortfolio");
    const saved = raw ? JSON.parse(raw) : {};
    const portfolio = {};
    const savedPortfolio = saved.portfolio || {};
    for (const code in savedPortfolio) {
      const entry = savedPortfolio[code];
      portfolio[code] = typeof entry === "number" ? { units: entry, avgCost: 0 } : entry;
    }
    cachedData = {
      marks: Number.isFinite(saved.marks) && saved.marks >= 0 ? saved.marks : 1000,
      portfolio,
      tradeHistory: saved.tradeHistory || [],
      ...(Array.isArray(saved.equityHistory)?{equityHistory:saved.equityHistory.slice(-1441)}:{}),
      ...(saved.bank&&typeof saved.bank==='object'?{bank:saved.bank}:{}),
      ...(Number.isSafeInteger(saved.lastIncomeTurn)?{lastIncomeTurn:saved.lastIncomeTurn}:{})
    };
    return cachedData;
  } catch (e) {
    console.error("Failed to parse portfolio from localStorage", e);
    try { localStorage.removeItem("fablePortfolio"); } catch {}
    cachedData = { marks: 1000, portfolio: {}, tradeHistory: [] };
    return cachedData;
  }
}

function savePortfolioData(data) {
  if(typeof window!=="undefined"&&window.FMXShared)throw Error("Use server-authorized trading.");
  if(!Array.isArray(data.equityHistory)){const prior=loadPortfolioData().equityHistory;if(Array.isArray(prior))data.equityHistory=prior;}
  localStorage.setItem("fablePortfolio", JSON.stringify(data));
  cachedData = data;
}

if (typeof module !== "undefined") {
  module.exports = { loadPortfolioData, savePortfolioData };
}

/** Safe JSON array read for shared market views. */
function loadSavedArray(key) {
  try {
    const value = typeof window!=="undefined"&&window.FMXShared ? window.FMXShared.arrays[key] : JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
