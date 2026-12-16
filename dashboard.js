// dashboard.js — simple portfolio summary on dashboard page

document.addEventListener('DOMContentLoaded', () => {
  const summary = document.getElementById('dashboardSummary');
  if (!summary) return;

  try {
    const { marks, portfolio, bank } = loadPortfolioData();
    const codes = Object.keys(portfolio);
    const holdings = codes.length ? codes.join(', ') : 'none yet';
    const fragment = document.createDocumentFragment();

    const fundsP = document.createElement('p');
    fundsP.textContent = 'Available Funds: ';
    const marksStrong = document.createElement('strong');
    marksStrong.textContent = `₥${marks.toFixed(2)}`;
    fundsP.appendChild(marksStrong);

    const holdingsP = document.createElement('p');
    holdingsP.textContent = 'Current Holdings: ';
    const holdingsEm = document.createElement('em');
    holdingsEm.textContent = holdings;
    holdingsP.appendChild(holdingsEm);

    fragment.append(fundsP, holdingsP);
    if (typeof loadMarketSecurities === 'function') {
      const market = loadMarketSecurities();
      const value = market.reduce((sum, sec) => sum + (portfolio[sec.code]?.units || 0) * sec.price, marks);
      const equity = document.createElement('p');
      equity.textContent = `Total account value: ₥${(value-(bank?.debt||0)+(typeof FMXCommerce!=='undefined'&&!window.FMXShared?FMXCommerce.netClaims(FMXCommerce.localCampaign(JSON.parse(localStorage.getItem('fmxEconomyV2')||'null')?.commerce?.campaign)):0)).toFixed(2)}`;
      fragment.append(equity);
    }

    summary.textContent = '';
    summary.appendChild(fragment);
  } catch (e) {
    summary.textContent = 'Unable to load portfolio data.';
  }
});
