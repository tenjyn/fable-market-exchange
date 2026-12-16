// All upgraded local writers use the same lock and staged write-ahead transaction.
const FMXSaveTxn=(()=>{
 const journal="fmxDailyJournalV1",revision="fmxSaveRevisionV1",lock="fmx-local-close",keys=["fablePortfolio","securitiesData","fmxEconomyV2","fmxGMEventsV1","fmxEmergencyV1","newsArchive","npcTradeLog"];
 let staged=null,seen=null,baseline=null,invalidated=false;
 function rev(s){return s.getItem(revision)||"0";}
 function recover(s){const raw=s.getItem(journal);if(!raw)return false;const record=JSON.parse(raw),values=record.version===2?record.values:record;if(!values||Object.keys(values).some(k=>!keys.includes(k)||values[k]!==null&&typeof values[k]!=="string"))throw Error("Invalid recovery journal. Export a backup before clearing storage.");for(const [k,v] of Object.entries(values)){if(v===null)s.removeItem(k);else s.setItem(k,v);}if(record.version===2)s.setItem(revision,record.revision);s.removeItem(journal);return true;}
 function commit(s,values){if(!Object.keys(values).length)return false;const next=String(Number(rev(s))+1);s.setItem(journal,JSON.stringify({version:2,revision:next,values}));recover(s);return true;}
 const storage={getItem(k){return staged&&Object.hasOwn(staged,k)?staged[k]:localStorage.getItem(k);},setItem(k,v){if(staged&&keys.includes(k))staged[k]=String(v);else localStorage.setItem(k,v);},removeItem(k){if(staged&&k===journal)return;if(staged&&keys.includes(k))staged[k]=null;else localStorage.removeItem(k);}};
 function initialize(){seen=rev(localStorage);baseline=keys.map(k=>localStorage.getItem(k));}
 function run(fn,{fresh=false}={}){if(typeof window!=="undefined"&&window.FMXShared)return Promise.reject(Error("Use server-authorized operations."));if(!navigator.locks)return Promise.reject(Error("Safe saving requires Web Locks (HTTPS or localhost)."));return navigator.locks.request(lock,()=>{const recovered=recover(localStorage);if(seen===null)initialize();if(!fresh&&(invalidated||recovered||seen!==rev(localStorage)||keys.some((k,i)=>baseline[i]!==localStorage.getItem(k))))throw Error("Game changed in another tab. Reload before retrying.");staged={};try{const value=fn();if(value&&typeof value.then==="function")throw Error("Transaction callback must be synchronous.");const changed=commit(localStorage,staged);if(changed||recovered)initialize();if(recovered){cachedData=undefined;invalidated=true;}return value;}catch(e){cachedData=undefined;invalidated=true;throw e;}finally{staged=null;}});}
 if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",initialize);
 return {keys,journal,revision,storage,recover,commit,run};
})();
let cachedData;

function loadPortfolioData() {
  if(typeof window!=="undefined"&&window.FMXShared){return structuredClone(window.FMXShared.portfolio);}
  if (cachedData) {
    return cachedData;
  }
  try {
    const raw = FMXSaveTxn.storage.getItem("fablePortfolio");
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
    try { FMXSaveTxn.storage.removeItem("fablePortfolio"); } catch {}
    cachedData = { marks: 1000, portfolio: {}, tradeHistory: [] };
    return cachedData;
  }
}

function savePortfolioData(data) {
  if(typeof window!=="undefined"&&window.FMXShared)throw Error("Use server-authorized trading.");
  if(!Array.isArray(data.equityHistory)){const prior=loadPortfolioData().equityHistory;if(Array.isArray(prior))data.equityHistory=prior;}
  FMXSaveTxn.storage.setItem("fablePortfolio", JSON.stringify(data));
  cachedData = data;
}

if (typeof module !== "undefined") {
  module.exports = { loadPortfolioData, savePortfolioData };
}

/** Safe JSON array read for shared market views. */
function loadSavedArray(key) {
  try {
    const value = typeof window!=="undefined"&&window.FMXShared ? window.FMXShared.arrays[key] : JSON.parse(FMXSaveTxn.storage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
