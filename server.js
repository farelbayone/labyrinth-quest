// Zero-dependency Node server: serves the game and a tiny JSON leaderboard API.
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000, DB = path.join(__dirname, 'scores.json');
const FILES = { '/': 'index.html', '/index.html': 'index.html', '/style.css': 'style.css', '/game.js': 'game.js' };
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const load = () => { try { return JSON.parse(fs.readFileSync(DB, 'utf8')); } catch { return {}; } };
const send = (res, code, body, type = 'application/json') => {
  res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' });
  res.end(body);
};

http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (req.method === 'OPTIONS') return send(res, 204, '');

  if (url === '/api/scores' && req.method === 'GET') {
    const top = Object.values(load()).sort((a, b) => b.level - a.level || a.time - b.time).slice(0, 10);
    return send(res, 200, JSON.stringify(top));
  }
  if (url === '/api/scores' && req.method === 'POST') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 1e4) req.destroy(); });
    req.on('end', () => {
      try {
        const s = JSON.parse(body);
        const name = String(s.name || '').trim().slice(0, 20) || 'Anonymous';
        const level = Math.floor(+s.level), time = +s.time;
        if (!(level >= 1 && level <= 10000) || !(time >= 0)) throw new Error('invalid');
        const db = load(), key = name.toLowerCase();
        if (!db[key] || level > db[key].level) db[key] = { name, level, time: Math.round(time * 10) / 10 };
        fs.writeFileSync(DB, JSON.stringify(db));
        send(res, 200, '{"ok":true}');
      } catch { send(res, 400, '{"error":"bad request"}'); }
    });
    return;
  }
  const file = FILES[url];
  if (file && req.method === 'GET') {
    return fs.readFile(path.join(__dirname, file), (err, data) =>
      err ? send(res, 500, 'Server error', 'text/plain') : send(res, 200, data, TYPES[path.extname(file)]));
  }
  send(res, 404, 'Not found', 'text/plain');
}).listen(PORT, () => console.log('Labyrinth Quest running at http://localhost:' + PORT));
