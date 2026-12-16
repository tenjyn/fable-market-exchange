// news-ticker.js - handles persistent scrolling news banner

document.addEventListener('DOMContentLoaded', () => {
  const ticker = document.getElementById('newsContent');
  if (!ticker) return;

  function formatMarks(amount) {
    return `₥${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function renderTicker() {
    const sample=typeof FMXSample!=='undefined'&&FMXSample.active();const archive = sample?[]:loadSavedArray('newsArchive').filter(e => typeof e === 'string').slice(-5);
    const prices = (sample?FMXSample.build().market:loadMarketSecurities()).map(s => {
      const previous=s.history?.length>1?s.history.at(-2):null;const change=previous>0?((s.price-previous)/previous)*100:null;
      return `${s.code} ${formatMarks(s.price)} (${change===null?'no prior close':(change>=0?'+':'')+change.toFixed(2)+'% daily'})`;
    });
    const items = [...prices, ...archive];
    if (items.length === 0) {
      ticker.textContent = 'No news yet';
      return;
    }
    const content = items.join('  |  ');
    ticker.textContent = content + '  |  ' + content;

    ticker.style.animation = 'none';
    void ticker.offsetWidth;
    ticker.style.animation = '';
    ticker.style.animation = 'ticker 30s linear infinite';
  }

  renderTicker();
  setInterval(renderTicker, 15000);
  document.addEventListener('news:ticker-refresh', renderTicker);
});
