const $=id=>document.getElementById(id);let me=null;const money=n=>"₥"+n.toFixed(2);
async function api(p,data){const r=await fetch(p,data===undefined?{}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const v=await r.json();if(!r.ok)throw Error(v.error);return v;}
function text(parent,t){const p=document.createElement("p");p.textContent=t;parent.append(p);}
async function refresh(){const m=await api("/api/market");try{me=await api("/api/me");}catch{me=null;}
 $("auth").hidden=!!me;$("player").hidden=!me;$("admin").hidden=me?.role!=="admin";
 $("marketTitle").textContent="Market turn "+m.turn+" · "+(m.controls.halted?"Trading halted":"Trading open")+" · "+FMXClock.describe(m.clock,m.controls.paused);
 for(const id of ["code","controlCode","targets"]){const el=$(id),old=[...el.selectedOptions].map(o=>o.value);el.replaceChildren();for(const s of [...m.market,...(id==="targets"?[]:(m.legacyHoldings||[]))]){const o=document.createElement("option");o.value=s.code;o.textContent=s.code+" · "+s.name+(id==="code"&&s.activeListing===false?" (legacy — sell only)":"");o.selected=old.includes(s.code);el.append(o);}}
 $("quotes").replaceChildren();for(const s of m.market.filter(s=>s.activeListing!==false))text($("quotes"),s.code+" "+money(s.price)+" · "+(m.supply?.[s.code]?.available??"—")+" / "+(m.supply?.[s.code]?.issued??"—")+" units available"+(m.controls.suspended.includes(s.code)?" · suspended":""));
 $("news").replaceChildren();for(const n of [...m.news].reverse())text($("news"),"Turn "+n.turn+" · "+n.title+(n.detail?" — "+n.detail:""));
 if(me){$("identity").textContent=me.name+" · "+me.role;$("balance").textContent="Cash "+money(me.account.cash);$("debt").textContent="Outstanding debt "+money(me.account.bank?.debt||0);$("holdings").textContent="Holdings: "+(Object.entries(me.account.holdings).map(([c,u])=>c+" "+u).join(", ")||"none");}
 if(me?.role==="admin"){for(const id of ["corpSource","corpTarget"]){$(id).replaceChildren();for(const n of m.institutions){const o=document.createElement("option");o.value=n;o.textContent=n;$(id).append(o);}}$("corpTarget").selectedIndex=1;$("routes").replaceChildren();for(const r of m.routes){const b=document.createElement("button");b.textContent=r.from+" → "+r.to+" · "+(r.open?"Close":"Open");b.onclick=()=>run(()=>api("/api/admin/route",{id:r.id,open:!r.open}));$("routes").append(b);}$("startTurn").min=m.turn+1;if(Number($("startTurn").value)<=m.turn)$("startTurn").value=m.turn+1;const a=await api("/api/admin/events");$("events").replaceChildren();for(const e of a.events){text($("events"),e.id+" · "+e.title+" · "+e.status);if(["scheduled","active"].includes(e.status)){const b=document.createElement("button");b.textContent="Cancel "+e.id;b.onclick=()=>run(()=>api("/api/admin/cancel",{id:e.id}));$("events").append(b);}}}
}
let busy=false;async function run(fn){if(busy)return;busy=true;try{await fn();$("status").textContent="Completed.";await refresh();}catch(e){$("status").textContent=e.message;}finally{busy=false;}}
const credentials=()=>({name:$("name").value,password:$("password").value});
$("authForm").onsubmit=e=>{e.preventDefault();run(async()=>{await api("/api/login",credentials());$("password").value="";});};
$("register").onclick=()=>run(async()=>{await api("/api/register",credentials());$("password").value="";});
$("logout").onclick=()=>run(()=>api("/api/logout",{}));
$("tradeForm").onsubmit=e=>{e.preventDefault();run(()=>api("/api/trade",{code:$("code").value,qty:Number($("qty").value),action:e.submitter.value}));};
$("advance").onclick=()=>run(()=>api("/api/admin/advance",{}));
$("controlForm").onsubmit=e=>{e.preventDefault();run(()=>api("/api/admin/control",{action:$("action").value,code:$("controlCode").value,reason:$("reason").value}));};
$("eventForm").onsubmit=e=>{e.preventDefault();run(()=>api("/api/admin/event",{title:$("title").value,description:$("description").value,codes:[...$("targets").selectedOptions].map(o=>o.value),direction:$("direction").value,magnitude:Number($("magnitude").value),pattern:$("pattern").value,duration:Number($("duration").value),startTurn:Number($("startTurn").value),visibility:$("visibility").value,delay:Number($("delay").value)}));};
$("refresh").onclick=()=>run(async()=>{});refresh().catch(e=>$("status").textContent=e.message);
$("bankForm").onsubmit=e=>{e.preventDefault();run(()=>api("/api/bank",{action:e.submitter.value,amount:Number($("loanAmount").value)}));};
$("corpForm").onsubmit=e=>{e.preventDefault();if(confirm("Apply restructuring?"))run(()=>api("/api/admin/restructure",{action:$("corpAction").value,source:$("corpSource").value,target:$("corpTarget").value}));};
