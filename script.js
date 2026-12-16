// script.js — updated for persistent portfolio, NPC profiles, and news ticker polish

// Ensure Chart.js is loaded before this script

document.addEventListener("DOMContentLoaded", () => {
  try {
    const {
      marks: loadedMarks,
      portfolio: loadedPortfolio,
      tradeHistory: loadedHistory
    } = loadPortfolioData();
    let marks = loadedMarks;
    let incomeTurn=loadPortfolioData().lastIncomeTurn||0;
    const bank=FMXCommerce.bank(loadPortfolioData().bank);
    const control=()=>FMXRules.read(localStorage);
    const portfolio = loadedPortfolio;
    const tradeHistory = loadedHistory;
    const newsArchive = loadSavedArray("newsArchive").filter(e => typeof e === "string").slice(-100);

    const topStories = newsArchive.filter(e => e.includes("💥") || e.includes("📉") || (e.includes("[DISPATCH]") || e.includes("[GM EVENT]"))).slice(-5);
    const npcTradeLog = loadSavedArray("npcTradeLog").filter(e => typeof e === "string").slice(-100);

    const securities = loadMarketSecurities();
    const economy = FMXEconomy.read(localStorage,securities);
    const npcProfiles = economy.profiles;
    function storeSecurities() {
      localStorage.setItem("securitiesData", JSON.stringify(securities));
    }
    storeSecurities();
    let selected = null;
    let priceChart = null;

    const npcNames = FMXEconomy.names;

    const dropdown = document.getElementById("productDropdown");
    const marksDisplay = document.getElementById("marksDisplay");
    const portfolioList = document.getElementById("portfolioList");
    const recentTrades = document.getElementById("recentTrades");
    const npcLog = document.getElementById("npcLog");
    const archive = document.getElementById("eventArchive");
    const detailsPanel = document.getElementById("detailsPanel");
    const tradeQtyInput = document.getElementById("tradeQty");
    const filterSelect = document.getElementById("newsFilter");
    const topStoriesBox = document.getElementById("topStories");
    const npcSelect = document.getElementById("npcSelect");
    const npcProfileOutput = document.getElementById("npcProfileOutput");
    const gainersBox = document.getElementById("topGainers");
    const losersBox = document.getElementById("topLosers");

    if (
      !dropdown ||
      !marksDisplay ||
      !portfolioList ||
      !recentTrades ||
      !archive ||
      !detailsPanel ||
      !tradeQtyInput ||
      !filterSelect ||
      !topStoriesBox ||
      !npcSelect ||
      !npcProfileOutput ||
      !gainersBox ||
      !losersBox
    ) {
      throw new Error("Critical UI element missing. Check HTML structure.");
    }

    // Populate dropdown
    const grouped = {};
    securities.forEach(sec => {
      if (!grouped[sec.sector]) grouped[sec.sector] = [];
      grouped[sec.sector].push(sec);
    });
    for (const sector in grouped) {
      const optgroup = document.createElement("optgroup");
      optgroup.label = sector;
      grouped[sector].forEach(sec => {
        const option = document.createElement("option");
        option.value = sec.code;
        option.textContent = `${sec.code} - ${sec.name}`;
        optgroup.appendChild(option);
      });
      dropdown.appendChild(optgroup);
    }

    dropdown.addEventListener("change", () => {
      selected = securities.find(s => s.code === dropdown.value);
      if (!selected) return;
      updateStats(selected);
      drawChart(selected);
      updateDetailsPage(selected);
      updateOrderPreview();
    });

    document.getElementById("buyButton").addEventListener("click", () => trade("buy"));
    document.getElementById("sellButton").addEventListener("click", () => trade("sell"));

    filterSelect.addEventListener("change", renderNewsArchive);
    npcSelect.addEventListener("change", () => {
      const name = npcSelect.value;
      renderNPCProfile(name);
    });

    // Main functions

    function formatMarks(amount) {
      return `₥${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    function updateStats(security) {
      document.getElementById("priceData").textContent = `Current Price: ${formatMarks(security.price)}`;
      document.getElementById("descriptionData").textContent = security.desc;
      document.getElementById("volatilityData").textContent = `Volatility per turn: ${(security.volatility*100).toFixed(1)}%`;
    }

      function drawChart(security) {
        const chartCanvas = document.getElementById("priceChart");
        if (!chartCanvas || !chartCanvas.getContext) return;
        const ctx = chartCanvas.getContext("2d");
        const history = security.history;

        // Prefer Chart.js if available; otherwise draw a simple canvas chart.
        if (typeof Chart !== "undefined") {
          if (priceChart) priceChart.destroy();
          priceChart = new Chart(ctx, {
            type: "line",
            data: {
              labels: history.map((_, i) => `Quote ${i + 1}`),
              datasets: [{ label: `${security.code} Price History`, data: history, borderColor: "#7ad9ff", backgroundColor:"rgba(122, 217, 255, 0.1)", fill: true }]
            },
            options: {
              responsive: true,
              plugins: { legend: { display: true } },
              scales: { x: { display: true }, y: { beginAtZero: false } }
            }
          });
        } else {
          drawFallbackLineChart(chartCanvas, history);
        }
      }

      // Basic line chart renderer used when Chart.js is not loaded
      function drawFallbackLineChart(canvas, data) {
        const ctx = canvas.getContext("2d");
        const width = canvas.clientWidth || 600;
        const height = 300;
        canvas.width = width;
        canvas.height = height;
        ctx.clearRect(0, 0, width, height);

        const padding = 40;
        const min = Math.min(...data);
        const max = Math.max(...data);
        const xStep = (width - padding * 2) / (Math.max(1, data.length - 1));
        const yScale = (height - padding * 2) / (max - min || 1);

        ctx.strokeStyle = "#555";
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        ctx.strokeStyle = "#7ad9ff";
        ctx.beginPath();
        data.forEach((v, i) => {
          const x = padding + i * xStep;
          const y = height - padding - (v - min) * yScale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
        if (data.length === 1) { ctx.fillStyle = "#7ad9ff"; ctx.fillRect(padding - 2, height - padding - 2, 4, 4); }
      }

    function updateDetailsPage(security) {
      detailsPanel.innerHTML = `
        <h3>${security.name} (${security.code})</h3>
        <p>${security.desc}</p>
        <p>Price: ${formatMarks(security.price)}</p>
        <p><a href="registry.html?security=${encodeURIComponent(security.code)}">View Merchant’s Registry dossier</a></p><p>Region: ${security.region}</p><p>Supply: ${security.supply.toFixed(1)} · Demand: ${security.demand.toFixed(1)} (100 = baseline)</p><p>${FMXRules.terms(security).kind} · ${(FMXRules.terms(security).rate*100).toFixed(1)}% of opening quote per 12 turns${FMXRules.terms(security).term?' · Next maturity turn '+(Math.floor(economy.turn/120)+1)*120:''}</p><p>Sector: ${security.sector} · Volatility: ${(security.volatility*100).toFixed(1)}%</p>
      `;
    }

    function trade(type) {
      if (!selected) return alert("Select a security.");
      const qty = Number(tradeQtyInput.value);
      const status = document.getElementById("tradeStatus");
      if (!Number.isSafeInteger(qty) || qty <= 0) { status.textContent = "Enter a positive whole quantity."; return; }
      if(FMXRules.blocked(control(),selected.code)){status.textContent='Trading suspended.';return;}
      const total = Math.round(qty * selected.price * 100) / 100;
      if (!Number.isFinite(total)) { status.textContent = "Quantity is too large."; return; }
      const key = selected.code;
      const time = new Date().toLocaleTimeString();
      if (type === "buy" && marks >= total) {
        marks = Math.round((marks - total) * 100) / 100;
        if (!portfolio[key]) portfolio[key] = { units: 0, avgCost: selected.price };
        const holding = portfolio[key];
        const newUnits = holding.units + qty;
        holding.avgCost = ((holding.avgCost * holding.units) + total) / newUnits;
        holding.units = newUnits;
        logEvent(`🏦 ✅ Bought ${qty} ${key} at ${formatMarks(selected.price)} each for ${formatMarks(total)}`);
      tradeHistory.push(`[${time}] Bought ${qty} ${key} at ${formatMarks(selected.price)}`);
    } else if (type === "sell" && portfolio[key] && portfolio[key].units >= qty) {
      marks = Math.round((marks + total) * 100) / 100;
      const holding = portfolio[key];
      holding.units -= qty;
      if (holding.units === 0) delete portfolio[key];
      logEvent(`🏦 🪙 Sold ${qty} ${key} at ${formatMarks(selected.price)} each for ${formatMarks(total)}`);
      tradeHistory.push(`[${time}] Sold ${qty} ${key} at ${formatMarks(selected.price)}`);
    } else {
      status.textContent = type === "buy" ? "Insufficient marks." : "Insufficient units."; return;
    }
    FMXRules.pressure(selected,qty,type);storeSecurities();
    status.textContent = `${type === "buy" ? "Bought" : "Sold"} ${qty} ${key} for ${formatMarks(total)}.`;
    updatePortfolio();
    renderRecentTrades();
    savePortfolio();
    tradeQtyInput.value = "1";
    updateOrderPreview();
    }

    function updatePortfolio() {
      marksDisplay.textContent = formatMarks(marks);
      portfolioList.innerHTML = Object.keys(portfolio).length === 0 ? "<li>None owned</li>" : "";
      for (const code in portfolio) {
        const sec = securities.find(s => s.code === code);
        const holding = portfolio[code];
        if (!sec) continue;
        const val = sec.price * holding.units;
        const li = document.createElement("li");
        li.textContent = `${code}: ${holding.units} units (avg ${formatMarks(holding.avgCost)} ≈ ${formatMarks(val)})`;
        portfolioList.appendChild(li);
      }
    }

    function renderRecentTrades() {
      recentTrades.innerHTML = "";
      tradeHistory.slice(-5).forEach(entry => {
        recentTrades.prepend(Object.assign(document.createElement("li"), { textContent: entry }));
      });
    }

    function savePortfolio() {
      savePortfolioData({ marks, portfolio, tradeHistory,lastIncomeTurn:incomeTurn,bank });
    }

    function logEvent(message) {
      const time = new Date().toLocaleTimeString();
      const entry = `[Turn ${economy.turn} | ${time}] ${message}`;
      newsArchive.push(entry);
      if (newsArchive.length > 100) newsArchive.shift();
      if (entry.includes("💥") || entry.includes("📉") || (entry.includes("[DISPATCH]") || entry.includes("[GM EVENT]"))) { topStories.push(entry); if (topStories.length > 5) topStories.shift(); }
      localStorage.setItem("newsArchive", JSON.stringify(newsArchive.slice(-100)));
      renderTopStories();
      renderNewsArchive();
      notifyTickerUpdate();
    }

    function renderNewsArchive() {
      const filter = filterSelect.value;
      archive.innerHTML = "";
      newsArchive.forEach(entry => {
        if (filter === "all" || (filter === "trades" && entry.includes("🏦")) || (filter === "surges" && entry.includes("💥")) || (filter === "crashes" && entry.includes("📉")) || (filter === "dispatches" && (entry.includes("[DISPATCH]") || entry.includes("[GM EVENT]")))) {
          archive.prepend(Object.assign(document.createElement("div"), { textContent: entry }));
        }
      });
    }

    function renderTopStories() {
      topStoriesBox.innerHTML = "";
      topStories.slice(-5).reverse().forEach(story => {
        const p = document.createElement("p");
        p.textContent = story;
        topStoriesBox.appendChild(p);
      });
    }

    function notifyTickerUpdate() {
      document.dispatchEvent(new CustomEvent("news:ticker-refresh"));
    }

    function updateMarketSummary() {
      const withChange = securities.map(s => ({
        code: s.code,
        change: ((s.price - s.basePrice) / s.basePrice) * 100
      }));
      const gainers = withChange.filter(s => s.change > 0).sort((a, b) => b.change - a.change).slice(0, 3);
      const losers = withChange.filter(s => s.change < 0).sort((a, b) => a.change - b.change).slice(0, 3);
      gainersBox.innerHTML = `<h3>Top Gainers</h3>${gainers
        .map(g => `<p>${g.code}: ${g.change.toFixed(2)}%</p>`)
        .join("") || "<p>No gains yet.</p>"}`;
      losersBox.innerHTML = `<h3>Top Losers</h3>${losers
        .map(l => `<p>${l.code}: ${l.change.toFixed(2)}%</p>`)
        .join("") || "<p>No losses yet.</p>"}`;
    }

    function populateNPCDropdown() {
      npcNames.forEach(name => {
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        npcSelect.appendChild(opt);
      });
    }

    function renderNPCProfile(name) {
      const npc = npcProfiles[name];
      npcProfileOutput.replaceChildren();
      if (!npc) { npcProfileOutput.textContent = "Select an institution to inspect its ledger."; return; }
      const value = FMXEconomy.equity(npc,securities);
      const heading = document.createElement("h3"); heading.textContent = name; npcProfileOutput.appendChild(heading);
      const lines = ["Strategy: "+FMXEconomy.strategies[name].label,"Cash: "+formatMarks(npc.cash),"Account value: "+formatMarks(value),"Return since opening: "+formatMarks(value-FMXEconomy.openingCash),
        "Holdings: "+(Object.entries(npc.holdings).map(([k,v])=>k+": "+v).join(" · ") || "None"),"Recent trades:"];
      for (const line of lines) npcProfileOutput.appendChild(Object.assign(document.createElement("p"),{textContent:line}));
      for (const entry of npc.history.slice(-5).reverse()) npcProfileOutput.appendChild(Object.assign(document.createElement("p"),{textContent:entry}));
    }
    function updateOrderPreview() {
      if (!selected) return;
      const qty = Number(tradeQtyInput.value);
      const valid = Number.isSafeInteger(qty) && qty > 0;
      const owned = portfolio[selected.code]?.units || 0;
      const total = valid ? Math.round(qty*selected.price*100)/100 : 0;
      const cost = document.getElementById("orderEstimate");
      cost.textContent = valid ? "Order value: "+formatMarks(total)+" · Owned: "+owned : "Enter a positive whole quantity.";
      document.getElementById("buyButton").disabled = FMXRules.blocked(control(),selected.code) || !valid || !Number.isFinite(total) || total > marks;
      document.getElementById("sellButton").disabled = FMXRules.blocked(control(),selected.code) || !valid || qty > owned;
      document.getElementById("marketTurn").textContent = "Market turn "+economy.turn;
      document.getElementById("emergencyStatus").textContent=control().paused?"Market clock paused":FMXRules.blocked(control(),selected.code)?"Trading suspended":"Trading open";
    }
    function simulateNPC() {
      // Read the director ledger on every turn, so newly scheduled events are picked up.
      let gm;
      try { gm=FMXGameMaster.read(localStorage); } catch(err) { document.getElementById('tradeStatus').textContent=err.message; return; }
      const c=control();if(c.paused){document.getElementById('tradeStatus').textContent='Market clock paused by Game Master.';return;}
      if(!economy.history.length)FMXCommerce.closeHistory(economy,securities,marketIndices);
      const result = FMXEconomy.turn(economy,securities,Math.random,c);
      FMXCommerce.bankTick(economy.commerce.campaign,economy.turn);
      const intervention=FMXGameMaster.apply(gm,securities,economy.turn);
      const account={cash:marks,holdings:portfolio,lastIncomeTurn:incomeTurn};
      for(const r of FMXRules.settle(account,securities,economy.turn))tradeHistory.push('[Turn '+economy.turn+'] '+r.type+' '+r.code+' '+formatMarks(r.amount));
      const charge=FMXCommerce.interest({bank},economy.turn);if(charge)tradeHistory.push('[Turn '+economy.turn+'] Loan interest '+formatMarks(charge));
      const wages=FMXCommerce.payroll(economy.commerce.campaign,account,economy.turn);if(wages)tradeHistory.push('[Turn '+economy.turn+'] Payroll '+formatMarks(wages));
      marks=account.cash;incomeTurn=account.lastIncomeTurn;savePortfolio();renderRecentTrades();
      for(const p of Object.values(npcProfiles).filter(p=>p.status!=='inactive'))for(const r of FMXRules.settle(p,securities,economy.turn)){p.history.push('[Turn '+economy.turn+'] '+r.type+' '+r.code+' '+formatMarks(r.amount));p.history=p.history.slice(-50);}
      FMXRules.roll(securities,economy.turn);
      // Replace this turn's closing quote, rather than adding a fictitious extra turn.
      for(const s of securities) s.history[s.history.length-1]=s.price;
      const {name,target,action,qty,price,dispatch} = result;
      if (qty) {
        const msg = `🏦 ${name} ${action==="buy"?"buys":"sells"} ${qty} units of ${target} at ${formatMarks(price)}`;
        const entry = "[Turn "+economy.turn+"] "+msg;
        const npc = npcProfiles[name];
        npc.history.push(entry);
        if (npc.history.length>50) npc.history.shift();
        npcTradeLog.push(entry);
        if(npcTradeLog.length>100) npcTradeLog.shift();
        localStorage.setItem("npcTradeLog",JSON.stringify(npcTradeLog));
        if(npcLog) {
          npcLog.prepend(Object.assign(document.createElement("li"),{textContent:entry}));
          if(npcLog.children.length>100) npcLog.lastElementChild.remove();
        }
        logEvent(msg);
      }
      if(dispatch) {
        const direction = dispatch.factor>1 ? "💥" : "📉";
        logEvent(direction+" [DISPATCH] "+dispatch.title+". "+dispatch.detail+" Affected: "+dispatch.affected.join(", ")+".");
      }
      for(const announcement of intervention.announcements)logEvent(announcement);
      storeSecurities();
      FMXCommerce.closeHistory(economy,securities,marketIndices);
      FMXEconomy.write(localStorage,economy);
      FMXGameMaster.write(localStorage,gm);
      if(selected){updateStats(selected);drawChart(selected);updateDetailsPage(selected);}
      updatePortfolio();
      renderNPCProfile(npcSelect.value);
      updateMarketSummary();
      updateOrderPreview();
      document.dispatchEvent(new CustomEvent('fmx:market-update'));
      notifyTickerUpdate();
    }

    // Initial load
    renderNewsArchive();
    renderTopStories();
    populateNPCDropdown();
    updatePortfolio();
    renderRecentTrades();
    if (npcLog) npcTradeLog.slice().reverse().forEach(entry => npcLog.appendChild(Object.assign(document.createElement("li"), { textContent: entry })));
    const requestedCode=new URLSearchParams(window.location.search).get("security");
    selected=securities.find(s=>s.code===requestedCode)||securities[0];
    dropdown.value=selected.code;
    updateStats(selected);
    drawChart(selected);
    updateDetailsPage(selected);
    updateMarketSummary();
    notifyTickerUpdate();
    npcSelect.value = npcNames[0];
    renderNPCProfile(npcSelect.value);
    tradeQtyInput.addEventListener("input",updateOrderPreview);
    updateOrderPreview();
    document.getElementById("advanceMarket").addEventListener("click", simulateNPC);


    function runSimulations() {
      if (document.readyState === "complete") {
        simulateNPC();
        updateMarketSummary();
      }
    }

    let paused = true;
    let intervalId = null;
    const pauseButton = document.getElementById("pauseMarket");
    pauseButton.addEventListener("click", () => {
      paused = !paused;
      pauseButton.textContent = paused ? "Start auto market" : "Pause auto market";
      pauseButton.setAttribute("aria-pressed",String(!paused));
      if (paused) { clearInterval(intervalId); intervalId = null; }
      else if (!document.hidden && !intervalId) intervalId = setInterval(runSimulations, 15000);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearInterval(intervalId);
        intervalId = null;
      } else if (!paused && !intervalId) {
        intervalId = setInterval(runSimulations, 15000);
      }
    });

    window.addEventListener("beforeunload", () => clearInterval(intervalId));

  } catch (err) {
    console.error("Script Error:", err);
    const status = document.getElementById("tradeStatus");
    if (status) status.textContent = "Unable to start the exchange. Check browser storage and reload.";
  }
});
