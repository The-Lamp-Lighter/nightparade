// Copia o carregador e o jogo (pasta ../game) para www/, que vai dentro do APK.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), www = path.join(root, 'www');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });
fs.copyFileSync(path.join(root, 'www-src', 'index.html'), path.join(www, 'index.html'));
fs.cpSync(path.join(root, '..', 'game'), path.join(www, 'game'), { recursive: true });
fs.copyFileSync(path.join(root, '..', 'icon', 'icon-512.png'), path.join(www, 'icon.png'));
console.log('www pronto');
