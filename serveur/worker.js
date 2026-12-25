/* Scores de Gravel Noël : Worker Cloudflare + base D1 (liaison « DB »).
   GET  /scores?level=0   -> les 20 meilleurs du niveau
   GET  /scores?level=all -> les 20 meilleurs, tous niveaux additionnés
   POST /scores           -> { player, name, level, gifts, dogs, time_ms }
   La base ne contient que le nom choisi, le score, la date et un numéro d'appareil aléatoire. */
const LEVELS = [{ gifts: 87, par: 120 }, { gifts: 103, par: 150 }, { gifts: 117, par: 180 }, { gifts: 108, par: 200 }, { gifts: 121, par: 240 }, { gifts: 149, par: 240 }];
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS scores (player TEXT NOT NULL, level INTEGER NOT NULL, name TEXT NOT NULL, points INTEGER NOT NULL, gifts INTEGER NOT NULL, dogs INTEGER NOT NULL, time_ms INTEGER NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (player, level))',
  'CREATE INDEX IF NOT EXISTS top_scores ON scores (level, points DESC, time_ms)',
];
const HEAD = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...HEAD, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const cleanName = v => typeof v === 'string' ? [...v.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'’_-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 20).join('') : '';
let ready = false;

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEAD });
    const url = new URL(req.url);
    if (url.pathname !== '/scores') return json({ error: 'Page inconnue' }, 404);
    try {
      if (!ready) { for (const q of SCHEMA) await env.DB.prepare(q).run(); ready = true; }
      if (req.method === 'GET') {
        if (url.searchParams.get('level') === 'all') {
          const { results } = await env.DB.prepare('SELECT MAX(name) AS name, SUM(points) AS points, SUM(gifts) AS gifts, SUM(dogs) AS dogs, SUM(time_ms) AS time_ms, COUNT(*) AS levels FROM scores GROUP BY player ORDER BY 2 DESC, 5, MAX(updated) LIMIT 20').all();
          return json({ scores: results });
        }
        const level = Number(url.searchParams.get('level'));
        if (!whole(level, 0, 5)) return json({ error: 'Niveau inconnu' }, 400);
        const { results } = await env.DB.prepare('SELECT name, points, gifts, dogs, time_ms FROM scores WHERE level = ? ORDER BY points DESC, time_ms, updated LIMIT 20').bind(level).all();
        return json({ scores: results });
      }
      if (req.method !== 'POST') return json({ error: 'Méthode refusée' }, 405);
      const text = await req.text();
      if (text.length > 600) return json({ error: 'Envoi trop long' }, 413);
      let b; try { b = JSON.parse(text); } catch { return json({ error: 'Envoi illisible' }, 400); }
      const name = cleanName(b?.name), l = LEVELS[b?.level];
      if (!name) return json({ error: 'Nom invalide' }, 400);
      if (!whole(b.level, 0, 5) || !/^[0-9a-f-]{36}$/.test(b.player) || !whole(b.gifts, 0, l.gifts) || !whole(b.dogs, 0, 2) || !whole(b.time_ms, 15000, 3600000)) return json({ error: 'Score invalide' }, 400);
      const points = b.gifts * 100 + b.dogs * 500 + Math.max(0, Math.round(l.par - b.time_ms / 1000)) * 10, now = Date.now();
      const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM scores').first();
      if (n >= 20000) return json({ error: 'Classement complet' }, 507);
      await env.DB.batch([
        env.DB.prepare('INSERT INTO scores (player, level, name, points, gifts, dogs, time_ms, updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (player, level) DO UPDATE SET points = excluded.points, gifts = excluded.gifts, dogs = excluded.dogs, time_ms = excluded.time_ms, updated = excluded.updated WHERE excluded.points > scores.points').bind(b.player, b.level, name, points, b.gifts, b.dogs, b.time_ms, now),
        env.DB.prepare('UPDATE scores SET name = ? WHERE player = ?').bind(name, b.player),
      ]);
      const best = await env.DB.prepare('SELECT points FROM scores WHERE player = ? AND level = ?').bind(b.player, b.level).first();
      const r = await env.DB.prepare('SELECT COUNT(*) AS total, COALESCE(SUM(points > ?), 0) AS better FROM scores WHERE level = ?').bind(best.points, b.level).first();
      return json({ points, best: best.points, rank: r.better + 1, total: r.total });
    } catch (e) { console.error(e); return json({ error: 'Serveur indisponible' }, 500); }
  },
};
