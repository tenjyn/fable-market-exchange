const test=require("node:test"),assert=require("node:assert/strict");
const economy=require("../economy"),c=require("../commerce"),s=require("../securities"),rules=require("../market-rules"),analytics=require("../market-analytics"),saves=require("../save-manager"),{FMXSaveTxn}=require("../storage");
const fixture=()=>{const market=s.SECURITIES.map(x=>rules.restore({...x,basePrice:x.price,history:[x.price]},null)),state=economy.restore(null,market);return {market,state};};
test("corrupt portfolio and economy are rejected without replacing stored strings",()=>{
 const {market,state}=fixture(),raw=JSON.stringify({...state,profiles:{...state.profiles,[economy.names[0]]:{...state.profiles[economy.names[0]],cash:-1}}});
 const storage={getItem:()=>raw,setItem:()=>assert.fail("mutated original"),removeItem:()=>assert.fail("removed original")};
 assert.throws(()=>economy.read(storage,market),/Invalid institutional account/);
 assert.throws(()=>saves.validate({format:"FMX-local",version:1,data:{fmxEconomyV2:JSON.parse(raw)}},market.map(x=>x.code)),/Invalid institutional account/);
 assert.throws(()=>FMXSaveTxn.parsePortfolio("{broken"),SyntaxError);
 assert.throws(()=>FMXSaveTxn.parsePortfolio(JSON.stringify({marks:-1,portfolio:{},tradeHistory:[]})),/Invalid saved portfolio/);
 assert.deepEqual(FMXSaveTxn.parsePortfolio('{"marks":500,"portfolio":{"WHT":1},"tradeHistory":[]}').portfolio,{WHT:1});
});
test("combinations respect fixed issue cap and suspended positions without partial changes",()=>{
 const {market,state}=fixture(),[a,b]=economy.names;state.profiles[a].holdings.WHT=500;state.profiles[b].holdings.WHT=500;
 const before=JSON.stringify(state.profiles);assert.throws(()=>c.reorganize(state.profiles,market,"merge",a,b,0),/ownership limit/);assert.equal(JSON.stringify(state.profiles),before);
 state.profiles[b].holdings.WHT=0;assert.throws(()=>c.reorganize(state.profiles,market,"merge",a,b,0,0,{},["WHT"]),/suspended/);
 c.reorganize(state.profiles,market,"merge",a,b,0);assert.equal(state.profiles[b].holdings.WHT,500);assert.equal(state.profiles[a].status,"inactive");
});
test("unrelated suspension does not stop financial distress reviews",()=>{
 const {market,state}=fixture();economy.ensureIssuers(state,market);state.turn=12;state.profiles[economy.names[0]].cash=0;
 c.reviewCompanies(state,market,{paused:false,halted:false,suspended:["WHT"]});
 assert.equal(state.profiles[economy.names[0]].life.phase,"Restructuring");
});
test("bond equity includes accrued coupon while observable clean quote stays unchanged",()=>{
 const {market,state}=fixture(),bond=market.find(x=>x.code==="OBL"),a={cash:1000,holdings:{}};
 state.turn=11;economy.ensureIssuers(state,market,[a.holdings]);const price=economy.quote(state,bond,"buy"),accrued=economy.accrued(state,bond);
 assert.ok(accrued>0);assert.equal(economy.exchangeTrade(state,a,bond,"buy",1,1500),1);
 const expected=rules.money(1000-price+bond.price+accrued);assert.equal(analytics.equity(a,market,0,state),expected);
 assert.equal(analytics.holdings({portfolio:{OBL:{units:1,avgCost:price}}},market,state)[0].value,rules.money(bond.price+accrued));
 assert.equal(analytics.record(a,market,11,0,state)[0].value,expected);assert.equal(bond.price,200);
});
