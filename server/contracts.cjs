// Private addressed offers; no escrow. Revalidate assets on acceptance.
const money=n=>Math.round(n*100)/100;
function act(state,actor,b){
 const turn=state.economy.turn,rows=state.contracts||(state.contracts=[]),user=name=>state.users.find(u=>u.name===name);
 if(b.action==="offer"){
  const seller=user(actor),buyer=typeof b.buyer==="string"&&user(b.buyer),sec=state.market.find(s=>s.code===b.code);
  if(!buyer||!seller||buyer===seller||!sec||sec.activeListing===false||!Number.isSafeInteger(b.qty)||b.qty<1||b.qty>100000||!Number.isFinite(b.price)||b.price<.01||b.price>1e7||money(b.price)!==b.price||!Number.isSafeInteger(b.duration)||b.duration<1||b.duration>144)throw Error("Invalid counterparty, security, quantity, price or duration.");
  if((seller.account.holdings[sec.code]||0)<b.qty)throw Error("Insufficient seller holdings.");
  if(rows.filter(x=>x.status==="open"&&x.expires>turn&&x.seller===actor).length>=20||rows.length>=5000)throw Error("Contract capacity reached.");
  const row={id:"C"+(++state.contractSerial),seller:actor,buyer:buyer.name,code:sec.code,qty:b.qty,price:b.price,created:turn,expires:turn+b.duration,status:"open"};rows.push(row);return row;
 }
 const row=rows.find(x=>x.id===b.id);
 if(!row||![row.seller,row.buyer].includes(actor))throw Error("Contract not found.");
 if(row.status!=="open"||turn>=row.expires)throw Error("Contract no longer open.");
 if(b.action==="cancel"&&actor===row.seller){row.status="cancelled";return row;}
 if(b.action==="reject"&&actor===row.buyer){row.status="rejected";return row;}
 if(b.action!=="accept"||actor!==row.buyer)throw Error("Action not permitted.");
 const sec=state.market.find(s=>s.code===row.code),seller=user(row.seller).account,buyer=user(row.buyer).account,total=money(row.qty*row.price),owned=seller.holdings[row.code]||0,previous=buyer.holdings[row.code]||0;
 if(!sec||state.controls.paused||state.controls.halted||state.controls.suspended.includes(row.code))throw Error("Contract settlement suspended.");
 if(owned<row.qty||buyer.cash<total)throw Error("Current seller holdings or buyer funds are insufficient.");
 seller.cash=money(seller.cash+total);buyer.cash=money(buyer.cash-total);seller.holdings[row.code]=owned-row.qty;if(!seller.holdings[row.code]){delete seller.holdings[row.code];delete seller.costs[row.code];}buyer.holdings[row.code]=previous+row.qty;buyer.costs[row.code]=((buyer.costs[row.code]??sec.price)*previous+total)/(previous+row.qty);
 for(const [a,side] of [[seller,"sell"],[buyer,"buy"]]){a.history.push({turn,type:"contract "+side,code:row.code,qty:row.qty,amount:total});a.history=a.history.slice(-100);}
 row.status="settled";row.settled=turn;return row;
}
function expire(state){for(const x of state.contracts||[])if(x.status==="open"&&state.economy.turn>=x.expires)x.status="expired";const rows=state.contracts||[];if(rows.length>1000)state.contracts=[...rows.filter(x=>x.status==="open"),...rows.filter(x=>x.status!=="open").slice(-500)];}
function view(state,actor){const rows=(state.contracts||[]).filter(x=>x.seller===actor||x.buyer===actor);return [...rows.filter(x=>x.status==="open"),...rows.filter(x=>x.status!=="open").slice(-100)].map(x=>({...x,status:x.status==="open"&&state.economy.turn>=x.expires?"expired":x.status}));}
module.exports={act,expire,view};