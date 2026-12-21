document.addEventListener("DOMContentLoaded",()=>{
 const $=id=>document.getElementById(id), market=loadMarketSecurities(), state=FMXEconomy.read(localStorage,market),supply=FMXEconomy.viewSupply(state,market,loadPortfolioData().portfolio);
 if(!window.FMXShared)FMXEconomy.ensureIssuers(state,market,[loadPortfolioData().portfolio]);
 const money=n=>"₥"+n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}),pct=n=>(n>=0?"+":"")+n.toFixed(2)+"%";
 const node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 const link=(title,href)=>{const e=node("a",title);e.href=href;return e;};
 const entries=[...activeListings(market).map(s=>({kind:"security",id:s.code,name:s.name,regions:[s.region],sectors:[s.sector],desc:s.desc,data:s})),...FMXEconomy.names.map(name=>{const st=FMXEconomy.strategies[name];return {kind:"institution",id:name,name,regions:st.regions,sectors:st.sectors,desc:st.label,data:st};})];
 for(const [id,values] of [["registryRegion",market.map(s=>s.region)],["registrySector",market.map(s=>s.sector)]])for(const v of [...new Set(values)].sort()){const o=node("option",v);o.value=v;$(id).append(o);}
 function url(e){return "registry.html?"+e.kind+"="+encodeURIComponent(e.id);}
 function draw(){
  const list=$("registryEntries"),q=$("registryQuery").value.trim().toLowerCase(),kind=$("registryKind").value,region=$("registryRegion").value,sector=$("registrySector").value;
  const filtered=entries.filter(e=>(kind==="all"||e.kind===kind)&&(!region||e.regions.includes(region))&&(!sector||e.sectors.includes(sector))&&[e.id,e.name,e.desc,...e.regions,...e.sectors].join(" ").toLowerCase().includes(q));
  list.replaceChildren();$("registryCount").textContent=filtered.length+" of "+entries.length+" registry entries";
  for(const e of filtered){const a=node("article");a.className="registry-entry";a.dataset.kind=e.kind;
    const heading=node("h3");heading.append(link(e.name,url(e)));a.append(node("p",e.kind==="security"?e.id+(isActiveListing(e.id)?" · ACTIVE SECURITY":" · LEGACY SECURITY (SELL ONLY)"):"INSTITUTION"),heading,node("p",e.desc),node("p",(e.regions.join(" · ")||"No regional preference")+" / "+e.sectors.join(", ")));
    if(e.kind==="security")a.append(node("p",money(e.data.price)+" · "+pct((e.data.price/e.data.basePrice-1)*100)));
    else a.append(node("p","Account value: "+money(FMXEconomy.equity(state.profiles[e.id],market,state))));
    list.append(a);
  }if(!filtered.length)list.append(node("p","No entries match these filters."));
 }
 const params=new URLSearchParams(location.search),legacy=market.find(s=>s.activeListing===false&&s.code===params.get('security')),selected=entries.find(e=>params.get(e.kind)===e.id)||(legacy?{kind:'security',id:legacy.code,name:legacy.name,regions:[legacy.region],sectors:[legacy.sector],desc:legacy.desc,data:legacy}:null);
 if(selected){const profile=$("registryProfile"),e=selected,s=e.data;profile.hidden=false;
  profile.append(node("p",e.kind==="security"?(isActiveListing(e.id)?"LISTED INSTRUMENT · ":"LEGACY RECORD · ")+e.id:"INSTITUTIONAL DOSSIER"),node("h2",e.name),node("p",e.desc));
  const details=node("dl"),pair=(label,value)=>details.append(node("dt",label),node("dd",value));
  if(e.kind==="security"){
    const risk=s.volatility<=.03?"Lower":s.volatility<=.06?"Moderate":"Higher";
    pair("Listing status",isActiveListing(s.code)?"Active":"Legacy — existing holdings may be sold only");if(supply[s.code]){pair("Issued units",supply[s.code].issued.toLocaleString());pair("Exchange stock",supply[s.code].available.toLocaleString());}pair("Regional market",s.region);pair("Sector",s.sector);pair(isActiveListing(s.code)?"Current quote":"Liquidation reference",money(s.price));pair("Daily change",s.history.length>1?pct((s.price/s.history.at(-2)-1)*100):"No prior close");pair("Catalog opening quote",money(s.basePrice));pair("Change from opening",pct((s.price/s.basePrice-1)*100));pair("Standard daily shock target",(s.volatility*100).toFixed(1)+"% · "+risk);const vol=FMXRules.observedVolatility(s);pair("Observed daily volatility (up to 90 returns)",vol.sd===null?"Not enough closes":(vol.sd*100).toFixed(2)+"%");pair("Observed daily movements",vol.up+" up / "+vol.down+" down / "+vol.flat+" unchanged");pair("Supply / demand (baseline 100)",s.supply.toFixed(1)+" / "+s.demand.toFixed(1));const t=FMXRules.terms(s);pair("Instrument income",t.rate?(t.rate*100).toFixed(1)+"% of opening quote every 12 turns"+(t.kind==="share"?" maximum; earnings-dependent":"; prefunded coupon"):"None");pair("Nominal periodic yield",t.rate?(t.rate*s.basePrice/s.price*100).toFixed(2)+"%":"None");const issuer=state.issuers?.rows[s.code];if(issuer){pair("Issuer operating cash",money(issuer.cash/100));pair("Retained operating earnings",money((issuer.revenue-issuer.expense-issuer.dividends)/100));if(t.term){pair("Principal escrow",money(issuer.principal/100));pair("Coupon escrow",money(issuer.coupon/100));}}if(t.term)pair("Next maturity turn",String((Math.floor(state.turn/t.term)+1)*t.term));pair("Recorded quote range",money(Math.min(...s.history))+" – "+money(Math.max(...s.history)));
    profile.append(details);if(isActiveListing(s.code)||loadPortfolioData().portfolio[s.code]?.units>0)profile.append(link((isActiveListing(s.code)?"Trade ":"Sell legacy ")+s.code,"exchange.html?security="+encodeURIComponent(s.code)));else profile.append(node("p","Legacy instrument — not available for new purchases."));
    const related=activeListings(market).filter(other=>other.code!==s.code&&other.region===s.region).slice(0,6);profile.append(node("h3","Related regional listings"));
    const ul=node("ul");for(const other of related){const li=node("li");li.append(link(other.code+" · "+other.name,"registry.html?security="+encodeURIComponent(other.code)));ul.append(li);}profile.append(ul);
  }else{
    const p=state.profiles[e.id],value=FMXEconomy.equity(p,market,state);
    pair("Trading strategy",s.label);pair("Sector preferences",s.sectors.join(", "));pair("Regional preferences",s.regions.join(", ")||"None");pair("Cash reserve target",(s.reserve*100).toFixed(0)+"% of opening capital");pair("Maximum order size",s.maxOrder+" units");pair("Cash",money(p.cash));pair("Account value",money(value));pair("Return since opening",pct((value/FMXEconomy.openingCash-1)*100));
    profile.append(details,node("h3","Current holdings"));
    const ul=node("ul");for(const [code,units] of Object.entries(p.holdings)){const li=node("li");li.append(link(code+" · "+units+" units","registry.html?security="+encodeURIComponent(code)));ul.append(li);}if(!ul.children.length)ul.append(node("li","No positions recorded."));profile.append(ul,node("h3","Recent institutional trades"));
    for(const entry of p.history.slice(-5).reverse())profile.append(node("p",entry));if(!p.history.length)profile.append(node("p","No trades recorded."));
  }
  profile.append(node("p","Simulation dossier; commercial details are provisional, not established Fable canon."),link("Return to full directory","registry.html"));
 }else if(params.has("security")||params.has("institution")){$("registryProfile").hidden=false;$("registryProfile").append(node("h2","Entry not found"),link("Browse all entries","registry.html"));}
 $("registryQuery").addEventListener("input",draw);for(const id of ["registryKind","registryRegion","registrySector"])$(id).addEventListener("change",draw);draw();
});
