document.addEventListener("DOMContentLoaded",()=>{
  const body=document.getElementById("institutionTable");
  if(!body)return;
  const marks=n=>"₥"+n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
  function draw(){
    const market=loadMarketSecurities(), state=FMXEconomy.read(localStorage,market);
    body.replaceChildren();
    for(const name of FMXEconomy.names){
      const p=state.profiles[name],value=FMXEconomy.equity(p,market,state);
      const row=document.createElement("tr");
      for(const [i,valueText] of [name+(p.status==='inactive'?' (inactive)':''),FMXEconomy.strategies[name].label,marks(p.cash),marks(value),marks(value-FMXEconomy.openingCash)].entries()){
        const cell=document.createElement("td");if(i===0){const a=document.createElement("a");a.href="registry.html?institution="+encodeURIComponent(name);a.textContent=valueText;cell.append(a);}else cell.textContent=valueText;row.appendChild(cell);
      }
      body.appendChild(row);
    }
  }
  draw();
  window.addEventListener("storage",e=>{if(e.key==="fmxEconomyV2"||e.key==="securitiesData")draw();});
});

