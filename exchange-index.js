document.addEventListener("DOMContentLoaded",()=>{
  const body=document.getElementById("securitiesTable"),filter=document.getElementById("indexFilter");
  if(!body||!filter)return;
  function draw(){
    body.replaceChildren();
    const q=filter.value.trim().toLowerCase();
    const market=loadMarketSecurities(),supply=FMXEconomy.viewSupply(FMXEconomy.read(localStorage,market),market,loadPortfolioData().portfolio);const matches=activeListings(market).filter(s=>[s.code,s.name,s.sector,s.region,s.desc].join(" ").toLowerCase().includes(q));
    for(const s of matches){
      const tr=document.createElement("tr");
      const change=s.history.length>1?(s.price/s.history.at(-2)-1)*100:null;
      const fields=[s.code,s.name,"₥"+s.price.toFixed(2),s.sector,s.region,change===null?"—":(change>=0?"+":"")+change.toFixed(2)+"%",(s.volatility*100).toFixed(1)+"% / "+(()=>{const v=FMXRules.observedVolatility(s);return v.sd===null?"—":(v.sd*100).toFixed(2)+"%";})(),(supply[s.code]?.available??0)+" / "+(supply[s.code]?.issued??0),s.desc];
      for(const [i,f] of fields.entries()){const td=document.createElement("td");if(i===0){const a=document.createElement("a");a.href="registry.html?security="+encodeURIComponent(s.code);a.textContent=f;td.append(a);}else td.textContent=f;tr.appendChild(td);}
      body.appendChild(tr);
    }
    if(!matches.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=9;td.textContent="No matching securities.";tr.appendChild(td);body.appendChild(tr);}
  }
  filter.addEventListener("input",draw);draw();
  window.addEventListener("storage",e=>{if(e.key==="securitiesData")draw();});
});
