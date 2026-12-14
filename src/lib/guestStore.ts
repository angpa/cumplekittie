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
const GCS_OBJECT =
  process.env.GCS_GUESTS_OBJECT?.trim() || 'guests-2026.json';

function hasPostgresConfig(): boolean {
  return Boolean(process.env.POSTGRES_URL || process.env.DATABASE_URL);
}

function getGcsBucket(): string | null {
  const bucket = process.env.GCS_GUESTS_BUCKET?.trim();
  return bucket || null;
}

async function getGcpAccessToken(): Promise<string> {
  const override = process.env.GCS_ACCESS_TOKEN?.trim();
  if (override) return override;

  const res = await fetch(
    'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
    {
      headers: { 'Metadata-Flavor': 'Google' },
      cache: 'no-store',
    }
  );
  if (!res.ok) {
    throw new Error(`Metadata token error: ${res.status}`);
  }
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error('Missing access_token from metadata server');
  }
  return data.access_token;
}

async function readGcsGuests(
  bucket: string,
  token: string
): Promise<{ guests: GuestRecord[]; generation: string }> {
  const url = `https://storage.googleapis.com/storage/v1/b/${encodeURIComponent(
    bucket
  )}/o/${encodeURIComponent(GCS_OBJECT)}?alt=media`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });

  if (res.status === 404) {
    return { guests: [], generation: '0' };
  }
  if (!res.ok) {
    throw new Error(`GCS read error: ${res.status}`);
  }

  const generation = res.headers.get('x-goog-generation') || '0';
  const parsed = await res.json();
  return {
    guests: Array.isArray(parsed) ? (parsed as GuestRecord[]) : [],
    generation,
  };
}

async function writeGcsGuests(
  bucket: string,
  token: string,
  guests: GuestRecord[],
  generation: string
): Promise<boolean> {
  const url = `https://storage.googleapis.com/upload/storage/v1/b/${encodeURIComponent(
    bucket
  )}/o?uploadType=media&name=${encodeURIComponent(
    GCS_OBJECT
  )}&ifGenerationMatch=${encodeURIComponent(generation)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(guests, null, 2),
    cache: 'no-store',
  });

  if (res.status === 412) {
    return false;
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`GCS write error: ${res.status} ${errText}`);
  }
  return true;
}

async function mutateGcsGuests(
  mutator: (current: GuestRecord[]) => GuestRecord[]
): Promise<void> {
  const bucket = getGcsBucket();
  if (!bucket) return;

  const token = await getGcpAccessToken();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { guests, generation } = await readGcsGuests(bucket, token);
    const updated = mutator(guests);
    const ok = await writeGcsGuests(bucket, token, updated, generation);
    if (ok) return;
  }
  throw new Error('GCS concurrent write conflict after 5 attempts');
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

  if (getGcsBucket()) {
    await mutateGcsGuests((guests) => {
      const nextId =
        guests.length > 0 ? Math.max(...guests.map((g) => g.id)) + 1 : 1;
      return [
        {
          id: nextId,
          name: cleanName,
          song: cleanSong,
          drink: cleanDrink,
          avatar: cleanAvatar,
          created_at: new Date().toISOString(),
        },
        ...guests,
      ];
    });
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

  if (getGcsBucket()) {
    await mutateGcsGuests((guests) => guests.filter((g) => g.id !== id));
    return;
  }

  const guests = await readFallbackGuests();
  const filtered = guests.filter((g) => g.id !== id);
  await writeFallbackGuests(filtered);
}

export async function listGuests(): Promise<{
  guests: GuestRecord[];
  storage: 'postgres' | 'gcs' | 'local';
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

  const bucket = getGcsBucket();
  if (bucket) {
    try {
      const token = await getGcpAccessToken();
      const { guests } = await readGcsGuests(bucket, token);
      return { guests, storage: 'gcs' };
    } catch (err) {
      console.error('GCS listGuests error:', err);
      return { guests: [], storage: 'gcs' };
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
