// One scheduled close per America/Chicago calendar day. Test advances are separate.
const FMXClock=(()=>{
 const zone="America/Chicago",fmt=new Intl.DateTimeFormat("en-US",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"});
 function day(now=Date.now()){const p=Object.fromEntries(fmt.formatToParts(new Date(now)).map(x=>[x.type,x.value]));return p.year+"-"+p.month+"-"+p.day;}
 function validDay(d){return typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;}
 function restore(raw,now=Date.now()){return {lastAutoDay:validDay(raw?.lastAutoDay)?raw.lastAutoDay:day(now),lastAutoAt:Number.isFinite(raw?.lastAutoAt)?raw.lastAutoAt:null,lastManualAt:Number.isFinite(raw?.lastManualAt)?raw.lastManualAt:null,manualDays:Number.isSafeInteger(raw?.manualDays)&&raw.manualDays>=0?raw.manualDays:0};}
 function due(c,now=Date.now()){return day(now)>c.lastAutoDay;}
 function record(c,kind,now=Date.now()){if(kind==="auto"){if(!due(c,now))throw Error("Daily close already processed.");c.lastAutoDay=day(now);c.lastAutoAt=now;}else if(kind==="manual"){c.lastManualAt=now;c.manualDays++;}else throw Error("Unknown close type.");return c;}
 function next(now=Date.now()){let lo=now,hi=now+27*3600000;const d=day(now);while(hi-lo>1000){const mid=Math.floor((lo+hi)/2);if(day(mid)===d)lo=mid;else hi=mid;}return Math.ceil(hi/1000)*1000;}
 function status(c,paused=false,now=Date.now()){return {...c,zone,nextAt:next(now),due:due(c,now),paused};}
 function describe(c,paused=false,now=Date.now()){const f=new Intl.DateTimeFormat("en-US",{timeZone:zone,dateStyle:"medium",timeStyle:"short"}),stamp=v=>Number.isFinite(v)?f.format(new Date(v))+" CT":"Not yet recorded";return (paused?"Market clock paused. ":"")+"Last scheduled close: "+stamp(c.lastAutoAt)+" · Scheduled date: "+c.lastAutoDay+" · Last manual close: "+stamp(c.lastManualAt)+" · Next scheduled close: "+stamp(next(now));}
 return {zone,day,validDay,restore,due,record,next,status,describe};
})();if(typeof module!=="undefined")module.exports=FMXClock;