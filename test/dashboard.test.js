const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
test("dashboard bundle loads analytics and derives account summary from known quotes",()=>{
 const saved=new Map([["fablePortfolio",JSON.stringify({marks:1234.56,portfolio:{WHT:{units:1,avgCost:100}},tradeHistory:[]})]]);
 const localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)};
 const callbacks=[];const ctx=vm.createContext({localStorage,window:{},location:{search:""},URLSearchParams,document:{addEventListener:(event,fn)=>{if(event==="DOMContentLoaded")callbacks.push(fn);}}});
 vm.runInContext(fs.readFileSync("dist/dashboard.bundle.min.js","utf8"),ctx);
 assert.equal(callbacks.length,2);
 const result=vm.runInContext("(()=>{const c=FMXViews.context();return {cash:c.account.marks,holdings:FMXAnalytics.holdings(c.account,c.market).length,equity:FMXAnalytics.equity(c.account,c.market),quotes:c.market.length};})()",ctx);
 assert.equal(result.cash,1234.56);assert.equal(result.holdings,1);assert.equal(result.equity,1354.56);assert.equal(result.quotes,100);
});

test("market dashboard contains only published internal navigation and a separate portfolio snapshot",()=>{const html=fs.readFileSync("index.html","utf8"),nav=html.match(/<nav[^>]*>[\s\S]*?<\/nav>/)[0],links=[...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(links).size,links.length);assert.ok(links.every(p=>/^[a-z-]+\.html$/.test(p)&&fs.existsSync(p)));assert.ok(!/civic-report/i.test(nav));assert.ok(html.includes('id="portfolioSnapshot"'));assert.ok(html.indexOf('id="dashboardSummary"')<html.indexOf('id="portfolioSnapshot"'));assert.ok(html.includes('id="quoteRows"'));});