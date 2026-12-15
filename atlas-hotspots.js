// Label anchors, not surveyed borders. Source: creator-approved Arman Map.webp, 1254x1254.
const FMXAtlasMap=(()=>{
 const sha256="8f938d45f1a1cd94ff0282750f5e81da8eb89dc449b2bb1af7dadb747a59e579";
 const points=[
 {label:"Commonwealth",x:.235,y:.426,markets:["Commonwealth"]},
 {label:"Grand Duchy (Harm’s Way)",x:.302,y:.831,markets:["Grand Duchy of Harm’s Way"]},
 {label:"Thirty Thousand Baronies",x:.715,y:.585,markets:["Thirty Thousand Baronies"]},
 {label:"Sandust Republic",x:.475,y:.465,markets:["Sandust Republic"]},
 {label:"Quellen Kingdoms",x:.713,y:.218,markets:["Quella","Quellia"]},
 {label:"Evergolds",x:.123,y:.279,markets:["Evergolds and Silvershaes"]},
 {label:"Silvershaes",x:.375,y:.091,markets:["Evergolds and Silvershaes"]},
 {label:"Frog Kingdoms",x:.276,y:.570,markets:["Frog Kingdoms"]},
 {label:"Seldenia",x:.843,y:.852,markets:["Seldenia"]},
 {label:"Leviathan Waste",x:.330,y:.660,markets:["Leviathan Waste"]}
 ];
 async function verify(blob){if(!globalThis.crypto?.subtle)return false;const bytes=await blob.arrayBuffer();const digest=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,"0")).join("")===sha256;}
 return {sha256,points,verify};
})();if(typeof module!=="undefined")module.exports=FMXAtlasMap;
