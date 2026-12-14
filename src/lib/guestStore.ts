import { sql } from '@vercel/postgres';
import { promises as fs } from 'fs';
import path from 'path';
import { IslandGuest, normalizeAvatarStyle } from './avatars';

export interface GuestRecord {
  id: number;
  name: string;
  song?: string | null;
  drink?: string | null;
  avatar?: string | null;
  created_at: string;
}

const FALLBACK_FILE = path.join('/tmp', 'cumplekittie-boyharsher-2026.json');

function hasPostgresConfig(): boolean {
  return Boolean(process.env.POSTGRES_URL || process.env.DATABASE_URL);
}

async function ensurePostgresTable(): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS guests_boyharsher_2026 (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      song VARCHAR(255),
      drink VARCHAR(255),
      avatar VARCHAR(64),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;
  await sql`
    ALTER TABLE guests_boyharsher_2026
    ADD COLUMN IF NOT EXISTS avatar VARCHAR(64);
  `;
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
  drink?: string,
  avatar?: string | null
): Promise<void> {
  const cleanName = name.trim();
  const cleanSong = song?.trim() || null;
  const cleanDrink = drink?.trim() || null;
  const cleanAvatar = normalizeAvatarStyle(avatar);

  if (hasPostgresConfig()) {
    await ensurePostgresTable();

    await sql`
      INSERT INTO guests_boyharsher_2026 (name, song, drink, avatar)
      VALUES (${cleanName}, ${cleanSong}, ${cleanDrink}, ${cleanAvatar});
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
    avatar: cleanAvatar,
    created_at: new Date().toISOString(),
  });
  await writeFallbackGuests(guests);
}

export async function deleteGuest(id: number): Promise<void> {
  if (!Number.isFinite(id)) return;

  if (hasPostgresConfig()) {
    await ensurePostgresTable();
    await sql`
      DELETE FROM guests_boyharsher_2026
      WHERE id = ${id};
    `;
    return;
  }

  const guests = await readFallbackGuests();
  const filtered = guests.filter((g) => g.id !== id);
  await writeFallbackGuests(filtered);
}

export async function listGuests(): Promise<{
  guests: GuestRecord[];
  storage: 'postgres' | 'local';
}> {
  if (hasPostgresConfig()) {
    try {
      await ensurePostgresTable();
      const { rows } = await sql`
        SELECT id, name, song, drink, avatar, created_at
        FROM guests_boyharsher_2026
        ORDER BY created_at DESC
      `;
      return {
        guests: rows.map((r) => ({
          id: Number(r.id),
          name: String(r.name),
          song: r.song ? String(r.song) : null,
          drink: r.drink ? String(r.drink) : null,
          avatar: normalizeAvatarStyle(r.avatar ? String(r.avatar) : null),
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

export async function listIslandGuests(): Promise<IslandGuest[]> {
  const { guests } = await listGuests();
  const chronological: IslandGuest[] = [...guests]
    .reverse()
    .map((g) => ({
      name: g.name.trim(),
      avatar: normalizeAvatarStyle(g.avatar),
    }))
    .filter((g) => Boolean(g.name));

  if (!chronological.some((g) => g.name.toLowerCase() === 'pablo')) {
    chronological.unshift({ name: 'Pablo', avatar: 'bob' });
  }

  return chronological;
}
