document.addEventListener("DOMContentLoaded",()=>{
  const body=document.getElementById("institutionTable");
  if(!body)return;
  const marks=n=>"₥"+n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
  function draw(){
    const market=loadMarketSecurities(), state=FMXEconomy.read(localStorage,market);
    body.replaceChildren();
    for(const name of FMXEconomy.names){
      const p=state.profiles[name],value=FMXEconomy.equity(p,market);
      const row=document.createElement("tr");
      for(const valueText of [name,FMXEconomy.strategies[name].label,marks(p.cash),marks(value),marks(value-FMXEconomy.openingCash)]){
        const cell=document.createElement("td");cell.textContent=valueText;row.appendChild(cell);
      }
      body.appendChild(row);
    }
  }
  draw();
  window.addEventListener("storage",e=>{if(e.key==="fmxEconomyV2"||e.key==="securitiesData")draw();});
});
