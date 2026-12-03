import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { INITIAL_DB } from './seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, 'data');
export const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let writeQueue = Promise.resolve();

/** Ensures storage directories and up-to-date db.json exist (auto-migrating schema). */
export async function ensureStore() {
  await mkdir(DATA_DIR, { recursive: true });
  await mkdir(UPLOADS_DIR, { recursive: true });

  try {
    const raw = await readFile(DB_FILE, 'utf8');
    const existing = JSON.parse(raw);
    const existingVer = Number(existing?.schemaVersion || 0);

    if (existingVer < INITIAL_DB.schemaVersion) {
      const next = structuredClone(INITIAL_DB);
      if (Array.isArray(existing?.messages)) {
        next.messages = existing.messages;
      }

      // Preserve any previously uploaded stop images across schema updates
      const oldImageById = new Map();
      for (const room of Object.values(existing?.journeys || {})) {
        for (const stop of room?.stops || []) {
          if (stop?.id && stop?.imageUrl) {
            oldImageById.set(stop.id, stop.imageUrl);
          }
        }
      }
      for (const room of Object.values(next.journeys)) {
        for (const stop of room.stops) {
          const savedImg = oldImageById.get(stop.id);
          if (savedImg) stop.imageUrl = savedImg;
        }
      }

      await writeFile(DB_FILE, JSON.stringify(next, null, 2), 'utf8');
    }
  } catch {
    await writeFile(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
  }
}

/** Reads the current JSON store, falling back to a cloned seed on reset. */
export async function readDb() {
  await ensureStore();
  const raw = await readFile(DB_FILE, 'utf8');
  return JSON.parse(raw);
}

/** Serializes mutations safely so concurrent requests never corrupt db.json. */
export async function mutateDb(mutator) {
  const nextOp = writeQueue.then(async () => {
    const db = await readDb();
    const result = await mutator(db);
    await writeFile(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    return result;
  });

  writeQueue = nextOp.catch(() => undefined);
  return nextOp;
}

const MIME_TO_EXT = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

/** Shared helper that decodes & saves a validated image Data URL to server/uploads. */
async function storeDataUrlImage(dataUrl, prefix = 'img') {
  if (typeof dataUrl !== 'string') {
    throw new Error('Image payload is missing.');
  }

  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new Error('Invalid image format. Upload a PNG, JPG, WebP, or GIF image.');
  }

  const mime = match[1].toLowerCase();
  const ext = MIME_TO_EXT[mime];
  if (!ext) {
    throw new Error('Unsupported image type. Use PNG, JPG, WebP, or GIF.');
  }

  const buffer = Buffer.from(match[2], 'base64');
  const maxBytes = 5 * 1024 * 1024;
  if (buffer.length === 0 || buffer.length > maxBytes) {
    throw new Error('Image must be non-empty and under 5 MB.');
  }

  await ensureStore();
  const fileName = `${prefix}-${randomUUID()}.${ext}`;
  const targetPath = path.join(UPLOADS_DIR, fileName);
  await writeFile(targetPath, buffer);

  return { fileName, publicUrl: `/uploads/${fileName}` };
}

/** Decodes a base64 image Data URL, saves it under server/uploads, and updates profile. */
export async function saveProfilePhoto(dataUrl) {
  const { fileName, publicUrl } = await storeDataUrlImage(dataUrl, 'portrait');

  const previousUrl = await mutateDb((db) => {
    const prev = db.profile?.profileImageUrl ?? null;
    db.profile.profileImageUrl = publicUrl;
    return prev;
  });

  if (typeof previousUrl === 'string' && previousUrl.startsWith('/uploads/')) {
    const oldFile = path.basename(previousUrl);
    if (oldFile !== fileName) {
      await rm(path.join(UPLOADS_DIR, oldFile), { force: true }).catch(() => undefined);
    }
  }

  return publicUrl;
}

/** Saves an uploaded certificate/showcase image and links it to a specific stop card. */
export async function saveStopImage(pageId, stopId, dataUrl) {
  const { fileName, publicUrl } = await storeDataUrlImage(dataUrl, 'cert');

  const outcome = await mutateDb((db) => {
    const journey = db.journeys?.[pageId];
    if (!journey) return { notFound: 'Unknown door room.' };
    const stop = journey.stops.find((s) => s.id === stopId);
    if (!stop) return { notFound: 'Card not found.' };
    const previousUrl = stop.imageUrl ?? null;
    stop.imageUrl = publicUrl;
    return { previousUrl };
  });

  if (outcome.notFound) {
    await rm(path.join(UPLOADS_DIR, fileName), { force: true }).catch(() => undefined);
    throw new Error(outcome.notFound);
  }

  if (typeof outcome.previousUrl === 'string' && outcome.previousUrl.startsWith('/uploads/')) {
    const oldFile = path.basename(outcome.previousUrl);
    if (oldFile !== fileName) {
      await rm(path.join(UPLOADS_DIR, oldFile), { force: true }).catch(() => undefined);
    }
  }

  return publicUrl;
}
