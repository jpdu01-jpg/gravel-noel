/* Scores de Gravel Noël, de Tessie et de Neo : Worker Cloudflare + base D1 (liaison « DB »).
   GET  /scores?level=0   -> les 20 meilleurs du niveau
   GET  /scores?level=all -> les 20 meilleurs, tous niveaux additionnés
   POST /scores           -> { player, name, level, gifts, dogs, time_ms }
   Mêmes adresses sous /tessie/scores, avec en plus « eaten » (sangliers mangés) et une table à part.
   /neo/scores : même jeu que Tessie, avec Neo et Mokka, et sa propre table.
   La base ne contient que le nom choisi, le score, la date et un numéro d'appareil aléatoire. */
const GAMES = {
  '/scores': { t: 'scores', levels: [{ gifts: 87, par: 120 }, { gifts: 103, par: 150 }, { gifts: 117, par: 180 }, { gifts: 108, par: 200 }, { gifts: 121, par: 240 }, { gifts: 149, par: 240 }] },
  '/tessie/scores': { t: 'tessie_scores', levels: [{ gifts: 71, par: 120, eaten: 4 }, { gifts: 102, par: 150, eaten: 6 }, { gifts: 102, par: 180, eaten: 5 }, { gifts: 122, par: 200, eaten: 3 }, { gifts: 126, par: 240, eaten: 8 }, { gifts: 120, par: 270, eaten: 8 }, { gifts: 136, par: 300, eaten: 10 }, { gifts: 150, par: 330, eaten: 7 }] },
};
GAMES['/neo/scores'] = { t: 'neo_scores', levels: GAMES['/tessie/scores'].levels };
const schema = t => [
  `CREATE TABLE IF NOT EXISTS ${t} (player TEXT NOT NULL, level INTEGER NOT NULL, name TEXT NOT NULL, points INTEGER NOT NULL, gifts INTEGER NOT NULL, dogs INTEGER NOT NULL, time_ms INTEGER NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (player, level))`,
  `CREATE INDEX IF NOT EXISTS top_${t} ON ${t} (level, points DESC, time_ms)`,
];
const HEAD = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...HEAD, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const cleanName = v => typeof v === 'string' ? [...v.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'’_-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 20).join('') : '';
const ready = {};

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEAD });
    const url = new URL(req.url);
    const game = Object.hasOwn(GAMES, url.pathname) && GAMES[url.pathname];
    if (!game) return json({ error: 'Page inconnue' }, 404);
    const { t, levels } = game, last = levels.length - 1;
    try {
      if (!ready[t]) { for (const q of schema(t)) await env.DB.prepare(q).run(); ready[t] = true; }
      if (req.method === 'GET') {
        if (url.searchParams.get('level') === 'all') {
          const { results } = await env.DB.prepare(`SELECT MAX(name) AS name, SUM(points) AS points, SUM(gifts) AS gifts, SUM(dogs) AS dogs, SUM(time_ms) AS time_ms, COUNT(*) AS levels FROM ${t} GROUP BY player ORDER BY 2 DESC, 5, MAX(updated) LIMIT 20`).all();
          return json({ scores: results });
        }
        const level = Number(url.searchParams.get('level'));
        if (!whole(level, 0, last)) return json({ error: 'Niveau inconnu' }, 400);
        const { results } = await env.DB.prepare(`SELECT name, points, gifts, dogs, time_ms FROM ${t} WHERE level = ? ORDER BY points DESC, time_ms, updated LIMIT 20`).bind(level).all();
        return json({ scores: results });
      }
      if (req.method !== 'POST') return json({ error: 'Méthode refusée' }, 405);
      const text = await req.text();
      if (text.length > 600) return json({ error: 'Envoi trop long' }, 413);
      let b; try { b = JSON.parse(text); } catch { return json({ error: 'Envoi illisible' }, 400); }
      const name = cleanName(b?.name), l = levels[b?.level], eaten = b?.eaten ?? 0;
      if (!name) return json({ error: 'Nom invalide' }, 400);
      if (!whole(b.level, 0, last) || !/^[0-9a-f-]{36}$/.test(b.player) || !whole(b.gifts, 0, l.gifts) || !whole(b.dogs, 0, 2) || !whole(eaten, 0, l.eaten ?? 0) || !whole(b.time_ms, 15000, 3600000)) return json({ error: 'Score invalide' }, 400);
      const points = b.gifts * 100 + b.dogs * 500 + eaten * 200 + Math.max(0, Math.round(l.par - b.time_ms / 1000)) * 10, now = Date.now();
      const { n } = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first();
      if (n >= 20000) return json({ error: 'Classement complet' }, 507);
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO ${t} (player, level, name, points, gifts, dogs, time_ms, updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (player, level) DO UPDATE SET points = excluded.points, gifts = excluded.gifts, dogs = excluded.dogs, time_ms = excluded.time_ms, updated = excluded.updated WHERE excluded.points > ${t}.points`).bind(b.player, b.level, name, points, b.gifts, b.dogs, b.time_ms, now),
        env.DB.prepare(`UPDATE ${t} SET name = ? WHERE player = ?`).bind(name, b.player),
      ]);
      const best = await env.DB.prepare(`SELECT points FROM ${t} WHERE player = ? AND level = ?`).bind(b.player, b.level).first();
      const r = await env.DB.prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(points > ?), 0) AS better FROM ${t} WHERE level = ?`).bind(best.points, b.level).first();
      return json({ points, best: best.points, rank: r.better + 1, total: r.total });
    } catch (e) { console.error(e); return json({ error: 'Serveur indisponible' }, 500); }
  },
};
