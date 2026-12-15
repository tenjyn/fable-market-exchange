// Only consumes the public news archive; never reads the private Game Master ledger.
const FMXGazette=(()=>{
 function parse(entry,codes=[]){
  if(typeof entry!=="string")return null;
  const match=entry.match(/^\[([^\]]+)\]\s*/);const time=match?match[1]:"Earlier dispatch";const text=match?entry.slice(match[0].length):entry;
  const dispatch=text.match(/^(?:💥 |📉 )?\[DISPATCH\]\s*(.*)$/u),gm=text.match(/^\[GM EVENT\]\s*(.*)$/u);
  if(dispatch||gm){
   const body=(dispatch||gm)[1];const sep=gm?" — ":". ";const i=body.indexOf(sep);
   const title=i<0?body:body.slice(0,i);const detail=i<0?"":body.slice(i+sep.length);
   const tail=dispatch?body.match(/Affected:\s*([A-Z0-9, ]+)\.?$/):null;
   const affected=tail?tail[1].split(",").map(x=>x.trim()).filter(c=>codes.includes(c)):[];
   return {category:gm?"Special bulletin":"Economic dispatch",title,detail,time,affected,raw:entry};
  }
  if(/^🏦\s*(?:✅|🪙|⚠️)/u.test(text))return null; // Personal player orders are not editorial news.
  if(/^🏦\s*/u.test(text))return {category:"Institutional activity",title:text.replace(/^🏦\s*/u,""),detail:"Recorded institutional transaction in the simulated exchange.",time,affected:[],raw:entry};
  if(/^(?:💥|📉)/u.test(text))return {category:"Market alert",title:text,detail:"Recorded market alert.",time,affected:[],raw:entry};
  return null;
 }
 function articles(archive,codes){return archive.map(x=>parse(x,codes)).filter(Boolean).reverse();}
 return {parse,articles};
})();
if(typeof module!=="undefined")module.exports=FMXGazette;
