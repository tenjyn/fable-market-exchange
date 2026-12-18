// Shared demo rules, independent of browser APIs.
const FMXRules=(()=>{
 const key="fmxEmergencyV1", money=n=>Math.round(n*100)/100, clamp=n=>Math.max(25,Math.min(250,n));
 const bonds=new Set(["OBL","BRK","IRN","CWP","HWT","SDF","QLB","QIB","FGC","SLB","LWS","HWC"]);
 const shares=new Set(["CWT","HWS","BRG","QLT","QIA","EGS","SLP","SLM","LWM","SRL"]);
 function bondRate(s,issuer){const base=["OBL","FGC"].includes(s.code)? .004 : ["BRK","HWT","HWC"].includes(s.code)? .005 : .006;return Math.max(.0035,Math.min(.007,base+(issuer?(issuer.cash<issuer.openingCash*.75? .001 : issuer.cash>issuer.openingCash*1.5? -.0005 : 0):0)));}
 function executionPrice(s,action){const halfSpread=Math.min(.0035,.0005+(s.volatility||0)*.04+Math.abs((s.demand||100)-(s.supply||100))*.000005),friction=halfSpread+.001;return action==="buy"?Math.max(.01,Math.ceil(s.price*(1+friction)*100-1e-8)/100):Math.max(.01,Math.floor(s.price*(1-friction)*100+1e-8)/100);}
 function bondClose(s,turn){if(!bonds.has(s.code))return s.price;const face=s.basePrice||s.price,remaining=(120-turn%120)%120,band=.10*remaining/120;return money(Math.max(face*(1-band),Math.min(face*(1+band),s.price)));}
 function terms(s){return bonds.has(s.code)?{kind:"bond",rate:bondRate(s),interval:12,term:120}:shares.has(s.code)?{kind:"share",rate:.008,interval:12,term:0}:{kind:"contract",rate:0,interval:0,term:0};}
 function restore(s,saved){s.supply=Number.isFinite(saved?.supply)?clamp(saved.supply):100;s.demand=Number.isFinite(saved?.demand)?clamp(saved.demand):100;return s;}
 function pressure(s,qty,action){s.demand=clamp((s.demand||100)+(action==="buy"?1:-1)*qty*.35);}
 function fundamentals(s,rng){s.supply=clamp(100+((s.supply||100)-100)*.94+(rng()-.5)*4);s.demand=clamp(100+((s.demand||100)-100)*.94+(rng()-.5)*4);return Math.max(-.008,Math.min(.008,(s.demand-s.supply)/5000));}
 // Normal closes mean-revert in log space; GM interventions are subsequently bounded by the absolute safety range.
 // Uniform shocks have variance 1/3 on [-1,1]. Normalize to unit variance so
 // the catalog volatility denotes the standard deviation of ordinary daily log shocks.
 function dailyShock(volatility,rng=Math.random,scale=1){return (rng()*2-1)*Math.sqrt(3)*volatility*scale;}
 function stabilize(s,move=0,scarcityPremium=0){const base=s.basePrice||s.price||1,anchor=base*(1+Math.max(0,Math.min(.2,scarcityPremium))),log=Math.log(Math.max(1,s.price)/anchor),step=Math.max(-.22,Math.min(.22,move-.055*log));return money(Math.max(1,Math.min(base*8,Math.max(base*.15,s.price*Math.exp(step)))));}
 function observedVolatility(s,days=90){const h=(s.history||[]).slice(-(days+1)),r=[];let up=0,down=0,flat=0;for(let i=1;i<h.length;i++){if(!(h[i]>0&&h[i-1]>0))continue;const d=Math.log(h[i]/h[i-1]);r.push(d);if(d>0)up++;else if(d<0)down++;else flat++;}const mean=r.reduce((a,b)=>a+b,0)/Math.max(1,r.length),sd=r.length>1?Math.sqrt(r.reduce((a,b)=>a+(b-mean)**2,0)/(r.length-1)):null;return {observations:r.length,up,down,flat,sd};}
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
 return {key,money,bondRate,executionPrice,bondClose,terms,restore,pressure,fundamentals,dailyShock,stabilize,observedVolatility,safety,read,blocked,setControl,settle,roll};
})();
if(typeof module!=="undefined")module.exports=FMXRules;
