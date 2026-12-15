// Account-backed FMX pilot. Single Node process, private JSON state, no external dependencies.
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {SECURITIES,marketIndices}=require("../securities.js"),economy=require("../economy.js"),rules=require("../market-rules.js"),gm=require("../gm-events.js"),commerce=require("../commerce.js");
const random=()=>crypto.randomBytes(32).toString("hex"),hash=x=>crypto.createHash("sha256").update(x).digest("hex");
const passwordHash=(password,salt)=>crypto.scryptSync(password,salt,64).toString("hex");
const userPattern=/^[a-z0-9][a-z0-9_-]{2,31}$/;
const fail=(status,message)=>{const e=Error(message);e.status=status;throw e;};
function createServer({file,origin,adminPassword,adminName="director",allowInsecureLocal=false}){
 const url=new URL(origin);
 if(url.origin!==origin||!(url.protocol==="https:"||(allowInsecureLocal&&url.protocol==="http:"&&["localhost","127.0.0.1"].includes(url.hostname))))throw Error("Set an HTTPS origin, or explicitly opt into localhost-only HTTP.");
 if(!userPattern.test(adminName))throw Error("Invalid admin username.");
 const secure=url.protocol==="https:",sessionCookie=secure?"__Host-fmx":"fmx_local",sessions=new Map(),attempts=new Map();
 function passwordOK(p){return typeof p==="string"&&p.length>=12&&p.length<=128;}
 function makeUser(name,password,role){const salt=random();return {name,role,salt,passwordHash:passwordHash(password,salt),account:{cash:1000,holdings:{},lastIncomeTurn:0,history:[],bank:commerce.bank(),costs:{}}};}
 function persist(next){const temp=file+"."+random()+".tmp";try{fs.writeFileSync(temp,JSON.stringify(next),{mode:0o600,flag:"wx"});fs.renameSync(temp,file);}finally{if(fs.existsSync(temp))fs.unlinkSync(temp);}}
 fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});
 let state;
 if(fs.existsSync(file)){state=JSON.parse(fs.readFileSync(file,"utf8"));if(state.version!==1)throw Error("Unsupported account state version.");}
 else{if(!passwordOK(adminPassword))throw Error("Set FMX_ADMIN_PASSWORD to a unique password of at least 12 characters for initial setup.");const market=SECURITIES.map(s=>rules.restore({...s,basePrice:s.price,history:[s.price]},null));state={version:1,users:[makeUser(adminName,adminPassword,"admin")],market,economy:economy.restore(null,market),controls:{paused:false,halted:false,suspended:[],audit:[]},gm:{events:[],serial:0},news:[]};persist(state);}
 state.economy=economy.restore(state.economy,state.market);
 for(const u of state.users){u.account.bank=commerce.bank(u.account.bank);u.account.costs=u.account.costs||{};}
 const dummy=makeUser("dummy",random(),"player");
 function transaction(fn){const next=structuredClone(state);const result=fn(next);persist(next);state=next;return result;}
 function session(req){const token=(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(sessionCookie+"="))?.slice(sessionCookie.length+1);if(!token)return null;const id=hash(token),s=sessions.get(id);if(!s||s.expires<Date.now()){sessions.delete(id);return null;}const user=state.users.find(u=>u.name===s.name);return user?{id,user}:null;}
 function requireUser(req,admin=false){const x=session(req);if(!x)fail(401,"Sign in required.");if(admin&&x.user.role!=="admin")fail(403,"Administrator role required.");return x;}
 function rate(req){const now=Date.now(),ip=req.socket.remoteAddress||"unknown";for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);const a=attempts.get(ip)||{count:0,until:now+600000};if(++a.count>12)fail(429,"Too many authentication attempts.");attempts.set(ip,a);}
 function setCookie(res,token,maxAge){res.setHeader("Set-Cookie",sessionCookie+"="+token+"; Path=/; HttpOnly; SameSite=Strict; Max-Age="+maxAge+(secure?"; Secure":""));}
 function login(req,res,name){const prior=session(req);if(prior)sessions.delete(prior.id);for(const [id,s] of sessions)if(s.expires<Date.now())sessions.delete(id);if(sessions.size>=2000)fail(503,"Session capacity reached.");const token=random();sessions.set(hash(token),{name,expires:Date.now()+28800000});setCookie(res,token,28800);}
 function snapshot(req){const auth=session(req),a=auth?.user.account;const holdings={};if(a)for(const [code,units] of Object.entries(a.holdings))holdings[code]={units,avgCost:a.costs?.[code]??state.market.find(s=>s.code===code)?.price??0};return {portfolio:{marks:a?a.cash:0,portfolio:holdings,tradeHistory:(a?.history||[]).map(x=>[x.turn,x.type,x.code,x.qty,x.amount].filter(v=>v!==undefined).join(" · ")),bank:a?.bank||commerce.bank()},economy:state.economy,arrays:{securitiesData:state.market,newsArchive:state.news.map(n=>"[Turn "+n.turn+"] "+(n.title.startsWith("[GM EVENT]")?n.title:"[DISPATCH] "+n.title+". "+(n.detail||""))),npcTradeLog:Object.values(state.economy.profiles).flatMap(p=>p.history).slice(-100)},role:auth?.user.role||null};}
 function publicMarket(){return {turn:state.economy.turn,market:state.market,indices:marketIndices(state.market),routes:commerce.routes.map(r=>({...r,open:state.economy.commerce.routeState[r.id]})),institutions:economy.names,controls:{paused:state.controls.paused,halted:state.controls.halted,suspended:state.controls.suspended},news:state.news};}
 function userView(u){return {name:u.name,role:u.role,account:u.account};}
 async function body(req){if(req.headers["content-type"]?.split(";")[0]!=="application/json")fail(415,"JSON required.");let n=0,chunks=[];for await(const c of req){n+=c.length;if(n>16384)fail(413,"Request too large.");chunks.push(c);}let v;try{v=JSON.parse(Buffer.concat(chunks));}catch{fail(400,"Invalid JSON.");}if(!v||typeof v!=="object"||Array.isArray(v))fail(400,"Invalid request.");return v;}
 function send(res,status,v){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8"});res.end(JSON.stringify(v));}
 const server=http.createServer(async(req,res)=>{
 res.setHeader("Cache-Control","no-store");res.setHeader("Cross-Origin-Resource-Policy","same-origin");res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Referrer-Policy","no-referrer");res.setHeader("X-Frame-Options","DENY");res.setHeader("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");if(secure)res.setHeader("Strict-Transport-Security","max-age=31536000");
 try{
 const p=new URL(req.url,origin).pathname;
 if(req.method==="GET"&&["/","/account.js","/account.css"].includes(p)){const f=p==="/"?"/account.html":p;res.writeHead(200,{"Content-Type":f.endsWith(".js")?"text/javascript":f.endsWith(".css")?"text/css":"text/html; charset=utf-8"});res.end(fs.readFileSync(path.join(__dirname,f)));return;}
 if(req.method==="GET"&&p==="/shared-snapshot.js"){if(req.headers["sec-fetch-site"]&&req.headers["sec-fetch-site"]!=="same-origin")fail(403,"Cross-origin snapshot rejected.");res.writeHead(200,{"Content-Type":"text/javascript; charset=utf-8"});res.end("window.FMXShared="+JSON.stringify(snapshot(req))+";");return;}
 const viewPages=["/index.html","/portfolio.html","/exchange-index.html","/npc.html","/archive.html","/registry.html","/atlas.html"];
 const staticFiles=["/style.css","/storage.js","/market-rules.js","/commerce.js","/securities.js","/economy.js","/dashboard.js","/regional-indices.js","/news-ticker.js","/portfolio.js","/exchange-index.js","/npc-log.js","/institutions.js","/archive.js","/gazette-model.js","/registry.js","/atlas.js","/assets/fmx-seal.svg","/assets/fmx-wordmark.svg","/assets/arman-map.webp","/shared-trade.js"];
 if(req.method==="GET"&&["/admin.html","/bank.html"].includes(p)){res.writeHead(302,{Location:"/#"+(p==="/admin.html"?"admin":"bank")});res.end();return;}
 if(req.method==="GET"&&(viewPages.includes(p)||p==="/exchange.html")){let html=fs.readFileSync(path.join(__dirname,"..",p),"utf8");html=html.replace("</head>",'<script src="/shared-snapshot.js"></script></head>').replace(/<p class="demo-notice">[\s\S]*?<\/p>/,'<p class="demo-notice">Server-backed shared market · fictional Marks · <a href="/">Sign in or manage account</a> · reload to refresh quotes.</p>');if(p==="/exchange.html"){html=html.replace('<script src="script.js"></script>','<script src="shared-trade.js"></script>');html=html.replace('<script src="gm-events.js"></script>',"");}res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});res.end(html);return;}
 if(req.method==="GET"&&staticFiles.includes(p)){if(!fs.existsSync(path.join(__dirname,"..",p)))fail(404,"Not found.");res.writeHead(200,{"Content-Type":p.endsWith(".js")?"text/javascript; charset=utf-8":p.endsWith(".svg")?"image/svg+xml":p.endsWith(".webp")?"image/webp":"text/css"});res.end(fs.readFileSync(path.join(__dirname,"..",p)));return;}
 if(req.method==="GET"&&p==="/api/market")return send(res,200,publicMarket());
 if(req.method==="GET"&&p==="/api/me")return send(res,200,userView(requireUser(req).user));
 if(req.method==="GET"&&p==="/api/admin/events"){requireUser(req,true);return send(res,200,{events:state.gm.events,controls:state.controls});}
 if(req.method!=="POST")fail(404,"Not found.");
 if(req.headers.origin!==origin)fail(403,"Origin rejected.");
 const b=await body(req);
 if(p==="/api/register"||p==="/api/login"){
 rate(req);const name=typeof b.name==="string"?b.name.trim().toLowerCase():"";
 if(!userPattern.test(name)||!passwordOK(b.password))fail(400,"Use a 3–32 character username and 12–128 character password.");
 if(p.endsWith("register")){
 if(state.users.length>=500)fail(503,"Account limit reached.");
 if(state.users.some(u=>u.name===name))fail(409,"Username unavailable.");
 transaction(n=>n.users.push(makeUser(name,b.password,"player")));
 }else{const u=state.users.find(x=>x.name===name)||dummy;const candidate=passwordHash(b.password,u.salt);if(!crypto.timingSafeEqual(Buffer.from(candidate,"hex"),Buffer.from(u.passwordHash,"hex"))||u===dummy)fail(401,"Invalid credentials.");}
 login(req,res,name);return send(res,200,userView(state.users.find(u=>u.name===name)));
 }
 const auth=requireUser(req,p.startsWith("/api/admin/"));
 if(p==="/api/logout"){sessions.delete(auth.id);setCookie(res,"",0);return send(res,200,{ok:true});}
 if(p==="/api/trade"){
 if(!["buy","sell"].includes(b.action)||!Number.isSafeInteger(b.qty)||b.qty<1||b.qty>100000)fail(400,"Invalid order.");
 return send(res,200,transaction(n=>{const u=n.users.find(x=>x.name===auth.user.name),s=n.market.find(x=>x.code===b.code);if(!s)fail(404,"Unknown security.");if(rules.blocked(n.controls,s.code))fail(409,"Trading suspended.");const a=u.account,owned=a.holdings[s.code]||0,cost=rules.money(s.price*b.qty);if(!Number.isFinite(cost)||b.action==="buy"&&cost>a.cash||b.action==="sell"&&owned<b.qty)fail(409,"Insufficient balance or units.");const qty=economy.trade(a,s,b.action,b.qty);if(qty!==b.qty)fail(409,"Order not filled.");if(b.action==="buy")a.costs[s.code]=((a.costs[s.code]||s.price)*owned+cost)/(owned+qty);else if(!a.holdings[s.code])delete a.costs[s.code];rules.pressure(s,qty,b.action);a.history.push({turn:n.economy.turn,type:b.action,code:s.code,qty,price:s.price});a.history=a.history.slice(-100);return userView(u);}));
 }
 if(p==="/api/bank")return send(res,200,transaction(n=>{const a=n.users.find(x=>x.name===auth.user.name).account;try{if(b.action==="borrow")commerce.borrow(a,b.amount,n.economy.turn);else if(b.action==="repay")commerce.repay(a,b.amount);else fail(400,"Invalid bank action.");}catch(e){fail(400,e.message);}a.history.push({turn:n.economy.turn,type:b.action,amount:b.amount});a.history=a.history.slice(-100);return {account:a};}));
 if(p==="/api/admin/restructure")return send(res,200,transaction(n=>{try{commerce.reorganize(n.economy.profiles,n.market,b.action,b.source,b.target,n.economy.turn);}catch(e){fail(400,e.message);}return {ok:true};}));
 if(p==="/api/admin/route")return send(res,200,transaction(n=>{if(!commerce.routes.some(r=>r.id===b.id)||typeof b.open!=="boolean")fail(400,"Invalid route.");n.economy.commerce.routeState[b.id]=b.open;return {ok:true};}));
 if(p==="/api/admin/control")return send(res,200,transaction(n=>{rules.setControl(n.controls,b.action,b.code,n.economy.turn,b.reason,n.market.map(x=>x.code));return {ok:true};}));
 if(p==="/api/admin/event")return send(res,200,transaction(n=>gm.create(n.gm,b,n.market,n.economy.turn)));
 if(p==="/api/admin/cancel")return send(res,200,transaction(n=>gm.cancel(n.gm,b.id,n.economy.turn)));
 if(p==="/api/admin/advance")return send(res,200,transaction(n=>{if(n.controls.paused)fail(409,"Market clock paused.");const r=economy.turn(n.economy,n.market,Math.random,n.controls),turn=n.economy.turn,intervention=gm.apply(n.gm,n.market,turn);if(r.dispatch)n.news.push({turn,title:r.dispatch.title,detail:r.dispatch.detail});for(const announcement of intervention.announcements)n.news.push({turn,title:announcement});for(const u of n.users){const a=u.account;for(const v of rules.settle(a,n.market,turn))a.history.push({turn,...v});a.history=a.history.slice(-100);}for(const u of n.users){const a=u.account;const interest=commerce.interest(a,turn);if(interest)a.history.push({turn,type:"interest",amount:interest});for(const code of Object.keys(a.costs))if(!a.holdings[code])delete a.costs[code];}for(const a of Object.values(n.economy.profiles).filter(p=>p.status!=="inactive"))rules.settle(a,n.market,turn);rules.roll(n.market,turn);for(const s of n.market)s.history[s.history.length-1]=s.price;n.news=n.news.slice(-100);return {turn};}));
 fail(404,"Not found.");
 }catch(e){if(!res.headersSent)send(res,e.status||500,{error:e.status?e.message:"Request failed."});else res.end();if(!e.status)console.error(e.message);}
 });server.requestTimeout=15000;server.headersTimeout=10000;return server;
}
if(require.main===module){const origin=process.env.FMX_ORIGIN||"http://127.0.0.1:8080",local=process.env.FMX_LOCAL_HTTP==="1";const server=createServer({file:process.env.FMX_STATE_FILE||path.join(require("node:os").homedir(),".fmx","state.json"),origin,adminPassword:process.env.FMX_ADMIN_PASSWORD,adminName:process.env.FMX_ADMIN_NAME||"director",allowInsecureLocal:local});server.listen(Number(process.env.PORT||8080),"127.0.0.1",()=>console.log("FMX account pilot listening on loopback; configured origin "+origin));}
module.exports={createServer};
