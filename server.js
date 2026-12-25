'use strict';

// Héros du CE1 — serveur Node.js sans dépendance externe (node:http + node:sqlite).
// Sert le dossier public/ et une petite API JSON pour les profils, la progression et les badges.

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const DB_PATH = process.env.CE1_DB_PATH || path.join(DATA_DIR, 'ce1.db');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'catalog.json'), 'utf8'));
const MISSION_IDS = new Set(catalog.missions.map((m) => m.id));
const AVATARS = new Set(catalog.avatars);
const FRENCH_IDS = catalog.missions.filter((m) => m.subject === 'francais').map((m) => m.id);
const MATH_IDS = catalog.missions.filter((m) => m.subject === 'maths').map((m) => m.id);
const MAX_BODY = 16 * 1024;

// ---------------------------------------------------------------------------
// Base de données SQLite
// ---------------------------------------------------------------------------

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    mission_id TEXT NOT NULL,
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    rating INTEGER NOT NULL,
    stars INTEGER NOT NULL,
    duration_sec INTEGER NOT NULL DEFAULT 0,
    played_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS badges (
    profile_id INTEGER NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    badge_id TEXT NOT NULL,
    earned_at TEXT NOT NULL,
    PRIMARY KEY (profile_id, badge_id)
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_profile ON sessions(profile_id, id);
`);

const nowIso = () => new Date().toISOString();

function getProfileRow(id) {
  return db.prepare('SELECT id, name, avatar, created_at FROM profiles WHERE id = ?').get(id);
}

function getTotalStars(profileId) {
  const row = db.prepare('SELECT COALESCE(SUM(stars), 0) AS total FROM sessions WHERE profile_id = ?').get(profileId);
  return Number(row.total);
}

function getBadgeIds(profileId) {
  return db.prepare('SELECT badge_id FROM badges WHERE profile_id = ?').all(profileId).map((r) => r.badge_id);
}

// Attribue les badges « étapes » selon l'état réel de la progression. Renvoie les nouveaux badges.
function awardMilestones(profileId) {
  const sessions = db.prepare('SELECT mission_id, score, total, stars FROM sessions WHERE profile_id = ?').all(profileId);
  const totalStars = sessions.reduce((sum, s) => sum + Number(s.stars), 0);
  const done = new Set(sessions.map((s) => s.mission_id));
  const have = new Set(getBadgeIds(profileId));

  const earned = [];
  if (sessions.length >= 1) earned.push('first-mission');
  if (sessions.some((s) => s.score === s.total)) earned.push('perfect');
  if (totalStars >= 50) earned.push('stars-50');
  if (totalStars >= 100) earned.push('stars-100');
  if (FRENCH_IDS.every((id) => done.has(id))) earned.push('fr-explorer');
  if (MATH_IDS.every((id) => done.has(id))) earned.push('math-explorer');
  if (catalog.missions.every((m) => done.has(m.id))) earned.push('champion');

  const insert = db.prepare('INSERT OR IGNORE INTO badges (profile_id, badge_id, earned_at) VALUES (?, ?, ?)');
  const newly = [];
  const now = nowIso();
  for (const id of earned) {
    if (!have.has(id)) {
      insert.run(profileId, id, now);
      newly.push(id);
    }
  }
  return newly;
}

// ---------------------------------------------------------------------------
// Utilitaires HTTP
// ---------------------------------------------------------------------------

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw httpError(413, 'Requête trop volumineuse.');
    chunks.push(chunk);
  }
  if (!size) return {};
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('objet attendu');
    return parsed;
  } catch {
    throw httpError(400, 'JSON invalide.');
  }
}

function parseProfileId(value) {
  if (!/^\d+$/.test(value)) throw httpError(400, 'Identifiant de profil invalide.');
  return Number(value);
}

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

async function handleApi(req, res, url) {
  const { pathname } = url;
  const method = req.method || 'GET';

  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, { ok: true, app: catalog.appName });
  }

  if (pathname === '/api/catalog' && method === 'GET') {
    return sendJson(res, 200, catalog);
  }

  if (pathname === '/api/profiles') {
    if (method === 'GET') {
      const rows = db.prepare(`
        SELECT p.id, p.name, p.avatar, p.created_at,
               COALESCE(SUM(s.stars), 0) AS totalStars,
               COUNT(s.id) AS sessionsCount,
               MAX(s.played_at) AS lastPlayed
        FROM profiles p
        LEFT JOIN sessions s ON s.profile_id = p.id
        GROUP BY p.id
        ORDER BY p.id
      `).all();
      return sendJson(res, 200, rows.map((r) => ({
        id: Number(r.id),
        name: r.name,
        avatar: r.avatar,
        createdAt: r.created_at,
        totalStars: Number(r.totalStars),
        sessionsCount: Number(r.sessionsCount),
        lastPlayed: r.lastPlayed || null,
      })));
    }

    if (method === 'POST') {
      const body = await readJson(req);
      const name = String(body.name ?? '').replace(/\s+/g, ' ').trim();
      const avatar = String(body.avatar ?? '');
      if (name.length < 1 || name.length > 16) throw httpError(400, 'Le prénom doit avoir entre 1 et 16 caractères.');
      if (!AVATARS.has(avatar)) throw httpError(400, 'Avatar invalide.');
      const count = db.prepare('SELECT COUNT(*) AS n FROM profiles').get().n;
      if (Number(count) >= 12) throw httpError(400, 'Nombre maximal de profils atteint (12).');
      const info = db.prepare('INSERT INTO profiles (name, avatar, created_at) VALUES (?, ?, ?)').run(name, avatar, nowIso());
      const profile = getProfileRow(Number(info.lastInsertRowid));
      return sendJson(res, 201, {
        id: Number(profile.id),
        name: profile.name,
        avatar: profile.avatar,
        createdAt: profile.created_at,
        totalStars: 0,
        sessionsCount: 0,
        lastPlayed: null,
      });
    }
    return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  }

  const match = pathname.match(/^\/api\/profiles\/([^/]+)(?:\/(progress|sessions|reset))?$/);
  if (match) {
    const profileId = parseProfileId(match[1]);
    const profile = getProfileRow(profileId);
    if (!profile) throw httpError(404, 'Profil introuvable.');
    const action = match[2];

    if (!action && method === 'GET') {
      return sendJson(res, 200, {
        id: Number(profile.id),
        name: profile.name,
        avatar: profile.avatar,
        createdAt: profile.created_at,
      });
    }

    if (!action && method === 'DELETE') {
      db.prepare('DELETE FROM profiles WHERE id = ?').run(profileId);
      return sendJson(res, 200, { ok: true });
    }

    if (action === 'progress' && method === 'GET') {
      const rows = db.prepare(`
        SELECT mission_id, score, total, rating, stars, duration_sec, played_at
        FROM sessions WHERE profile_id = ? ORDER BY id DESC
      `).all(profileId);

      const missionStats = {};
      let totalStars = 0;
      let totalDurationSec = 0;
      for (const row of rows) {
        totalStars += Number(row.stars);
        totalDurationSec += Number(row.duration_sec);
        const stat = missionStats[row.mission_id] || {
          plays: 0, bestRating: 0, bestScore: 0, total: Number(row.total), lastPlayed: row.played_at, stars: 0,
        };
        stat.plays += 1;
        stat.stars += Number(row.stars);
        stat.bestRating = Math.max(stat.bestRating, Number(row.rating));
        stat.bestScore = Math.max(stat.bestScore, Number(row.score));
        stat.lastPlayed = stat.lastPlayed || row.played_at;
        missionStats[row.mission_id] = stat;
      }

      return sendJson(res, 200, {
        profile: { id: Number(profile.id), name: profile.name, avatar: profile.avatar, createdAt: profile.created_at },
        totalStars,
        sessionsCount: rows.length,
        totalDurationSec,
        badges: getBadgeIds(profileId),
        missionStats,
        recent: rows.slice(0, 10).map((r) => ({
          missionId: r.mission_id, score: Number(r.score), total: Number(r.total),
          rating: Number(r.rating), stars: Number(r.stars), durationSec: Number(r.duration_sec), playedAt: r.played_at,
        })),
      });
    }

    if (action === 'sessions' && method === 'POST') {
      const body = await readJson(req);
      const missionId = String(body.missionId ?? '');
      if (!MISSION_IDS.has(missionId)) throw httpError(400, 'Mission inconnue.');
      const score = Number(body.score);
      const total = Number(body.total);
      const durationSec = Math.max(0, Math.min(3600, Math.round(Number(body.durationSec) || 0)));
      if (!Number.isInteger(score) || !Number.isInteger(total) || total < 1 || total > 10 || score < 0 || score > total) {
        throw httpError(400, 'Résultat invalide.');
      }
      // Le barème est calculé côté serveur, jamais fait confiance au client.
      const rating = score === total ? 3 : (score / total >= 0.6 ? 2 : 1);
      const stars = score + (score === total ? 2 : 0);
      const now = nowIso();

      const info = db.prepare(`
        INSERT INTO sessions (profile_id, mission_id, score, total, rating, stars, duration_sec, played_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(profileId, missionId, score, total, rating, stars, durationSec, now);

      const newBadges = [];
      const missionBadge = `mission:${missionId}`;
      const badgeInfo = db.prepare('INSERT OR IGNORE INTO badges (profile_id, badge_id, earned_at) VALUES (?, ?, ?)').run(profileId, missionBadge, now);
      if (Number(badgeInfo.changes) > 0) newBadges.push(missionBadge);
      newBadges.push(...awardMilestones(profileId));

      return sendJson(res, 201, {
        session: {
          id: Number(info.lastInsertRowid), missionId, score, total, rating, stars,
          starsEarned: stars, durationSec, playedAt: now,
        },
        newBadges,
        totalStars: getTotalStars(profileId),
      });
    }

    if (action === 'reset' && method === 'POST') {
      db.prepare('DELETE FROM sessions WHERE profile_id = ?').run(profileId);
      db.prepare('DELETE FROM badges WHERE profile_id = ?').run(profileId);
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  }

  return sendJson(res, 404, { error: 'Route inconnue.' });
}

