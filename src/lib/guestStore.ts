import { sql } from '@vercel/postgres';
import { promises as fs } from 'fs';
import path from 'path';

export interface GuestRecord {
  id: number;
  name: string;
  song?: string | null;
  drink?: string | null;
  created_at: string;
}

const FALLBACK_FILE = path.join('/tmp', 'cumplekittie-boyharsher-2026.json');

function hasPostgresConfig(): boolean {
  return Boolean(process.env.POSTGRES_URL || process.env.DATABASE_URL);
}

async function readFallbackGuests(): Promise<GuestRecord[]> {
  try {
    const raw = await fs.readFile(FALLBACK_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeFallbackGuests(guests: GuestRecord[]): Promise<void> {
  await fs.writeFile(FALLBACK_FILE, JSON.stringify(guests, null, 2), 'utf8');
}

export async function addGuest(
  name: string,
  song?: string,
  drink?: string
): Promise<void> {
  const cleanName = name.trim();
  const cleanSong = song?.trim() || null;
  const cleanDrink = drink?.trim() || null;

  if (hasPostgresConfig()) {
    await sql`
      CREATE TABLE IF NOT EXISTS guests_boyharsher_2026 (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        song VARCHAR(255),
        drink VARCHAR(255),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    await sql`
      INSERT INTO guests_boyharsher_2026 (name, song, drink)
      VALUES (${cleanName}, ${cleanSong}, ${cleanDrink});
    `;
    return;
  }

  const guests = await readFallbackGuests();
  const nextId = guests.length > 0 ? Math.max(...guests.map((g) => g.id)) + 1 : 1;
  guests.unshift({
    id: nextId,
    name: cleanName,
    song: cleanSong,
    drink: cleanDrink,
    created_at: new Date().toISOString(),
  });
  await writeFallbackGuests(guests);
}

export async function listGuests(): Promise<{
  guests: GuestRecord[];
  storage: 'postgres' | 'local';
}> {
  if (hasPostgresConfig()) {
    try {
      const { rows } = await sql`
        SELECT id, name, song, drink, created_at
        FROM guests_boyharsher_2026
        ORDER BY created_at DESC
      `;
      return {
        guests: rows.map((r) => ({
          id: Number(r.id),
          name: String(r.name),
          song: r.song ? String(r.song) : null,
          drink: r.drink ? String(r.drink) : null,
          created_at: new Date(r.created_at).toISOString(),
        })),
        storage: 'postgres',
      };
    } catch {
      return { guests: [], storage: 'postgres' };
    }
  }

  const guests = await readFallbackGuests();
  return { guests, storage: 'local' };
}

export async function listGuestNames(): Promise<string[]> {
  const { guests } = await listGuests();
  const chronological = [...guests]
    .reverse()
    .map((g) => g.name.trim())
    .filter(Boolean);

  if (!chronological.some((n) => n.toLowerCase() === 'pablo')) {
    chronological.unshift('Pablo');
  }

  return chronological;
}
