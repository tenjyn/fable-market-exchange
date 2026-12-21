// Observed closes only. No backfilled account returns or fabricated daily quotations.
const FMXAnalytics=(()=>{
 const limit=1441,money=n=>Math.round(n*100)/100;
 function validHistory(raw){return (Array.isArray(raw)?raw:[]).filter(x=>x&&Number.isSafeInteger(x.turn)&&x.turn>=0&&Number.isFinite(x.value)).sort((a,b)=>a.turn-b.turn).slice(-limit);}
 function mark(s,state){const e=typeof module!=="undefined"?require("./economy.js"):FMXEconomy;return s.price+(state?e.accrued(state,s):0);}
 function equity(a,market,claims=0,state){const holdings=a.holdings||a.portfolio||{};return money((a.cash??a.marks??0)+market.reduce((n,s)=>n+(typeof holdings[s.code]==="number"?holdings[s.code]:holdings[s.code]?.units||0)*mark(s,state),0)-(a.bank?.debt||0)+claims);}
 function record(a,market,turn,claims=0,state){const h=validHistory(a.equityHistory),value=equity(a,market,claims,state);if(h.at(-1)?.turn===turn)h[h.length-1]={turn,value};else h.push({turn,value});a.equityHistory=h.slice(-limit);return a.equityHistory;}
 function series(s,turn){const h=Array.isArray(s.history)?s.history:[];return h.map((value,i)=>({turn:turn-h.length+1+i,value})).filter(p=>Number.isFinite(p.value)&&p.turn>=0);}
 function change(s){const h=s.history||[],previous=h.length>1?h.at(-2):null;return previous>0?{amount:money(s.price-previous),pct:(s.price/previous-1)*100}:null;}
 function windowed(points,days){if(!points.length)return [];const end=points.at(-1).turn;return points.filter(p=>p.turn>=end-days);}
 function holdings(a,market,state){return market.filter(s=>a.portfolio?.[s.code]?.units>0).map(s=>{const h=a.portfolio[s.code],value=money(h.units*mark(s,state)),basis=money(h.units*h.avgCost),pl=money(value-basis);return {...s,units:h.units,avgCost:h.avgCost,value,basis,pl,returnPct:basis>0?pl/basis*100:null,day:change(s)};});}
 return {mark,limit,validHistory,equity,record,series,change,windowed,holdings};
})();if(typeof module!=="undefined")module.exports=FMXAnalytics;
