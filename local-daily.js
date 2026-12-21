// The browser-local market has one persisted scheduled date, not a quote timer per tab.
const FMXLocalDaily=(()=>{
 const key="fmxEconomyV2",money=n=>"₥"+Number(n).toFixed(2);
 function commit(values){for(const [k,v] of Object.entries(values))FMXSaveTxn.storage.setItem(k,JSON.stringify(v));}
 function read(){const market=loadMarketSecurities(),state=FMXEconomy.read(FMXSaveTxn.storage,market);return {market,state};}
 function close(kind,now=Date.now()){
  const {market,state}=read(),clock=FMXClock.restore(state.dailyClock,now);
  cachedData=undefined;const migrated=FMXEconomy.ensureSupply(state,market,[loadPortfolioData().portfolio]);const monetaryMigration=FMXEconomy.ensureClearing(state),issuerMigration=FMXEconomy.ensureIssuers(state,market,[loadPortfolioData().portfolio]);if(!state.dailyClock||migrated||monetaryMigration||issuerMigration){state.dailyClock=clock;FMXEconomy.write(FMXSaveTxn.storage,state);}
  if(kind==="auto"&&!FMXClock.due(clock,now))return false;
  const controls=FMXRules.read(FMXSaveTxn.storage);if(controls.paused){if(kind==="manual")throw Error("Market clock paused by Game Master.");return false;}
  const director=FMXGameMaster.read(FMXSaveTxn.storage);cachedData=undefined;
  const data=structuredClone(loadPortfolioData()),account={cash:data.marks,holdings:data.portfolio,lastIncomeTurn:data.lastIncomeTurn||0,bank:FMXCommerce.bank(data.bank),equityHistory:data.equityHistory||[]};
  const news=loadSavedArray("newsArchive").filter(v=>typeof v==="string"),trades=loadSavedArray("npcTradeLog").filter(v=>typeof v==="string"),history=data.tradeHistory||[];
  if(!account.equityHistory.length)FMXAnalytics.record(account,market,state.turn,FMXCommerce.netClaims(state.commerce.campaign),state);
  if(!state.history.length)FMXCommerce.closeHistory(state,market,marketIndices);
  const r=FMXEconomy.turn(state,market,Math.random,controls,[account.holdings]),turn=state.turn,intervention=FMXGameMaster.apply(director,market,turn);
  FMXCommerce.bankTick(state.commerce.campaign,turn);
  const payments=FMXEconomy.settleAll(state,market,[{id:'local',account}],turn);for(const x of payments.local)history.push("[Turn "+turn+"] "+x.type+" "+x.code+" "+money(x.amount));
  const interest=FMXCommerce.interest(account,turn),wages=FMXCommerce.fundedPayroll(state.commerce.campaign,account,turn,state);
  if(interest)history.push("[Turn "+turn+"] Loan interest "+money(interest));if(wages)history.push("[Turn "+turn+"] Payroll "+money(wages));
  for(const [name,p] of Object.entries(state.profiles))for(const x of payments['npc:'+name]){p.history.push("[Turn "+turn+"] "+x.type+" "+x.code+" "+money(x.amount));p.history=p.history.slice(-50);}
  FMXRules.roll(market,turn);for(const x of market){FMXRules.safety(x);x.history[x.history.length-1]=x.price;}
  for(const trade of r.trades){const r=trade;const msg="🏦 "+r.name+" "+(r.action==="buy"?"buys":"sells")+" "+r.qty+" units of "+r.target+" at "+money(r.price),entry="[Turn "+turn+"] "+msg;state.profiles[r.name].history.push(entry);state.profiles[r.name].history=state.profiles[r.name].history.slice(-50);trades.push(entry);news.push(entry);}
  if(r.dispatch)news.push("[Turn "+turn+"] "+(r.dispatch.factor>1?"💥":"📉")+" [DISPATCH] "+r.dispatch.title+". "+r.dispatch.detail+" Affected: "+r.dispatch.affected.join(", ")+".");
  for(const a of intervention.announcements)news.push("[Turn "+turn+"] "+a);
  news.push("[Turn "+turn+"] [MARKET CLOSE] "+(kind==="auto"?"Scheduled daily close "+FMXClock.day(now):"Manual test day advance"));
  state.dailyClock=FMXClock.record(clock,kind,now);FMXCommerce.closeHistory(state,market,marketIndices);
  FMXAnalytics.record(account,market,turn,FMXCommerce.netClaims(state.commerce.campaign),state);
  commit({fablePortfolio:{marks:account.cash,portfolio:account.holdings,tradeHistory:history,lastIncomeTurn:account.lastIncomeTurn,bank:account.bank,equityHistory:account.equityHistory},securitiesData:market,[key]:state,fmxGMEventsV1:director,newsArchive:news.slice(-100),npcTradeLog:trades.slice(-100)});return true;
 }
 let busy=false;
 function render(){let el=document.getElementById("dailyClockStatus");if(!el){el=document.createElement("p");el.id="dailyClockStatus";el.className="daily-close-status";el.setAttribute("role","status");document.querySelector("main")?.prepend(el);}const shared=window.FMXShared,state=shared?null:read().state,c=shared?.clock||FMXClock.restore(state.dailyClock),paused=shared?.clock?.paused??FMXRules.read(FMXSaveTxn.storage).paused;el.textContent=FMXClock.describe(c,paused);}
 async function run(kind){if(window.FMXShared||busy)return;busy=true;const manual=document.getElementById('advanceMarket');if(manual)manual.disabled=true;let navigating=false;try{if(!navigator.locks){throw Error("Daily market requires a modern browser with Web Locks.");}const changed=await FMXSaveTxn.run(()=>close(kind),{fresh:true});if(changed||FMXSaveTxn.consumeRecovery()){navigating=true;const select=document.getElementById("productDropdown");if(select?.value){const u=new URL(location.href);u.searchParams.set("security",select.value);location.replace(u.href);}else location.reload();}else render();}catch(e){const el=document.getElementById("tradeStatus")||document.getElementById("dailyClockStatus");if(el)el.textContent=e.message;else console.error("Daily close:",e.message);}finally{busy=false;if(manual&&!navigating)manual.disabled=false;}}
 function start(){if(window.FMXShared){render();return;}if(new URLSearchParams(location.search).get('sample')==='1000'&&['','index.html','portfolio.html'].includes(location.pathname.split('/').pop()))return;const button=document.getElementById("advanceMarket");if(button)button.onclick=()=>run("manual");const refresh=document.getElementById("pauseMarket");if(refresh)refresh.onclick=()=>run("auto");run("auto");setInterval(()=>run("auto"),30000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)run("auto");});const observedTurn=read().state.turn;window.addEventListener("storage",e=>{if(e.key===FMXSaveTxn.revision){if(read().state.turn!==observedTurn)location.reload();}});}
 return {start,run};
})();document.addEventListener("DOMContentLoaded",FMXLocalDaily.start);
