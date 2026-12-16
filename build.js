const fs = require('fs');
const path = require('path');
// Keep source intact rather than using regex-based JavaScript minification.
const combined = ['storage.js', 'dashboard.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8')).join('\n;\n');
const dist = path.join(__dirname, 'dist');
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'dashboard.bundle.min.js'), combined);
console.log('Bundled dashboard to dist/dashboard.bundle.min.js');
