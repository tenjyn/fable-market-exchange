// Shared demo rules, independent of browser APIs.
const FMXRules=(()=>{
 const key="fmxEmergencyV1", money=n=>Math.round(n*100)/100, clamp=n=>Math.max(25,Math.min(250,n));
 const bonds=new Set(["OBL","BRK","IRN","CWP","HWT","SDF","QLB","QIB","FGC","SLB","LWS","HWC"]);
 const shares=new Set(["CWT","HWS","BRG","QLT","QIA","EGS","SLP","SLM","LWM","SRL"]);
 function terms(s){return bonds.has(s.code)?{kind:"bond",rate:.012,interval:12,term:120}:shares.has(s.code)?{kind:"share",rate:.008,interval:12,term:0}:{kind:"contract",rate:0,interval:0,term:0};}
 function restore(s,saved){s.supply=Number.isFinite(saved?.supply)?clamp(saved.supply):100;s.demand=Number.isFinite(saved?.demand)?clamp(saved.demand):100;return s;}
 function pressure(s,qty,action){s.demand=clamp((s.demand||100)+(action==="buy"?1:-1)*qty*.35);}
 function fundamentals(s,rng){s.supply=clamp(100+((s.supply||100)-100)*.94+(rng()-.5)*4);s.demand=clamp(100+((s.demand||100)-100)*.94+(rng()-.5)*4);return Math.max(-.008,Math.min(.008,(s.demand-s.supply)/5000));}
 // Normal closes mean-revert in log space; GM interventions are subsequently bounded by the absolute safety range.
 function stabilize(s,move=0){const anchor=s.basePrice||s.price||1,log=Math.log(Math.max(1,s.price)/anchor),step=Math.max(-.12,Math.min(.12,move-.055*log));return money(Math.max(1,Math.min(anchor*8,Math.max(anchor*.15,s.price*Math.exp(step)))));}
 function safety(s){s.price=money(Math.max(1,Math.min(1e9,s.price)));return s.price;}
 function read(storage){const raw=storage.getItem(key);if(raw===null)return {paused:false,halted:false,suspended:[],audit:[]};const v=JSON.parse(raw);if(typeof v.paused!=="boolean"||typeof v.halted!=="boolean"||!Array.isArray(v.suspended)||!Array.isArray(v.audit))throw Error("Invalid emergency control ledger");return v;}
 function blocked(c,code){return c.halted||c.suspended.includes(code);}
 function setControl(c,action,code,turn,reason,validCodes){if(typeof reason!=="string"||!reason.trim()||reason.length>250)throw Error("Enter a reason (1–250 characters).");
  if(action==="pause")c.paused=true;else if(action==="resume")c.paused=false;else if(action==="halt")c.halted=true;else if(action==="reopen")c.halted=false;else if(["suspend","unsuspend"].includes(action)&&validCodes.includes(code)){c.suspended=c.suspended.filter(x=>x!==code);if(action==="suspend")c.suspended.push(code);}else throw Error("Invalid control.");
  c.audit.push({turn,action,code:code||"",reason:reason.trim()});c.audit=c.audit.slice(-100);return c;
 }
 function settle(account,market,turn){
  if(!Number.isSafeInteger(turn)||turn<=0||turn<=(account.lastIncomeTurn||0))return [];
  const records=[];account.lastIncomeTurn=turn;
  for(const s of market){const t=terms(s),h=account.holdings[s.code],units=typeof h==="number"?h:h?.units||0;if(!units||!t.rate)continue;
   if(turn%t.interval===0){const amount=money(units*money((s.basePrice||s.price)*t.rate));account.cash=money(account.cash+amount);records.push({code:s.code,type:t.kind==="bond"?"coupon":"dividend",amount});}
   if(t.term&&turn%t.term===0){const amount=money(units*(s.basePrice||s.price));account.cash=money(account.cash+amount);delete account.holdings[s.code];records.push({code:s.code,type:"redemption",amount});}
  }return records;
 }
 function roll(market,turn){for(const s of market)if(terms(s).term&&turn>0&&turn%terms(s).term===0)s.price=s.basePrice||s.price;}
 return {key,money,terms,restore,pressure,fundamentals,stabilize,safety,read,blocked,setControl,settle,roll};
})();
if(typeof module!=="undefined")module.exports=FMXRules;
