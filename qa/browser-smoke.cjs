// Run with Playwright installed (see DEMO-QA.md).
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const {chromium} = require("playwright");
const root = path.resolve(__dirname,"..");
const server = http.createServer(async (req,res)=>{
  try {
    const name = new URL(req.url,"http://localhost").pathname;
    const file = path.resolve(root,"."+ (name==="/" ? "/index.html" : name));
    if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
    const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"};
    const data=await fs.readFile(file);
    res.writeHead(200,{"Content-Type":types[path.extname(file)]||"application/octet-stream"});res.end(data);
  }catch{res.writeHead(404);res.end();}
});
const ready = () => new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const close = () => new Promise(resolve=>server.close(resolve));
(async()=>{
  let browser;
  await ready();
  const url="http://127.0.0.1:"+server.address().port;
  try{
    browser=await chromium.launch({headless:true});
    const desktop=await browser.newContext({locale:"en-US",viewport:{width:1280,height:900}});
    const errors=[];
    function monitor(page){
      page.on("pageerror",e=>errors.push(e.message));
      page.on("console",m=>{if(m.type()==="error"&&m.text().startsWith("Script Error:"))errors.push(m.text());});
    }
    const page=await desktop.newPage();monitor(page);
    async function open(name){await page.goto(url+name);await page.waitForLoadState("load");}
    await open("/");
    assert.match(await page.locator("#dashboardSummary").innerText(),/1000\.00|1,000\.00/);
    await page.getByRole("link",{name:"Enter the exchange"}).click();
    await page.waitForLoadState("load");
    assert.equal(await page.locator("#productDropdown").inputValue(),"WHT");
    await page.locator("#tradeQty").fill("2");
    await page.locator("#buyButton").click();
    assert.equal(await page.locator("#marksDisplay").innerText(),"₥760.00");
    await page.locator("#sellButton").click();
    assert.equal(await page.locator("#marksDisplay").innerText(),"₥880.00");
    await page.locator("#tradeQty").fill("1.5");
    assert.ok(await page.locator("#buyButton").isDisabled());
    await page.locator("#tradeQty").fill("2");
    assert.ok(await page.locator("#sellButton").isDisabled());
    await page.locator("#tradeQty").fill("1");
    for(let i=0;i<6;i++)await page.locator("#advanceMarket").click();
    assert.equal(await page.locator("#marketTurn").innerText(),"Market turn 6");
    assert.match(await page.locator("#topStories").innerText(),/\[DISPATCH\]/);
    const quote=await page.evaluate(()=>JSON.parse(localStorage.getItem("securitiesData")).find(s=>s.code==="WHT").price);
    const ledger=await page.evaluate(()=>JSON.parse(localStorage.getItem("fmxEconomyV2")));
    assert.equal(ledger.turn,6);
    await open("/portfolio.html");
    const equity="₥"+(880+quote).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
    assert.equal(await page.locator("#totalValue").innerText(),equity);
    await open("/exchange-index.html");
    assert.equal(await page.locator("#securitiesTable tr").count(),50);
    assert.equal(await page.locator("#regionalIndices tbody tr").count(),11);
    await page.locator("#indexFilter").fill("WHT");
    assert.equal(await page.locator("#securitiesTable tr").count(),1);
    assert.match(await page.locator("#securitiesTable").innerText(),new RegExp(quote.toFixed(2).replace(".","\\.")));
    await open("/npc.html");
    assert.equal(await page.locator("#institutionTable tr").count(),10);
    assert.match(await page.locator("#institutionTable").innerText(),/Prudent lender/);
    await open("/archive.html");
    assert.match(await page.locator("#archiveList").innerText(),/\[DISPATCH\]/);
    await open("/exchange.html");
    assert.equal(await page.locator("#marketTurn").innerText(),"Market turn 6");
    assert.equal(await page.locator("#marksDisplay").innerText(),"₥880.00");
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("fmxEconomyV2"))),ledger);
    await open("/admin.html");
    assert.equal(await page.locator("#gmTargets input").count(),50);
    await page.locator("#gmRegion").selectOption("Leviathan Waste");
    assert.equal(await page.locator("#gmTargets input:checked").count(),5);
    await page.locator("#gmNone").click();
    await page.locator("#gmTitle").fill("QA hidden market intervention");
    await page.locator("#gmDescription").fill("A fictional event for verification.");
    await page.locator('#gmTargets input[value="WHT"]').check();
    await page.locator("#gmDirection").selectOption("down");
    await page.locator("#gmMagnitude").fill("25");
    await page.locator("#gmVisibility").selectOption("hidden");
    await page.locator("#gmPreview").click();
    assert.match(await page.locator("#gmPreviewResult").innerText(),/WHT/);
    await page.locator("#gmSchedule").click();
    assert.match(await page.locator("#gmLedger").innerText(),/SCHEDULED/);
    await open("/exchange.html");
    await page.locator("#advanceMarket").click();
    assert.equal(await page.locator("#marketTurn").innerText(),"Market turn 7");
    const gm=await page.evaluate(()=>JSON.parse(localStorage.getItem("fmxGMEventsV1")));
    assert.equal(gm.events[0].status,"completed");
    const applied=gm.events[0].audit.find(a=>a.action==="applied").changes[0];
    assert.equal(applied.code,"WHT");
    assert.equal(applied.after,Math.max(1,Math.round(applied.before*.75*100)/100));
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("securitiesData")).find(s=>s.code==="WHT").history.at(-1)),applied.after);
    assert.doesNotMatch(await page.locator("#eventArchive").innerText(),/QA hidden market intervention/);
    await open("/admin.html");
    assert.match(await page.locator("#gmLedger").innerText(),/COMPLETED/);
    await desktop.close();
    const mobile=await browser.newContext({locale:"en-US",viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const small=await mobile.newPage();monitor(small);
    await small.goto(url+"/exchange.html");
    assert.ok(await small.locator("#productDropdown").isVisible());
    assert.ok(await small.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"mobile page overflows horizontally");
    await small.locator("#productDropdown").selectOption("OBL");
    await small.locator("#tradeQty").fill("5");
    await small.locator("#buyButton").click();
    assert.equal(await small.locator("#marksDisplay").innerText(),"₥0.00");
    await small.reload();
    assert.equal(await small.locator("#marksDisplay").innerText(),"₥0.00");
    await mobile.close();
    assert.deepEqual(errors,[]);
    console.log("PASS: desktop navigation, trades, invalid orders, market dispatch, pricing, institutional persistence, mobile and zero cash.");
  }finally{
    if(browser)await browser.close();
    await close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
