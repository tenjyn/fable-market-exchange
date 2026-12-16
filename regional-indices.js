document.addEventListener("DOMContentLoaded",()=>{
 const el=document.getElementById("regionalIndices");if(!el)return;
 function draw(){
   el.replaceChildren();
   const table=document.createElement("table"),head=document.createElement("thead"),body=document.createElement("tbody"),tr=document.createElement("tr");
   for(const title of ["Market","Listings","Index","Change"]){const th=document.createElement("th");th.textContent=title;tr.append(th);}head.append(tr);
   for(const r of marketIndices(typeof FMXSample!=='undefined'&&FMXSample.active()?FMXSample.build().market:loadMarketSecurities())){const row=document.createElement("tr");
     for(const value of [r.name,r.count,r.points.toFixed(2),(r.change>=0?"+":"")+r.change.toFixed(2)+"%"]){const td=document.createElement("td");td.textContent=value;row.append(td);}
     body.append(row);
   }table.append(head,body);el.append(table);
 }
 draw();document.addEventListener("fmx:market-update",draw);
 window.addEventListener("storage",e=>{if(e.key==="securitiesData")draw();});
});