// ---------------------------------------------------------------------------
// Fichiers statiques
// ---------------------------------------------------------------------------

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

function serveStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  }

  let rel;
  try {
    rel = decodeURIComponent(pathname);
  } catch {
    return sendJson(res, 400, { error: 'Chemin invalide.' });
  }
  if (rel === '/') rel = '/index.html';

  const filePath = path.normalize(path.join(PUBLIC_DIR, rel));
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    return sendJson(res, 403, { error: 'Accès interdit.' });
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      // Application monopage : toute autre route sans extension renvoie index.html.
      if (!path.extname(filePath)) return serveStatic(req, res, '/index.html');
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Fichier introuvable.');
    }

    const ext = path.extname(filePath).toLowerCase();
    const isFont = ext === '.woff2' || ext === '.ttf';
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': isFont ? 'public, max-age=86400' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
}

// ---------------------------------------------------------------------------
// Serveur
// ---------------------------------------------------------------------------

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    return serveStatic(req, res, url.pathname);
  } catch (err) {
    const status = err && err.status ? err.status : 500;
    if (status >= 500) console.error(err);
    if (!res.headersSent) sendJson(res, status, { error: status >= 500 ? 'Erreur serveur.' : err.message });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Héros du CE1 démarre sur http://localhost:${PORT}`);
  console.log(`Base SQLite : ${DB_PATH}`);
});
