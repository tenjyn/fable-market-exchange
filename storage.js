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
 function run(fn,{fresh=false,repair=false}={}){if(typeof window!=="undefined"&&window.FMXShared)return Promise.reject(Error("Use server-authorized operations."));if(!navigator.locks)return Promise.reject(Error("Safe saving requires Web Locks (HTTPS or localhost)."));return navigator.locks.request(lock,async()=>{let recovered;try{const legacy=recover(localStorage),db=await recoverDB(localStorage);recovered=legacy||db;}catch(e){failRecovery(e);throw e;}if(seen===null)initialize();if(!fresh&&(invalidated||recovered||seen!==rev(localStorage)||keys.some((k,i)=>baseline[i]!==localStorage.getItem(k))))throw Error("Game changed in another tab. Reload before retrying.");staged={};try{if(!repair)checkSaved();const value=fn();if(value&&typeof value.then==="function")throw Error("Transaction callback must be synchronous.");const changed=await durableCommit(localStorage,staged);if(changed||recovered)initialize();if(recovered){cachedData=undefined;invalidated=true;recoveryFlag=true;}return value;}catch(e){cachedData=undefined;invalidated=true;throw e;}finally{staged=null;}});}
 if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",()=>{initialize();if(!window.FMXShared&&!localStorage.getItem(journal)){try{checkSaved();}catch{}}});
 const object=v=>v&&typeof v==="object"&&!Array.isArray(v);
 function parsePortfolio(raw){
   if(raw===null)return {};
   const p=JSON.parse(raw);
   if(!object(p)||!Number.isFinite(p.marks)||p.marks<0||!object(p.portfolio)||!Array.isArray(p.tradeHistory)||p.tradeHistory.some(x=>typeof x!=="string"))throw Error("Invalid saved portfolio.");
   for(const h of Object.values(p.portfolio)){const n=typeof h==="number"?h:h?.units;if(!Number.isSafeInteger(n)||n<0||typeof h!=="number"&&(!Number.isFinite(h.avgCost)||h.avgCost<0))throw Error("Invalid saved holding.");}
   return p;
 }
 function checkSaved(){
   try{
     for(const k of keys){
       const raw=storage.getItem(k);if(raw===null)continue;
       const parsed=JSON.parse(raw);if(parsed===null)throw Error("Invalid "+k);
       if(k==="fablePortfolio")parsePortfolio(raw);
       if(k==="fmxEconomyV2"&&typeof FMXEconomy!=="undefined"){
         const market=SECURITIES.map(x=>({...x,basePrice:x.price})),state=FMXEconomy.restore(parsed,market);
         const holdings=parsePortfolio(storage.getItem("fablePortfolio")).portfolio||{};
         FMXEconomy.ensureSupply(state,market,[holdings]);
         if(state.clearing!==undefined&&!FMXEconomy.validClearing(state.clearing))throw Error("Invalid clearing ledger.");
         if(state.issuers!==undefined&&(state.issuers.settledThrough!==state.turn||!FMXEconomy.checkIssuers(state,market,[holdings])))throw Error("Invalid issuer ledger.");
       }
       if(["securitiesData","newsArchive","npcTradeLog"].includes(k)&&!Array.isArray(parsed))throw Error("Invalid "+k);
       if(k==="securitiesData"&&parsed.some(x=>!object(x)||typeof x.code!=="string"||!Number.isFinite(x.price)||x.price<=0||!Array.isArray(x.history)||x.history.some(v=>!Number.isFinite(v)||v<=0)))throw Error("Invalid saved market.");
     }
   }catch(e){failRecovery(e);throw e;}
 }
 function failRecovery(e){
   if(typeof document==="undefined"||!document.body||document.getElementById("fmxRecovery"))return;
   const panel=document.createElement("section");panel.id="fmxRecovery";panel.setAttribute("role","alert");
   const heading=document.createElement("h2");heading.textContent="Save recovery required";
   const reason=document.createElement("p");reason.textContent="Progress is preserved. Trading and automatic saves are blocked until repaired. "+e.message;
   const download=document.createElement("button");download.textContent="Download raw recovery backup";
   download.onclick=()=>{const data=Object.fromEntries([...keys,journal,revision].map(k=>[k,localStorage.getItem(k)]));const url=URL.createObjectURL(new Blob([JSON.stringify({format:"FMX-recovery-raw",data})],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="fmx-recovery.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
   const reset=document.createElement("button");reset.textContent="Reset local game";reset.onclick=async()=>{if(!confirm("Reset FMX progress? Download the recovery backup first."))return;try{await run(()=>{for(const k of keys)storage.removeItem(k);},{fresh:true,repair:true});location.reload();}catch(err){reason.textContent=err.message;}};
   panel.append(heading,reason,download,reset);
   if(typeof FMXSaves!=="undefined"){const input=document.createElement("input");input.type="file";input.accept=".json,application/json";input.setAttribute("aria-label","Restore valid FMX save");input.onchange=async()=>{try{const f=input.files[0];if(!f||f.size>20*1024*1024)throw Error("Invalid file size.");const data=FMXSaves.validate(JSON.parse(await f.text()),SECURITIES.map(s=>s.code));if(!confirm("Replace damaged progress with the selected valid backup?"))return;await run(()=>FMXSaves.replace(storage,data),{fresh:true,repair:true});location.reload();}catch(err){reason.textContent=err.message;}};panel.append(input);}
   else{const link=document.createElement("a");link.href="bank.html";link.textContent="Open save manager to restore a backup";panel.append(link);}
   (document.querySelector("main")||document.body).prepend(panel);
 }
 return {keys,journal,revision,storage,recover,commit,run,parsePortfolio,failRecovery,consumeRecovery(){const v=recoveryFlag;recoveryFlag=false;return v;}};
})();
let cachedData;

function loadPortfolioData() {
  if(typeof window!=="undefined"&&window.FMXShared){return structuredClone(window.FMXShared.portfolio);}
  if (cachedData) {
    return cachedData;
  }
  try {
    const raw = FMXSaveTxn.storage.getItem("fablePortfolio");
    const saved = FMXSaveTxn.parsePortfolio(raw);
    const portfolio = {};
    const savedPortfolio = saved.portfolio || {};
    for (const code in savedPortfolio) {
      const entry = savedPortfolio[code];
      if((typeof entry==="number"?entry:entry.units)>0)portfolio[code] = typeof entry === "number" ? { units: entry, avgCost: 0 } : entry;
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
    FMXSaveTxn.failRecovery(e);
    throw e;
  }
}

function savePortfolioData(data) {
  if(typeof window!=="undefined"&&window.FMXShared)throw Error("Use server-authorized trading.");
  if(!Array.isArray(data.equityHistory)){const prior=loadPortfolioData().equityHistory;if(Array.isArray(prior))data.equityHistory=prior;}
  FMXSaveTxn.storage.setItem("fablePortfolio", JSON.stringify(data));
  cachedData = data;
}

if (typeof module !== "undefined") {
  module.exports = { loadPortfolioData, savePortfolioData, FMXSaveTxn };
}

/** Safe JSON array read for shared market views. */
function loadSavedArray(key) {
  try {
    const value = typeof window!=="undefined"&&window.FMXShared ? window.FMXShared.arrays[key] : JSON.parse(FMXSaveTxn.storage.getItem(key));
    if(value===null)return [];
    if(!Array.isArray(value))throw Error("Invalid saved array: "+key);
    return value;
  } catch(e) { FMXSaveTxn.failRecovery(e);throw e; }
}

