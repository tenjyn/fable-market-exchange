const fs = require('fs');
const path = require('path');
// Keep source intact rather than using regex-based JavaScript minification.
const combined = ['storage.js','market-rules.js','commerce.js','securities.js','economy.js','market-analytics.js','market-sample.js','market-views.js','dashboard.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n;\n');
const dist = path.join(__dirname, 'dist');
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'dashboard.bundle.min.js'), combined);
console.log('Bundled dashboard to dist/dashboard.bundle.min.js');
