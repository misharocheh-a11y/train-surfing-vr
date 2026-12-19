// Подключение к Postgres (Neon, Supabase, Render и т.д.). Работает, если задана переменная DATABASE_URL
let Pool = null; try { Pool = require('pg').Pool; } catch (e) {}
const url = process.env.DATABASE_URL || '';
const on = !!(url && Pool);
let pool = null, ready = null;

if (on) {
  const local = /@(localhost|127\.0\.0\.1)/.test(url);
  pool = new Pool({ connectionString: url, max: 3, connectionTimeoutMillis: 8000,
    ssl: local || /sslmode=/.test(url) ? undefined : { rejectUnauthorized: false } });
  pool.on('error', e => console.error('DB pool error:', e.message));
  ready = pool.query(`
    CREATE TABLE IF NOT EXISTS subscribers (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
    CREATE TABLE IF NOT EXISTS messages (id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, text TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
  `).then(() => console.log('DB: подключено, таблицы готовы'), e => { console.error('DB init error:', e.message); throw e; });
  ready.catch(() => {});
}

const iso = r => ({ ...r, at: new Date(r.at).toISOString() });
module.exports = {
  on,
  async save(kind, o) {
    await ready;
    if (kind === 'subscribers') await pool.query('INSERT INTO subscribers(email) VALUES($1) ON CONFLICT (email) DO NOTHING', [o.email]);
    else await pool.query('INSERT INTO messages(name,email,text) VALUES($1,$2,$3)', [o.name, o.email, o.text]);
  },
  async rows(kind) {
    await ready;
    const q = kind === 'subscribers'
      ? 'SELECT email, created_at AS at FROM subscribers ORDER BY id DESC LIMIT 1000'
      : 'SELECT name, email, text, created_at AS at FROM messages ORDER BY id DESC LIMIT 500';
    return (await pool.query(q)).rows.map(iso);
  }
};
