const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function context(saved = {}) {
  const values = new Map(Object.entries(saved));
  const localStorage = { getItem: k => values.get(k) ?? null, setItem: (k,v) => values.set(k,String(v)), removeItem: k => values.delete(k) };
  const ctx = vm.createContext({ localStorage, console });
  for (const f of ['storage.js', 'securities.js']) vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
  return ctx;
}
test('zero balance persists', () => {
  const ctx = context({fablePortfolio: JSON.stringify({marks: 0, portfolio: {}, tradeHistory: []})});
  assert.equal(vm.runInContext('loadPortfolioData().marks',ctx),0);
});
test('saved quotes and history survive navigation', () => {
  const ctx = context({securitiesData: JSON.stringify([{code:'WHT',price:141,history:[120,130,141]}])});
  const quote = vm.runInContext('JSON.stringify(loadMarketSecurities()[0])',ctx);
  const data = JSON.parse(quote);
  assert.equal(data.price,141);
  assert.equal(data.basePrice,120);
  assert.deepEqual(data.history,[120,130,141]);
});
test('corrupt market data is preserved and fails closed', () => {
  const ctx = context({securitiesData:'{bad'});
  assert.throws(()=>vm.runInContext('loadMarketSecurities()',ctx),/JSON|property|Unexpected/);
  assert.equal(vm.runInContext('localStorage.getItem("securitiesData")',ctx),'{bad');
});
test('exchange includes required controls and no CDN dependency', () => {
  const html = fs.readFileSync('exchange.html','utf8');
  for (const id of ['npcLog','productDropdown','buyButton','sellButton','tradeStatus','advanceMarket','pauseMarket']) assert.ok(html.includes('id="'+id+'"'),id);
  assert.ok(!html.includes('cdn.jsdelivr.net'));
});

