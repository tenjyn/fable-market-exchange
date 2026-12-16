document.addEventListener("DOMContentLoaded",()=>{
  const $=id=>document.getElementById(id);
  const form=$("gmForm"),status=$("gmStatus"),ledger=$("gmLedger"),preview=$("gmPreviewResult");
  const securities=activeListings(loadMarketSecurities());
  const getTurn=()=>FMXEconomy.read(FMXSaveTxn.storage,loadMarketSecurities()).turn;
  const format=n=>"₥"+n.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  function element(tag,text){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;}
  function report(message){status.textContent=message;}
  function clock(){const turn=getTurn();$("gmTurn").textContent="Current market turn "+turn;$("gmStart").min=turn+1;$("gmStart").max=turn+365;return turn;}
  for(const sector of [...new Set(securities.map(s=>s.sector))].sort()){const option=element("option",sector);option.value=sector;$("gmSector").append(option);}
  for(const region of [...new Set(securities.map(s=>s.region))].sort()){const option=element("option",region);option.value=region;$("gmRegion").append(option);}
  for(const s of securities){
    const label=element("label"),check=element("input");check.type="checkbox";check.value=s.code;check.dataset.sector=s.sector;check.dataset.region=s.region;
    label.append(check,document.createTextNode(" "+s.code+" · "+s.name));$("gmTargets").append(label);
  }
  const checks=()=>[...$("gmTargets").querySelectorAll("input")];
  function values(){return {title:$("gmTitle").value,description:$("gmDescription").value,codes:checks().filter(c=>c.checked).map(c=>c.value),direction:$("gmDirection").value,magnitude:$("gmMagnitude").value,pattern:$("gmPattern").value,duration:$("gmDuration").value,startTurn:$("gmStart").value,visibility:$("gmVisibility").value,delay:$("gmDelay").value};}
  function hint(){
    const pattern=$("gmPattern").value,vol=$("gmDirection").value==="volatile";
    $("gmDuration").disabled=pattern==="shock";
    if(pattern==="shock")$("gmDuration").value="1";
    $("gmDelayWrap").hidden=$("gmVisibility").value!=="delayed";
    $("gmHint").textContent=pattern==="shock"?"One price shock on the activation turn.":pattern==="gradual"?(vol?"Volatility allowance divided across the selected turns.":"The percentage is the cumulative price multiplier across the selected turns."):"Warning: the full percentage applies on every turn and compounds.";
    preview.replaceChildren();
  }
  function draw(){
    ledger.replaceChildren();clock();
    let state;try{state=FMXGameMaster.read(FMXSaveTxn.storage);}catch(err){report(err.message);return;}
    if(!state.events.length){ledger.append(element("p","No interventions scheduled."));return;}
    for(const e of [...state.events].reverse()){
      const article=element("article");article.className="gm-event";
      article.append(element("h3",e.id+" · "+e.title),element("p",e.status.toUpperCase()+" · starts turn "+e.startTurn+" · "+e.direction+" "+e.magnitude+"% · "+e.pattern+" · "+e.visibility),
        element("p",e.description),element("p","Targets: "+e.codes.join(", ")),element("p","Applied turns: "+e.steps+" / "+(e.pattern==="shock"?1:e.duration)+" · Announced: "+(e.announced?"yes":"no")));
      const detail=element("details"),summary=element("summary","Audit trail");detail.append(summary);
      for(const a of e.audit){
        detail.append(element("p","Turn "+a.turn+" · "+a.action));
        if(a.changes)for(const c of a.changes)detail.append(element("p",c.code+": "+format(c.before)+" → "+format(c.after)));
      }
      article.append(detail);
      if(["scheduled","active"].includes(e.status)){
        const cancel=element("button","Cancel event");cancel.type="button";cancel.addEventListener("click",async()=>{
          try{await FMXSaveTxn.run(()=>{const current=FMXGameMaster.read(FMXSaveTxn.storage);FMXGameMaster.cancel(current,e.id,getTurn());FMXGameMaster.write(FMXSaveTxn.storage,current);report(e.id+" cancelled.");draw();});}catch(err){report(err.message);}
        });article.append(cancel);
      }
      ledger.append(article);
    }
  }
  $("gmAll").onclick=()=>{checks().forEach(c=>c.checked=true);preview.replaceChildren();};
  $("gmNone").onclick=()=>{checks().forEach(c=>c.checked=false);preview.replaceChildren();};
  $("gmSector").onchange=()=>{const sector=$("gmSector").value;if(sector)checks().forEach(c=>c.checked=c.dataset.sector===sector);preview.replaceChildren();};
  $("gmRegion").onchange=()=>{const region=$("gmRegion").value;if(region)checks().forEach(c=>c.checked=c.dataset.region===region);preview.replaceChildren();};
  form.addEventListener("input",hint);
  form.addEventListener("change",hint);
  $("gmPreview").onclick=()=>{
    try{
      const rows=FMXGameMaster.preview(values(),loadMarketSecurities(),clock());preview.replaceChildren();
      preview.append(element("h3","Illustrative effect without ordinary market movement"));
      for(const r of rows)preview.append(element("p",r.code+": "+format(r.current)+" → "+format(r.low)+(r.low!==r.high?" to "+format(r.high):"")));
      report("Preview only; no market changes made.");
    }catch(err){report(err.message);}
  };
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    try{
      await FMXSaveTxn.run(()=>{const turn=clock(),state=FMXGameMaster.read(FMXSaveTxn.storage),event=FMXGameMaster.create(state,values(),loadMarketSecurities(),turn);
      FMXGameMaster.write(FMXSaveTxn.storage,state);report(event.id+" scheduled for turn "+event.startTurn+".");form.reset();$("gmStart").value=turn+1;hint();draw();});
    }catch(err){report(err.message);}
  });
  $("gmStart").value=clock()+1;hint();draw();
  window.addEventListener("storage",e=>{if(e.key===FMXGameMaster.key||e.key==="fmxEconomyV2")draw();});
});