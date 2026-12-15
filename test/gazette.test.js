const test=require("node:test"),assert=require("node:assert/strict"),g=require("../gazette-model.js");
test("public archive parser supports legacy and turn-stamped news, excludes personal orders",()=>{
 const a=g.articles(["[12:00] 🏦 ✅ Bought 2 WHT","[Turn 6 | 12:01] 💥 [DISPATCH] Harvest expands. Supply increases. Affected: WHT, BNS.","[Turn 7 | 12:02] [GM EVENT] A strange report — Fictional announcement","[12:03] 🏦 Oswald Bank buys 1 OBL"],["WHT","BNS","OBL"]);
 assert.equal(a.length,3);assert.equal(a[0].category,"Institutional activity");assert.equal(a[1].title,"A strange report");assert.equal(a[2].title,"Harvest expands");assert.deepEqual(a[2].affected,["WHT","BNS"]);assert.equal(a[2].time,"Turn 6 | 12:01");
});
test("unrecognized records and malformed types do not become fabricated stories",()=>{assert.deepEqual(g.articles([null,42,"unknown"],[]),[]);});
