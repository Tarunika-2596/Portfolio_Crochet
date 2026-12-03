import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ensureStore, mutateDb, readDb, saveProfilePhoto, saveStopImage, UPLOADS_DIR } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 3001);
const MAX_JSON_BYTES = 7 * 1024 * 1024;

const EXT_CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_JSON_BYTES) {
        reject(new Error('Request payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON request body.'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

async function serveStaticFile(res, filePath, cacheControl = 'public, max-age=3600') {
  const info = await stat(filePath);
  if (!info.isFile()) return false;

  const ext = path.extname(filePath).toLowerCase();
  const contentType = EXT_CONTENT_TYPES[ext] || 'application/octet-stream';
  const bytes = await readFile(filePath);
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
  });
  res.end(bytes);
  return true;
}

const VALID_PAGE_IDS = new Set([
  'projects',
  'achievements',
  'internships',
  'certifications',
]);

async function handleApi(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, {
      ok: true,
      service: 'crochet-portfolio-api',
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (req.method === 'GET' && pathname === '/api/portfolio') {
    const db = await readDb();
    sendJson(res, 200, {
      schemaVersion: db.schemaVersion ?? 0,
      profile: db.profile,
      doors: db.doors,
      journeys: db.journeys,
    });
    return;
  }

  if (req.method === 'PATCH' && pathname === '/api/portfolio/profile') {
    const body = await readJsonBody(req);
    const updated = await mutateDb((db) => {
      if (typeof body.name === 'string' && body.name.trim()) {
        db.profile.name = body.name.trim().slice(0, 80);
      }
      if (typeof body.introduction === 'string' && body.introduction.trim()) {
        db.profile.introduction = body.introduction.trim().slice(0, 600);
      }
      if (typeof body.tagline === 'string' && body.tagline.trim()) {
        db.profile.tagline = body.tagline.trim().slice(0, 240);
      }
      if (Array.isArray(body.titles)) {
        const cleanTitles = body.titles
          .map((t) => (typeof t === 'string' ? t.trim() : ''))
          .filter(Boolean)
          .slice(0, 6);
        if (cleanTitles.length > 0) db.profile.titles = cleanTitles;
      }
      if (
        typeof body.profileImageUrl === 'string' &&
        /^\/(images|uploads)\/[\w.-]+\.(png|jpe?g|webp|gif)$/i.test(
          body.profileImageUrl.trim()
        )
      ) {
        db.profile.profileImageUrl = body.profileImageUrl.trim();
      }
      return db.profile;
    });
    sendJson(res, 200, { ok: true, profile: updated });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/profile/photo') {
    const body = await readJsonBody(req);
    const profileImageUrl = await saveProfilePhoto(body.dataUrl);
    sendJson(res, 200, { ok: true, profileImageUrl });
    return;
  }

  if (req.method === 'GET' && pathname.startsWith('/api/journeys/')) {
    const parts = pathname.split('/');
    // GET /api/journeys/:pageId
    const pageId = parts[3];
    if (parts.length === 4 && VALID_PAGE_IDS.has(pageId)) {
      const db = await readDb();
      sendJson(res, 200, {
        ok: true,
        schemaVersion: db.schemaVersion ?? 0,
        pageId,
        journey: db.journeys[pageId],
      });
      return;
    }
  }

  if (req.method === 'POST' && pathname.startsWith('/api/journeys/') && pathname.endsWith('/image')) {
    const parts = pathname.split('/');
    // /api/journeys/:pageId/stops/:stopId/image
    const pageId = parts[3];
    const stopId = parts[5];
    if (!VALID_PAGE_IDS.has(pageId) || parts[4] !== 'stops' || !stopId) {
      sendJson(res, 404, { error: 'Unknown card path.' });
      return;
    }

    const body = await readJsonBody(req);
    const imageUrl = await saveStopImage(pageId, stopId, body.dataUrl);
    sendJson(res, 200, { ok: true, imageUrl });
    return;
  }

  if (req.method === 'POST' && pathname.startsWith('/api/journeys/') && pathname.endsWith('/stops')) {
    const pageId = pathname.split('/')[3];
    if (!VALID_PAGE_IDS.has(pageId)) {
      sendJson(res, 404, { error: 'Unknown door room.' });
      return;
    }

    const body = await readJsonBody(req);
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const summary = typeof body.summary === 'string' ? body.summary.trim() : '';
    const details = typeof body.details === 'string' ? body.details.trim() : summary;
    const kind = typeof body.kind === 'string' && body.kind.trim()
      ? body.kind.trim().slice(0, 48)
      : 'Added Highlight';
    const rawHref = typeof body.href === 'string' ? body.href.trim() : '';

    if (!title || !summary) {
      sendJson(res, 400, { error: 'Title and short summary are required.' });
      return;
    }

    let safeHref = null;
    if (rawHref) {
      if (/^(https?:\/\/|mailto:|tel:)/i.test(rawHref)) {
        safeHref = rawHref;
      } else {
        sendJson(res, 400, { error: 'Link must start with https://, http://, mailto:, or tel:.' });
        return;
      }
    }

    const tags = Array.isArray(body.tags)
      ? body.tags
          .map((t) => (typeof t === 'string' ? t.trim() : ''))
          .filter(Boolean)
          .slice(0, 5)
      : ['Custom'];

    const newStop = await mutateDb((db) => {
      const journey = db.journeys[pageId];
      const nextNum = String(journey.stops.length + 1).padStart(2, '0');
      const stop = {
        id: `${pageId}-stop-${randomUUID().slice(0, 8)}`,
        step: nextNum,
        kind,
        title: title.slice(0, 90),
        summary: summary.slice(0, 220),
        details: (details || summary).slice(0, 1200),
        tags: tags.length > 0 ? tags : ['Custom'],
        href: safeHref,
      };
      journey.stops.push(stop);
      return stop;
    });

    if (typeof body.imageDataUrl === 'string' && body.imageDataUrl.trim()) {
      newStop.imageUrl = await saveStopImage(pageId, newStop.id, body.imageDataUrl);
    }

    sendJson(res, 201, { ok: true, stop: newStop });
    return;
  }

  if (req.method === 'GET' && pathname === '/api/contact') {
    const db = await readDb();
    const messages = Array.isArray(db.messages) ? db.messages : [];
    sendJson(res, 200, { ok: true, count: messages.length });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/contact') {
    const body = await readJsonBody(req);
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2) {
      sendJson(res, 400, { error: 'Please enter your name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      sendJson(res, 400, { error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 5) {
      sendJson(res, 400, { error: 'Please write a short message (at least 5 characters).' });
      return;
    }

    const record = await mutateDb((db) => {
      if (!Array.isArray(db.messages)) db.messages = [];
      const item = {
        id: randomUUID(),
        name: name.slice(0, 100),
        email: email.slice(0, 160),
        subject: subject.slice(0, 160) || 'Portfolio Inquiry',
        message: message.slice(0, 2000),
        createdAt: new Date().toISOString(),
      };
      db.messages.push(item);
      return { id: item.id, createdAt: item.createdAt };
    });

    sendJson(res, 201, { ok: true, saved: record });
    return;
  }

  sendJson(res, 404, { error: 'API route not found.' });
}

const server = createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsed = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(parsed.pathname);

  try {
    if (pathname.startsWith('/api/')) {
      await handleApi(req, res, pathname);
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/uploads/')) {
      const safeName = path.basename(pathname);
      const target = path.join(UPLOADS_DIR, safeName);
      const served = await serveStaticFile(res, target, 'public, max-age=86400').catch(() => false);
      if (!served) {
        sendJson(res, 404, { error: 'Uploaded file not found.' });
      }
      return;
    }

    // In production (`npm start`), serve built Vite assets from dist/
    if (req.method === 'GET') {
      const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      const candidate = path.resolve(DIST_DIR, relative);
      if (candidate.startsWith(DIST_DIR)) {
        const served = await serveStaticFile(
          res,
          candidate,
          relative === 'index.html' ? 'no-cache' : 'public, max-age=31536000'
        ).catch(() => false);
        if (served) return;
      }

      const indexFallback = path.join(DIST_DIR, 'index.html');
      const servedIndex = await serveStaticFile(res, indexFallback, 'no-cache').catch(() => false);
      if (servedIndex) return;
    }

    sendJson(res, 404, { error: 'Not found.' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    const status = /invalid|missing|unsupported|large|must be/i.test(message) ? 400 : 500;
    sendJson(res, status, { error: message });
  }
});

await ensureStore();

server.listen(PORT, () => {
  console.log(`Crochet Portfolio backend listening on http://localhost:${PORT}`);
});
