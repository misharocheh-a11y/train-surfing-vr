// Сайт Train Surfing VR: Node без зависимостей
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000, ADMIN_KEY = process.env.ADMIN_KEY || '';
const db = require('./db');
const R = p => path.join(__dirname, p), PUB = R('public');
const TYPES = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.webp':'image/webp'};
const PAGES = {'/':['home','Train Surfing VR'],'/game':['game','Об игре · Train Surfing VR'],'/news':['news','Новости · Train Surfing VR'],'/contact':['contact','Контакты · Train Surfing VR']};
const NAV = [['/','Главная'],['/game','Об игре'],['/news','Новости'],['/contact','Контакты']];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const send = (res, code, body, type = 'text/plain; charset=utf-8') => { res.writeHead(code, {'Content-Type': type, 'X-Content-Type-Options': 'nosniff'}); res.end(body); };

function releaseDate() {
  try { return process.env.RELEASE_DATE || JSON.parse(fs.readFileSync(R('data/config.json'), 'utf8')).releaseDate || ''; } catch (e) { return ''; }
}
function render(res, code, title, content, active) {
  content = content.replace('{{release}}', esc(releaseDate()));
  const nav = NAV.map(([h, t]) => `<a class="link${h === active ? ' on' : ''}" href="${h}">${t}</a>`).join('');
  send(res, code, fs.readFileSync(R('pages/layout.html'), 'utf8').replace('{{title}}', esc(title)).replace('{{nav}}', nav).replace('{{content}}', () => content), TYPES['.html']);
}
function news() {
  const items = JSON.parse(fs.readFileSync(R('data/news.json'), 'utf8')).map(n => `<article class="post"><time datetime="${esc(n.date)}">${esc(n.date.split('-').reverse().join('.'))}</time><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p></article>`).join('');
  return `<div class="wrap page"><h2>Новости</h2>${items}</div>`;
}

const hits = new Map();
const limited = ip => { const now = Date.now(), a = (hits.get(ip) || []).filter(t => now - t < 60000); a.push(now); hits.set(ip, a); return a.length > 8; };
const save = async (file, obj) => {
  console.log(file.toUpperCase(), JSON.stringify(obj));
  if (db.on) { try { await db.save(file, obj); return; } catch (e) { console.error('DB save error:', e.message); } }
  fs.appendFile(R('data/' + file + '.jsonl'), JSON.stringify(obj) + '\n', () => {});
};
const rows = async f => {
  if (db.on) { try { return await db.rows(f); } catch (e) { console.error('DB read error:', e.message); } }
  try { return fs.readFileSync(R('data/' + f + '.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse).reverse().map(r => ({...r, at: r.at})); } catch (e) { return []; }
};
const okEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 200;

function api(req, res, name) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (limited(ip)) return send(res, 429, '{"ok":false}', 'application/json');
  let data = ''; req.on('data', c => { data += c; if (data.length > 5000) req.destroy(); });
  req.on('end', async () => {
    let b = {}; try { b = JSON.parse(data); } catch (e) {}
    const email = String(b.email || '').trim().toLowerCase(), at = new Date().toISOString();
    if (!okEmail(email)) return send(res, 400, '{"ok":false}', 'application/json');
    if (name === 'subscribe') await save('subscribers', {email, at});
    else {
      const n = String(b.name || '').trim().slice(0, 80), t = String(b.text || '').trim().slice(0, 1500);
      if (!n || !t) return send(res, 400, '{"ok":false}', 'application/json');
      await save('messages', {name: n, email, text: t, at});
    }
    send(res, 200, '{"ok":true}', 'application/json');
  });
}

async function admin(res, url) {
  if (!ADMIN_KEY || url.searchParams.get('key') !== ADMIN_KEY) return send(res, 404, 'Не найдено');
  const t = (head, items, cols) => `<div class="scroll"><table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${items.map(i => `<tr>${cols.map(c => `<td>${esc(i[c])}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const s = await rows('subscribers'), m = await rows('messages');
  render(res, 200, 'Админка', `<div class="wrap page"><h2>Подписчики (${s.length})</h2>${t(['Email','Когда'], s, ['email','at'])}<h2 style="margin-top:50px">Сообщения (${m.length})</h2>${t(['Имя','Email','Текст','Когда'], m, ['name','email','text','at'])}</div>`, '');
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'POST' && url.pathname === '/api/subscribe') return api(req, res, 'subscribe');
  if (req.method === 'POST' && url.pathname === '/api/contact') return api(req, res, 'contact');
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
  if (url.pathname === '/health') return send(res, 200, 'ok');
  if (url.pathname === '/admin') return admin(res, url).catch(() => send(res, 500, 'Ошибка'));
  const p = url.pathname.length > 1 ? url.pathname.replace(/\/$/, '') : '/';
  if (PAGES[p]) { const [f, title] = PAGES[p]; return render(res, 200, title, f === 'news' ? news() : fs.readFileSync(R(`pages/${f}.html`), 'utf8'), p); }
  let file; try { file = path.normalize(path.join(PUB, decodeURIComponent(url.pathname))); } catch (e) { return send(res, 400, 'Bad request'); }
  if (!file.startsWith(PUB + path.sep)) return render(res, 404, 'Не найдено', '<div class="wrap page"><h2>404</h2><p style="font-size:24px">Такой страницы нет. <a href="/">На главную</a></p></div>', '');
  fs.readFile(file, (err, buf) => err
    ? render(res, 404, 'Не найдено', '<div class="wrap page"><h2>404</h2><p style="font-size:24px">Такой страницы нет. <a href="/">На главную</a></p></div>', '')
    : send(res, 200, buf, TYPES[path.extname(file)] || 'application/octet-stream'));
}).listen(PORT, () => console.log('Train Surfing VR: http://localhost:' + PORT));
