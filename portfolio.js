// portfolio.js – full rewrite with profit/loss, trade history, and allocation chart support

document.addEventListener("DOMContentLoaded", () => {
  const totalValueEl = document.getElementById("totalValue");
  const totalPLEl = document.getElementById("totalPL");
  const holdingsTable = document.getElementById("holdingsTable");
  const tradeHistoryEl = document.getElementById("tradeHistory");
  const ctx = document.getElementById("allocationChart").getContext("2d");

  const securities = loadMarketSecurities();
  const { portfolio, marks, tradeHistory, bank } = loadPortfolioData();

  renderPortfolio();
  renderTradeHistory();
  drawAllocationChart();

  function formatMarks(val) {
    return `₥${Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function renderPortfolio() {
    let totalValue = marks;
    let totalPL = 0;
    holdingsTable.innerHTML = "";

    for (const code in portfolio) {
      const sec = securities.find(s => s.code === code);
      if (!sec) continue;
      const holding = portfolio[code];
      const value = holding.units * sec.price;
      const pl = (sec.price - holding.avgCost) * holding.units;

      totalValue += value;
      totalPL += pl;

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${code}</td>
        <td>${sec.name}</td>
        <td>${holding.units}</td>
        <td>${formatMarks(sec.price)}</td>
        <td>${formatMarks(value)}</td>
        <td style="color:${pl >= 0 ? 'lime' : 'crimson'}">${formatMarks(pl)}</td>
      `;
      holdingsTable.appendChild(row);
    }

    document.getElementById('cashValue').textContent = formatMarks(marks);
    if (!holdingsTable.children.length) holdingsTable.innerHTML = '<tr><td colspan="6">No investments yet. Visit the exchange to buy securities.</td></tr>';
    const claims=typeof FMXCommerce!=='undefined'&&!window.FMXShared?FMXCommerce.netClaims(FMXCommerce.localCampaign(JSON.parse(localStorage.getItem('fmxEconomyV2')||'null')?.commerce?.campaign)):0;
    totalValueEl.textContent = formatMarks(totalValue-(bank?.debt||0)+claims);
    if(claims){const p=document.createElement('p');p.textContent='Net institutional bank claims: '+formatMarks(claims);totalValueEl.parentElement.append(p);}
    if(bank?.debt){const p=document.createElement('p');p.textContent='Outstanding loan: '+formatMarks(bank.debt)+' (deducted from account value)';totalValueEl.parentElement.append(p);}
    totalPLEl.textContent = `${totalPL >= 0 ? '+' : ''}${formatMarks(totalPL)}`;
    totalPLEl.style.color = totalPL >= 0 ? "lime" : "crimson";
  }

  function renderTradeHistory() {
    tradeHistoryEl.innerHTML = "";
    if (!tradeHistory.length) tradeHistoryEl.textContent = 'No trades yet.';
    tradeHistory.slice().reverse().forEach(entry => {
      const li = document.createElement("li");
      li.textContent = entry;
      tradeHistoryEl.appendChild(li);
    });
  }

    function drawAllocationChart() {
      const labels = ['Cash'];
      const values = [marks];
      const backgroundColors = ['#7ad9ff'];

      for (const code in portfolio) {
        const sec = securities.find(s => s.code === code);
        if (!sec) continue;
      const holding = portfolio[code];
        labels.push(code);
        values.push(holding.units * sec.price);
        backgroundColors.push(randomColor());
      }

      if (typeof Chart !== "undefined") {
        new Chart(ctx, {
          type: "pie",
          data: { labels, datasets: [{ data: values, backgroundColor: backgroundColors }] },
          options: { responsive: true, plugins: { legend: { position: "bottom" } } }
        });
      } else {
        drawFallbackPieChart(document.getElementById("allocationChart"), values, backgroundColors);
      }
    }

    // Very small pie chart drawer used when Chart.js isn't loaded
    function drawFallbackPieChart(canvas, values, colors) {
      const ctx2 = canvas.getContext("2d");
      const size = Math.min(canvas.clientWidth || 300, 300);
      canvas.width = canvas.height = size;
      const total = values.reduce((a, b) => a + b, 0) || 1;
      let start = 0;
      const cx = size / 2;
      const cy = size / 2;
      const radius = size / 2 - 5;
      values.forEach((v, i) => {
        const slice = (v / total) * Math.PI * 2;
        ctx2.beginPath();
        ctx2.moveTo(cx, cy);
        ctx2.fillStyle = colors[i];
        ctx2.arc(cx, cy, radius, start, start + slice);
        ctx2.closePath();
        ctx2.fill();
        start += slice;
      });
    }

  function randomColor() {
    const h = Math.floor(Math.random() * 360);
    return `hsl(${h}, 70%, 60%)`;
  }
});
