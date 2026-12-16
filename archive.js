document.addEventListener("DOMContentLoaded",()=>{
 const $=id=>document.getElementById(id),node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 const pct=n=>(n>=0?"+":"")+n.toFixed(2)+"%";
 function article(a){
  const el=node("article");el.className="gazette-article";el.append(node("p",a.category+" · "+a.time),node("h3",a.title));
  if(a.detail)el.append(node("p",a.detail));
  if(a.affected.length){const refs=node("p","Registry: ");for(const c of a.affected){const link=node("a",c);link.href="registry.html?security="+encodeURIComponent(c);refs.append(link,document.createTextNode(" "));}el.append(refs);}
  return el;
 }
 function draw(){
  const market=loadMarketSecurities(),state=FMXEconomy.read(localStorage,market),archive=loadSavedArray("newsArchive").filter(e=>typeof e==="string"),articles=FMXGazette.articles(archive,market.map(s=>s.code));
  $("gazetteEdition").textContent="Market turn "+state.turn+" · Latest available local edition";
  const pulse=$("gazettePulse");pulse.replaceChildren();
  const indices=marketIndices(market),composite=indices[0],ranked=market.map(s=>({...s,change:(s.price/s.basePrice-1)*100})).sort((a,b)=>b.change-a.change);
  const best=ranked[0],worst=ranked.at(-1);
  for(const [label,value,detail] of [["FMX Composite",composite.points.toFixed(2),pct(composite.change)],["Strongest listing",best.change>0?best.code:"None above opening",best.change>0?pct(best.change):"—"],["Weakest listing",worst.change<0?worst.code:"None below opening",worst.change<0?pct(worst.change):"—"]]){const card=node("div");card.className="registry-entry";card.append(node("p",label),node("h3",value),node("p",detail));pulse.append(card);}
  const lead=articles.find(a=>a.category==="Economic dispatch"||a.category==="Special bulletin"||a.category==="Market alert");
  $("gazetteHeadline").replaceChildren(lead?article(lead):node("p","No economic dispatch yet. Advance the market to generate the first edition."));
  const q=$("gazetteQuery").value.trim().toLowerCase(),cat=$("gazetteCategory").value,filtered=articles.filter(a=>(cat==="all"||a.category===cat)&&[a.title,a.detail,a.category,...a.affected].join(" ").toLowerCase().includes(q));
  $("gazetteArticles").replaceChildren();$("gazetteCount").textContent=filtered.length+" public reports";
  for(const a of filtered)$("gazetteArticles").append(article(a));if(!filtered.length)$("gazetteArticles").append(node("p","No matching public reports."));
  const raw=$("archiveList");raw.replaceChildren();for(const line of archive.slice().reverse())raw.append(node("li",line));if(!archive.length)raw.append(node("li","No activity recorded."));
 }
 $("gazetteQuery").addEventListener("input",draw);$("gazetteCategory").addEventListener("change",draw);draw();window.addEventListener("storage",e=>{if(["newsArchive","securitiesData","fmxEconomyV2"].includes(e.key))draw();});
});