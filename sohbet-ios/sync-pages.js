const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '..', 'app', 'src', 'main', 'assets');
const out = path.join(__dirname, 'pages', 'index.js');
const pages = { index: 'index.html', gruplar: 'gruplar.html', mesaj: 'mesaj.html', grup_ayarlari: 'grup_ayarlari.html' };
let js = '// Otomatik uretilir: node sync-pages.js (kaynak: app/src/main/assets)\nexport default {\n';
for (const [key, file] of Object.entries(pages)) {
  js += `  ${key}: ${JSON.stringify(fs.readFileSync(path.join(src, file), 'utf8'))},\n`;
}
js += '};\n';
fs.writeFileSync(out, js);
console.log('pages/index.js yazildi');
