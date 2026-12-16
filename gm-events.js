// Browser-local Game Master rules; no authentication or cross-device secrets.
const FMXGameMaster=(()=>{
  const key="fmxGMEventsV1",maxEvents=200;
  const clean=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
  function validate(input,securities,currentTurn){
    const title=clean(input.title,120), description=clean(input.description,1500);
    if(!title||!description)throw Error("Enter a title and narrative description.");
    const codes=[...new Set(Array.isArray(input.codes)?input.codes:[])].filter(c=>securities.some(s=>s.code===c&&s.activeListing!==false));
    if(!codes.length)throw Error("Select at least one security.");
    const direction=input.direction, pattern=input.pattern, visibility=input.visibility;
    if(!["up","down","volatile"].includes(direction)||!["shock","gradual","sustained"].includes(pattern)||!["public","hidden","delayed"].includes(visibility))throw Error("Invalid event options.");
    const magnitude=Number(input.magnitude),duration=Number(input.duration),startTurn=Number(input.startTurn),delay=visibility==="delayed"?Number(input.delay):0;
    if(!Number.isFinite(magnitude)||magnitude<1||magnitude>90)throw Error("Impact must be 1–90%.");
    if(!Number.isSafeInteger(duration)||duration<1||duration>60)throw Error("Duration must be 1–60 turns.");
    if(!Number.isSafeInteger(startTurn)||startTurn<=currentTurn||startTurn>currentTurn+365)throw Error("Choose an activation turn within the next 365 turns.");
    if(!Number.isSafeInteger(delay)||delay<0||delay>60)throw Error("Announcement delay must be 0–60 turns.");
    return {title,description,codes,direction,pattern,visibility,magnitude,duration,startTurn,delay};
  }
  function read(storage){
    const raw=storage.getItem(key);
    if(raw===null)return {events:[],serial:0};
    const v=JSON.parse(raw);
    if(!v||!Array.isArray(v.events)||!Number.isSafeInteger(v.serial)||v.serial<0)throw Error("Invalid Game Master ledger; preserve the save and inspect it before continuing.");
    return v;
  }
  function write(storage,state){storage.setItem(key,JSON.stringify(state));}
  function create(state,input,securities,currentTurn){
    const data=validate(input,securities,currentTurn);
    if(state.events.length>=maxEvents)throw Error("Event ledger is full (200 events).");
    const event={...data,id:"GM-"+(++state.serial),status:"scheduled",createdTurn:currentTurn,steps:0,lastTurn:null,announced:false,audit:[{turn:currentTurn,action:"created"}]};
    state.events.push(event);return event;
  }
  function cancel(state,id,turn){
    const event=state.events.find(e=>e.id===id);
    if(!event||!["scheduled","active"].includes(event.status))throw Error("Only scheduled or active events can be cancelled.");
    event.status="cancelled";event.audit.push({turn,action:"cancelled"});return event;
  }
  function factor(event,rng=Math.random){
    const m=event.magnitude/100;
    if(event.direction==="volatile"){
      // The magnitude is the maximum per-event shock; gradual spreads the volatility budget across turns.
      const amplitude=event.pattern==="shock"?m:event.pattern==="gradual"?m/event.duration:m;
      return 1+(rng()*2-1)*amplitude;
    }
    const total=1+(event.direction==="up"?m:-m);
    if(event.pattern==="gradual")return Math.pow(total,1/event.duration);
    if(event.pattern==="sustained")return total; // explicit per-turn change
    return total;
  }
  function apply(state,securities,turn,rng=Math.random){
    const announcements=[],effects=[];
    for(const e of state.events){
      if(e.status==="cancelled"||turn<e.startTurn)continue;
      if(!e.announced&&(e.visibility==="public"||e.visibility==="delayed"&&turn>=e.startTurn+e.delay)){
        announcements.push("[GM EVENT] "+e.title+" — "+e.description);
        e.announced=true;e.audit.push({turn,action:"announced"});
      }
      if(e.status==="completed"||e.lastTurn!==null&&turn<=e.lastTurn)continue;
      if(e.status==="scheduled"){e.status="active";e.audit.push({turn,action:"activated"});}
      const planned=e.pattern==="shock"?1:e.duration;
      const changes=[];
      for(const s of securities.filter(s=>e.codes.includes(s.code))){
        const before=s.price,f=factor(e,rng);
        s.price=Math.max(1,Math.min(1e9,Math.round(before*f*100)/100));
        changes.push({code:s.code,before,after:s.price});
      }
      e.steps++;e.lastTurn=turn;
      e.audit.push({turn,action:"applied",changes});
      effects.push({id:e.id,changes});
      if(e.steps>=planned){e.status="completed";e.audit.push({turn,action:"completed"});}
    }
    return {announcements,effects};
  }
  function preview(input,securities,currentTurn){
    const e=validate(input,securities,currentTurn);
    return securities.filter(s=>e.codes.includes(s.code)).map(s=>{
      const n=e.pattern==="shock"?1:e.duration,m=e.magnitude/100;
      const bounds=e.direction==="volatile"?[Math.pow(1-(e.pattern==="gradual"?m/n:m),n),Math.pow(1+(e.pattern==="gradual"?m/n:m),n)]:[Math.pow(factor(e),n),Math.pow(factor(e),n)];
      return {code:s.code,current:s.price,low:Math.max(1,Math.min(1e9,Math.round(s.price*bounds[0]*100)/100)),high:Math.max(1,Math.min(1e9,Math.round(s.price*bounds[1]*100)/100))};
    });
  }
  return {key,read,write,create,cancel,apply,preview,validate};
})();
if(typeof module!=="undefined")module.exports=FMXGameMaster;
