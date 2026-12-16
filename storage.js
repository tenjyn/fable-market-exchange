// All upgraded local writers use the same lock and staged write-ahead transaction.
const FMXSaveTxn=(()=>{
 const journal="fmxDailyJournalV1",revision="fmxSaveRevisionV1",lock="fmx-local-close",keys=["fablePortfolio","securitiesData","fmxEconomyV2","fmxGMEventsV1","fmxEmergencyV1","newsArchive","npcTradeLog"];
 let staged=null,seen=null,baseline=null,invalidated=false,dbPromise,recoveryFlag=false;
 function openDB(){if(typeof indexedDB==="undefined")return Promise.resolve(null);if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open("FMXSaveRecovery",1);r.onupgradeneeded=()=>r.result.createObjectStore("journal");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error("Recovery database blocked by another tab."));});return dbPromise;}
 async function journalOp(action,value){const db=await openDB();if(!db)return null;return new Promise((resolve,reject)=>{const tx=db.transaction("journal",action==="get"?"readonly":"readwrite"),os=tx.objectStore("journal"),req=action==="get"?os.get("pending"):action==="put"?os.put(value,"pending"):os.delete("pending");tx.oncomplete=()=>resolve(req.result??null);tx.onabort=()=>reject(tx.error||Error("Recovery transaction aborted."));tx.onerror=()=>reject(tx.error||Error("Recovery transaction failed."));});}
 function applyValues(s,values,revisionValue){for(const k of Object.keys(values))s.removeItem(k);for(const [k,v] of Object.entries(values))if(v!==null)s.setItem(k,v);s.setItem(revision,revisionValue);}
 async function recoverDB(s){const pending=await journalOp("get");if(!pending)return false;if(!pending.old||!pending.values||Object.keys(pending.values).some(k=>!keys.includes(k)))throw Error("Invalid recovery database record.");if(pending.rollback){applyValues(s,pending.old,pending.oldRevision);await journalOp("delete");return true;}try{applyValues(s,pending.values,pending.revision);}catch(e){pending.rollback=true;await journalOp("put",pending);applyValues(s,pending.old,pending.oldRevision);await journalOp("delete");throw Error("Save exceeds available storage; prior game restored. Export a backup before retrying.");}await journalOp("delete");return true;}
 async function durableCommit(s,values){if(!Object.keys(values).length)return false;if(!await openDB())return commit(s,values);const old=Object.fromEntries(Object.keys(values).map(k=>[k,s.getItem(k)])),oldRevision=rev(s);await journalOp("put",{old,values,oldRevision,revision:String(Number(oldRevision)+1)});await recoverDB(s);return true;}
 function rev(s){return s.getItem(revision)||"0";}
 function recover(s){const raw=s.getItem(journal);if(!raw)return false;const record=JSON.parse(raw),values=record.version===2?record.values:record;if(!values||Object.keys(values).some(k=>!keys.includes(k)||values[k]!==null&&typeof values[k]!=="string"))throw Error("Invalid recovery journal. Export a backup before clearing storage.");for(const [k,v] of Object.entries(values)){if(v===null)s.removeItem(k);else s.setItem(k,v);}if(record.version===2)s.setItem(revision,record.revision);s.removeItem(journal);return true;}
 function commit(s,values){if(!Object.keys(values).length)return false;const next=String(Number(rev(s))+1);s.setItem(journal,JSON.stringify({version:2,revision:next,values}));recover(s);return true;}
 const storage={getItem(k){return staged&&Object.hasOwn(staged,k)?staged[k]:localStorage.getItem(k);},setItem(k,v){if(staged&&keys.includes(k))staged[k]=String(v);else localStorage.setItem(k,v);},removeItem(k){if(staged&&k===journal)return;if(staged&&keys.includes(k))staged[k]=null;else localStorage.removeItem(k);}};
 function initialize(){seen=rev(localStorage);baseline=keys.map(k=>localStorage.getItem(k));}
 function run(fn,{fresh=false}={}){if(typeof window!=="undefined"&&window.FMXShared)return Promise.reject(Error("Use server-authorized operations."));if(!navigator.locks)return Promise.reject(Error("Safe saving requires Web Locks (HTTPS or localhost)."));return navigator.locks.request(lock,async()=>{const recoveredLegacy=recover(localStorage),recoveredDB=await recoverDB(localStorage),recovered=recoveredLegacy||recoveredDB;if(seen===null)initialize();if(!fresh&&(invalidated||recovered||seen!==rev(localStorage)||keys.some((k,i)=>baseline[i]!==localStorage.getItem(k))))throw Error("Game changed in another tab. Reload before retrying.");staged={};try{const value=fn();if(value&&typeof value.then==="function")throw Error("Transaction callback must be synchronous.");const changed=await durableCommit(localStorage,staged);if(changed||recovered)initialize();if(recovered){cachedData=undefined;invalidated=true;recoveryFlag=true;}return value;}catch(e){cachedData=undefined;invalidated=true;throw e;}finally{staged=null;}});}
 if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",initialize);
 return {keys,journal,revision,storage,recover,commit,run,consumeRecovery(){const v=recoveryFlag;recoveryFlag=false;return v;}};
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
