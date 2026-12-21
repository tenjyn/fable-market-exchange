const FMXSaves=(()=>{
 const keys=["fablePortfolio","securitiesData","fmxEconomyV2","fmxGMEventsV1","fmxEmergencyV1","newsArchive","npcTradeLog"];
 const plain=v=>v&&typeof v==="object"&&!Array.isArray(v);
 function exportSave(storage){const data={};for(const k of keys){const v=storage.getItem(k);if(v!==null)data[k]=JSON.parse(v);}return {format:"FMX-local",version:1,data};}
 function validate(x,codes){
  if(!plain(x)||x.format!=="FMX-local"||x.version!==1||!plain(x.data)||Object.keys(x.data).some(k=>!keys.includes(k)))throw Error("Unsupported FMX save.");
  let count=0;function walk(v,depth=0){if(++count>1500000||depth>20)throw Error("Save too complex.");if(typeof v==="string"&&(v.length>5000||/[<>]/.test(v)))throw Error("Unsafe or oversized text.");if(typeof v==="number"&&!Number.isFinite(v))throw Error("Invalid number.");if(v&&typeof v==="object")for(const k of Object.keys(v)){if(["__proto__","constructor","prototype"].includes(k))throw Error("Unsafe key.");walk(v[k],depth+1);}}walk(x);
  const d=x.data,p=d.fablePortfolio;if(Object.values(d).some(v=>v===null))throw Error("Null save ledger.");
  if(p){if(!plain(p)||!Number.isFinite(p.marks)||p.marks<0||!plain(p.portfolio)||!Array.isArray(p.tradeHistory)||!p.tradeHistory.every(v=>typeof v==="string"))throw Error("Invalid portfolio.");for(const [code,h] of Object.entries(p.portfolio))if(!codes.includes(code)||!plain(h)||!Number.isSafeInteger(h.units)||h.units<1||!Number.isFinite(h.avgCost)||h.avgCost<0)throw Error("Invalid holding.");if(p.bank&&(!Number.isFinite(p.bank.debt)||p.bank.debt<0||!Number.isSafeInteger(p.bank.lastTurn)||p.bank.lastTurn<0))throw Error("Invalid debt.");}
  if(p?.equityHistory!==undefined&&(!Array.isArray(p.equityHistory)||p.equityHistory.length>1441||p.equityHistory.some(r=>!plain(r)||!Number.isSafeInteger(r.turn)||r.turn<0||!Number.isFinite(r.value))))throw Error('Invalid equity history.');
  if(d.securitiesData&&(!Array.isArray(d.securitiesData)||d.securitiesData.length>codes.length||d.securitiesData.some(s=>!plain(s)||!codes.includes(s.code)||!Number.isFinite(s.price)||s.price<1||!Array.isArray(s.history)||s.history.length>1441||s.history.some(n=>!Number.isFinite(n)||n<.01))))throw Error("Invalid market.");
  for(const k of ["newsArchive","npcTradeLog"])if(d[k]&&(!Array.isArray(d[k])||!d[k].every(v=>typeof v==="string")))throw Error("Invalid archive.");
  const e=d.fmxEconomyV2;if(e&&(!plain(e)||!Number.isSafeInteger(e.turn)||e.turn<0||!plain(e.profiles)))throw Error("Invalid economy.");
  if(e){const econ=typeof module!=="undefined"?require("./economy.js"):FMXEconomy;econ.validateProfiles(e);}
  if(e?.issueCaps!==undefined){
    const limits=typeof module!=="undefined"?require("./securities.js").ISSUE_LIMITS:ISSUE_LIMITS;
    if(!plain(e.issueCaps)||Object.entries(e.issueCaps).some(([code,n])=>!codes.includes(code)||!Object.hasOwn(limits,code)||!Number.isSafeInteger(n)||n<limits[code]))throw Error("Invalid issuance limits.");
    for(const [code,cap] of Object.entries(e.issueCaps)){const held=(p?.portfolio?.[code]?.units||0)+Object.values(e.profiles).reduce((n,profile)=>n+(Number.isSafeInteger(profile?.holdings?.[code])&&profile.holdings[code]>0?profile.holdings[code]:0),0);if(!Number.isSafeInteger(held)||held>cap)throw Error("Invalid issuance: outstanding holdings exceed fixed issue.");}
  }
  if(e&&Object.values(e.profiles).some(p=>p?.life!==undefined)){
    const com=typeof module!=="undefined"?require("./commerce.js"):FMXCommerce,econ=typeof module!=="undefined"?require("./economy.js"):FMXEconomy;
    if(!com.validLife(e.profiles,e.turn,econ.names))throw Error("Invalid corporate history.");
  }
  if(e?.clearing!==undefined){const econ=typeof module!=='undefined'?require('./economy.js'):FMXEconomy;if(!econ.validClearing(e.clearing)||e.clearing.day>e.turn)throw Error('Invalid exchange clearing ledger.');}
  if(e?.issuers!==undefined){const econ=typeof module!=='undefined'?require('./economy.js'):FMXEconomy,lib=typeof module!=='undefined'?require('./securities.js'):{SECURITIES};const market=lib.SECURITIES.filter(s=>codes.includes(s.code)).map(s=>({...s,basePrice:s.price}));if(!econ.validIssuers(e.issuers)||e.issuers.settledThrough!==e.turn||!econ.checkIssuers(e,market,[p?.portfolio||{}]))throw Error('Invalid issuer reserves.');}
  const campaign=e?.commerce?.campaign;if(campaign){const allowed=["relaxed","standard","hard"],firms=["mill","textile","metal","artificer","construction","warehouse"];if(!plain(campaign)||!allowed.includes(campaign.mode)||!Array.isArray(campaign.firms)||new Set(campaign.firms).size!==campaign.firms.length||!campaign.firms.every(x=>firms.includes(x))||!Number.isSafeInteger(campaign.lastProduction)||campaign.lastProduction< -1||campaign.lastProduction>e.turn||!Number.isSafeInteger(campaign.lastBankTurn)||campaign.lastBankTurn<0||campaign.lastBankTurn>e.turn||!plain(campaign.accounts)||Object.keys(campaign.accounts).length!==3||!["frog","oswald","tlbn"].every(k=>plain(campaign.accounts[k])&&["cash","debt","deposit"].every(f=>Number.isFinite(campaign.accounts[k][f])&&campaign.accounts[k][f]>=0&&campaign.accounts[k][f]<=1e9)))throw Error("Invalid merchant campaign.");}
  if(campaign){const com=typeof module!=='undefined'?require('./commerce.js'):FMXCommerce;if(!com.validBusiness(campaign))throw Error('Invalid enterprise history.');}
  if(e?.commerce?.industry!==undefined){const com=typeof module!=='undefined'?require('./commerce.js'):FMXCommerce;if(!com.validIndustry(e.commerce.industry,e.turn))throw Error('Invalid institutional workshop history.');}
  if(campaign?.workers&&(!plain(campaign.workers)||Object.entries(campaign.workers).some(([id,w])=>!campaign.firms.includes(id)||!plain(w)||!Number.isSafeInteger(w.count)||w.count<0||w.count>5||!Number.isFinite(w.arrears)||w.arrears<0||w.arrears>1e9||w.accrued!==undefined&&(!Number.isFinite(w.accrued)||w.accrued<0||w.accrued>1e9))))throw Error("Invalid workforce.");
  if(campaign?.lastPayroll!==undefined&&(!Number.isSafeInteger(campaign.lastPayroll)||campaign.lastPayroll<0||campaign.lastPayroll>e.turn))throw Error("Invalid payroll turn.");
  if(e?.dailyClock){const c=e.dailyClock;if(!plain(c)||typeof c.lastAutoDay!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(c.lastAutoDay)||!Number.isFinite(Date.parse(c.lastAutoDay))||!Number.isSafeInteger(c.manualDays)||c.manualDays<0||[c.lastAutoAt,c.lastManualAt].some(v=>v!==null&&!Number.isFinite(v)))throw Error("Invalid daily clock.");}
  const g=d.fmxGMEventsV1;if(g&&(!plain(g)||!Array.isArray(g.events)||!Number.isSafeInteger(g.serial)||g.events.some(v=>!plain(v)||!Array.isArray(v.audit)||!Array.isArray(v.codes)||!v.codes.every(c=>codes.includes(c))||!["scheduled","active","completed","cancelled"].includes(v.status)||!Number.isFinite(v.magnitude)||v.magnitude<1||v.magnitude>90)))throw Error("Invalid events.");
  const c=d.fmxEmergencyV1;if(c&&(!plain(c)||typeof c.paused!=="boolean"||typeof c.halted!=="boolean"||!Array.isArray(c.suspended)||!Array.isArray(c.audit)))throw Error("Invalid controls.");
  return d;
 }
 function replace(storage,data){const backup=Object.fromEntries(keys.map(k=>[k,storage.getItem(k)]));try{for(const k of keys){if(Object.hasOwn(data,k))storage.setItem(k,JSON.stringify(data[k]));else storage.removeItem(k);}storage.removeItem('fmxDailyJournalV1');}catch(e){for(const k of keys){try{if(backup[k]===null)storage.removeItem(k);else storage.setItem(k,backup[k]);}catch{}}throw e;}}
 return {keys,exportSave,validate,replace};
})();if(typeof module!=="undefined")module.exports=FMXSaves;

