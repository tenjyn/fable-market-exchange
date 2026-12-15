const FMXSaves=(()=>{
 const keys=["fablePortfolio","securitiesData","fmxEconomyV2","fmxGMEventsV1","fmxEmergencyV1","newsArchive","npcTradeLog"];
 const plain=v=>v&&typeof v==="object"&&!Array.isArray(v);
 function exportSave(storage){const data={};for(const k of keys){const v=storage.getItem(k);if(v!==null)data[k]=JSON.parse(v);}return {format:"FMX-local",version:1,data};}
 function validate(x,codes){
  if(!plain(x)||x.format!=="FMX-local"||x.version!==1||!plain(x.data)||Object.keys(x.data).some(k=>!keys.includes(k)))throw Error("Unsupported FMX save.");
  let count=0;function walk(v,depth=0){if(++count>500000||depth>20)throw Error("Save too complex.");if(typeof v==="string"&&(v.length>5000||/[<>]/.test(v)))throw Error("Unsafe or oversized text.");if(typeof v==="number"&&!Number.isFinite(v))throw Error("Invalid number.");if(v&&typeof v==="object")for(const k of Object.keys(v)){if(["__proto__","constructor","prototype"].includes(k))throw Error("Unsafe key.");walk(v[k],depth+1);}}walk(x);
  const d=x.data,p=d.fablePortfolio;
  if(p){if(!plain(p)||!Number.isFinite(p.marks)||p.marks<0||!plain(p.portfolio)||!Array.isArray(p.tradeHistory)||!p.tradeHistory.every(v=>typeof v==="string"))throw Error("Invalid portfolio.");for(const [code,h] of Object.entries(p.portfolio))if(!codes.includes(code)||!plain(h)||!Number.isSafeInteger(h.units)||h.units<1||!Number.isFinite(h.avgCost)||h.avgCost<0)throw Error("Invalid holding.");if(p.bank&&(!Number.isFinite(p.bank.debt)||p.bank.debt<0||!Number.isSafeInteger(p.bank.lastTurn)||p.bank.lastTurn<0))throw Error("Invalid debt.");}
  if(d.securitiesData&&(!Array.isArray(d.securitiesData)||d.securitiesData.length>codes.length||d.securitiesData.some(s=>!plain(s)||!codes.includes(s.code)||!Number.isFinite(s.price)||s.price<1||!Array.isArray(s.history))))throw Error("Invalid market.");
  for(const k of ["newsArchive","npcTradeLog"])if(d[k]&&(!Array.isArray(d[k])||!d[k].every(v=>typeof v==="string")))throw Error("Invalid archive.");
  const e=d.fmxEconomyV2;if(e&&(!plain(e)||!Number.isSafeInteger(e.turn)||e.turn<0||!plain(e.profiles)))throw Error("Invalid economy.");
  const g=d.fmxGMEventsV1;if(g&&(!plain(g)||!Array.isArray(g.events)||!Number.isSafeInteger(g.serial)||g.events.some(v=>!plain(v)||!Array.isArray(v.audit)||!Array.isArray(v.codes)||!v.codes.every(c=>codes.includes(c))||!["scheduled","active","completed","cancelled"].includes(v.status)||!Number.isFinite(v.magnitude)||v.magnitude<1||v.magnitude>90)))throw Error("Invalid events.");
  const c=d.fmxEmergencyV1;if(c&&(!plain(c)||typeof c.paused!=="boolean"||typeof c.halted!=="boolean"||!Array.isArray(c.suspended)||!Array.isArray(c.audit)))throw Error("Invalid controls.");
  return d;
 }
 function replace(storage,data){const backup=Object.fromEntries(keys.map(k=>[k,storage.getItem(k)]));try{for(const k of keys){if(Object.hasOwn(data,k))storage.setItem(k,JSON.stringify(data[k]));else storage.removeItem(k);}}catch(e){for(const k of keys){try{if(backup[k]===null)storage.removeItem(k);else storage.setItem(k,backup[k]);}catch{}}throw e;}}
 return {keys,exportSave,validate,replace};
})();if(typeof module!=="undefined")module.exports=FMXSaves;
