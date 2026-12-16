// The browser-local market has one persisted scheduled date, not a quote timer per tab.
const FMXLocalDaily=(()=>{
 const key="fmxEconomyV2",journal="fmxDailyJournalV1",lock="fmx-local-close",money=n=>"₥"+Number(n).toFixed(2);
 const owned=["fablePortfolio","securitiesData",key,"fmxGMEventsV1","newsArchive","npcTradeLog"];
 function recover(){const raw=localStorage.getItem(journal);if(!raw)return false;const values=JSON.parse(raw);if(!values||Object.keys(values).some(k=>!owned.includes(k)||typeof values[k]!=="string"))throw Error("Invalid local close journal.");for(const [k,v] of Object.entries(values))localStorage.setItem(k,v);localStorage.removeItem(journal);return true;}
 function commit(values){const encoded=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,JSON.stringify(v)]));localStorage.setItem(journal,JSON.stringify(encoded));recover();}
 function read(){const market=loadMarketSecurities(),state=FMXEconomy.read(localStorage,market);return {market,state};}
 function close(kind,now=Date.now()){
  const recovered=recover(),{market,state}=read(),clock=FMXClock.restore(state.dailyClock,now);
  if(!state.dailyClock){state.dailyClock=clock;FMXEconomy.write(localStorage,state);}
  if(recovered)return true;
  if(kind==="auto"&&!FMXClock.due(clock,now))return false;
  const controls=FMXRules.read(localStorage);if(controls.paused){if(kind==="manual")throw Error("Market clock paused by Game Master.");return false;}
  const director=FMXGameMaster.read(localStorage);cachedData=undefined;
  const data=structuredClone(loadPortfolioData()),account={cash:data.marks,holdings:data.portfolio,lastIncomeTurn:data.lastIncomeTurn||0,bank:FMXCommerce.bank(data.bank),equityHistory:data.equityHistory||[]};
  const news=loadSavedArray("newsArchive").filter(v=>typeof v==="string"),trades=loadSavedArray("npcTradeLog").filter(v=>typeof v==="string"),history=data.tradeHistory||[];
  if(!account.equityHistory.length)FMXAnalytics.record(account,market,state.turn,FMXCommerce.netClaims(state.commerce.campaign));
  if(!state.history.length)FMXCommerce.closeHistory(state,market,marketIndices);
  const r=FMXEconomy.turn(state,market,Math.random,controls),turn=state.turn,intervention=FMXGameMaster.apply(director,market,turn);
  FMXCommerce.bankTick(state.commerce.campaign,turn);
  for(const x of FMXRules.settle(account,market,turn))history.push("[Turn "+turn+"] "+x.type+" "+x.code+" "+money(x.amount));
  const interest=FMXCommerce.interest(account,turn),wages=FMXCommerce.payroll(state.commerce.campaign,account,turn);
  if(interest)history.push("[Turn "+turn+"] Loan interest "+money(interest));if(wages)history.push("[Turn "+turn+"] Payroll "+money(wages));
  for(const p of Object.values(state.profiles).filter(p=>p.status!=="inactive"))for(const x of FMXRules.settle(p,market,turn)){p.history.push("[Turn "+turn+"] "+x.type+" "+x.code+" "+money(x.amount));p.history=p.history.slice(-50);}
  FMXRules.roll(market,turn);for(const x of market){FMXRules.safety(x);x.history[x.history.length-1]=x.price;}
  if(r.qty){const msg="🏦 "+r.name+" "+(r.action==="buy"?"buys":"sells")+" "+r.qty+" units of "+r.target+" at "+money(r.price),entry="[Turn "+turn+"] "+msg;state.profiles[r.name].history.push(entry);state.profiles[r.name].history=state.profiles[r.name].history.slice(-50);trades.push(entry);news.push(entry);}
  if(r.dispatch)news.push("[Turn "+turn+"] "+(r.dispatch.factor>1?"💥":"📉")+" [DISPATCH] "+r.dispatch.title+". "+r.dispatch.detail+" Affected: "+r.dispatch.affected.join(", ")+".");
  for(const a of intervention.announcements)news.push("[Turn "+turn+"] "+a);
  news.push("[Turn "+turn+"] [MARKET CLOSE] "+(kind==="auto"?"Scheduled daily close "+FMXClock.day(now):"Manual test day advance"));
  state.dailyClock=FMXClock.record(clock,kind,now);FMXCommerce.closeHistory(state,market,marketIndices);
  FMXAnalytics.record(account,market,turn,FMXCommerce.netClaims(state.commerce.campaign));
  commit({fablePortfolio:{marks:account.cash,portfolio:account.holdings,tradeHistory:history,lastIncomeTurn:account.lastIncomeTurn,bank:account.bank,equityHistory:account.equityHistory},securitiesData:market,[key]:state,fmxGMEventsV1:director,newsArchive:news.slice(-100),npcTradeLog:trades.slice(-100)});return true;
 }
 let busy=false;
 function render(){const el=document.getElementById("dailyClockStatus");if(!el)return;const state=read().state,clock=FMXClock.restore(state.dailyClock),paused=FMXRules.read(localStorage).paused;el.textContent=(paused?"Daily close paused by Game Master. ":FMXClock.due(clock)?"Daily close due. ":"Next automatic close: midnight Central Time. ")+"Scheduled date: "+clock.lastAutoDay+" · Manual test days: "+clock.manualDays;}
 async function run(kind){if(window.FMXShared||busy)return;busy=true;const manual=document.getElementById('advanceMarket');if(manual)manual.disabled=true;let navigating=false;try{if(!navigator.locks){throw Error("Daily market requires a modern browser with Web Locks.");}const changed=await navigator.locks.request(lock,()=>close(kind));if(changed){navigating=true;const select=document.getElementById("productDropdown");if(select?.value){const u=new URL(location.href);u.searchParams.set("security",select.value);location.replace(u.href);}else location.reload();}else render();}catch(e){const el=document.getElementById("tradeStatus")||document.getElementById("dailyClockStatus");if(el)el.textContent=e.message;else console.error("Daily close:",e.message);}finally{busy=false;if(manual&&!navigating)manual.disabled=false;}}
 function start(){if(window.FMXShared||new URLSearchParams(location.search).get('sample')==='1000'&&['','index.html','portfolio.html'].includes(location.pathname.split('/').pop()))return;const button=document.getElementById("advanceMarket");if(button)button.onclick=()=>run("manual");const refresh=document.getElementById("pauseMarket");if(refresh)refresh.onclick=()=>run("auto");run("auto");setInterval(()=>run("auto"),30000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)run("auto");});window.addEventListener("storage",e=>{if(e.key===key&&e.oldValue&&e.newValue){try{if(JSON.parse(e.oldValue).turn!==JSON.parse(e.newValue).turn)location.reload();}catch{}}});}
 return {start,run};
})();document.addEventListener("DOMContentLoaded",FMXLocalDaily.start);