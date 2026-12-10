import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, 'events-db.json');
const SEED_FILE = path.join(__dirname, 'seed-events.json');

async function initDatabase() {
  try {
    await fs.access(DB_FILE);
  } catch {
    const seed = await fs.readFile(SEED_FILE, 'utf-8');
    await fs.writeFile(DB_FILE, seed, 'utf-8');
  }
}

export async function loadEventsDB() {
  await initDatabase();
  const raw = await fs.readFile(DB_FILE, 'utf-8');
  return JSON.parse(raw);
}

export async function saveEventsDB(data) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
