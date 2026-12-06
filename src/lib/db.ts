/**
 * Durable storage for the public site and Maison Coiffure Studio:
 * Neon Postgres (project mute-fire-85376091, branch "production").
 *
 * Connection: node-postgres (`pg`) over the POOLED connection string in
 * DATABASE_URL, with the pool attached to Vercel Fluid compute through
 * `attachDatabasePool` (Neon's recommended driver for Vercel Node functions).
 *
 * Read path: the site's content is small (a few hundred KB), so each server
 * instance keeps a snapshot of records, media, redirects and config in
 * memory. Every request starts with ONE cheap query that compares the stored
 * content revision (`config.content_rev`); the snapshot is reloaded only when
 * someone has changed something. Rendering code therefore reads content
 * synchronously and never sees stale data across instances.
 *
 * Write path: every change runs in a transaction that also bumps
 * content_rev, then refreshes the snapshot.
 *
 * Uploaded media (web derivatives + untouched originals) are stored in the
 * media_files table, so nothing depends on the server's file system.
 *
 * Local development reads DATABASE_URL from .env.local / .env (written by
 * `neon deploy` / `neon env pull`). On Vercel, set DATABASE_URL in the
 * project's environment variables.
 */
import pg from 'pg';
import { attachDatabasePool } from '@vercel/functions';
import { SCHEMA_SQL } from './schema';

// BIGINT (session expiry in ms, identity columns) as JS numbers: all values
// used here are far below Number.MAX_SAFE_INTEGER.
pg.types.setTypeParser(20, (v) => Number.parseInt(v, 10));

function loadLocalEnv(): void {
  if (process.env.DATABASE_URL) return;
  for (const f of ['.env.local', '.env']) {
    try {
      process.loadEnvFile(f);
      if (process.env.DATABASE_URL) return;
    } catch {
      /* file absent: try the next one */
    }
  }
}

let pool: pg.Pool | null = null;

export function getPool(): pg.Pool {
  if (pool) return pool;
  loadLocalEnv();
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL is not set. Run `neon env pull` locally, or add DATABASE_URL (Neon pooled connection string) to the Vercel project settings.'
    );
  }
  pool = new pg.Pool({ connectionString, max: 5, idleTimeoutMillis: 10_000 });
  attachDatabasePool(pool);
  return pool;
}

export type Queryable = Pick<pg.PoolClient, 'query'>;

export async function q<T = any>(sql: string, params: unknown[] = []): Promise<T[]> {
  const res = await getPool().query(sql, params);
  return res.rows as T[];
}

export async function q1<T = any>(sql: string, params: unknown[] = []): Promise<T | undefined> {
  return (await q<T>(sql, params))[0];
}

/** Run fn in a transaction. When `content` is true (default) the content
 *  revision is bumped inside the same transaction and the in-memory snapshot
 *  is refreshed after commit. */
export async function tx<T>(fn: (c: Queryable) => Promise<T>, content = true): Promise<T> {
  const client = await getPool().connect();
  let result: T;
  try {
    await client.query('BEGIN');
    result = await fn(client);
    if (content) await bumpRev(client);
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
  if (content) await sync(true);
  return result;
}

async function bumpRev(c: Queryable): Promise<void> {
  await c.query(
    `INSERT INTO config(key, value) VALUES('content_rev', '1')
     ON CONFLICT(key) DO UPDATE SET value = ((config.value)::bigint + 1)::text`
  );
}

export function now(): string {
  return new Date().toISOString();
}

/* ------------------------------------------------------------------ */
/* Schema                                                              */
/* ------------------------------------------------------------------ */

let schemaReady: Promise<void> | null = null;

/** Idempotent schema setup, once per server instance (one round trip). */
export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = getPool()
      .query(SCHEMA_SQL)
      .then(() => undefined)
      .catch((e) => {
        schemaReady = null;
        throw e;
      });
  }
  return schemaReady;
}

/* ------------------------------------------------------------------ */
/* Content snapshot                                                    */
/* ------------------------------------------------------------------ */

export interface RecordRow {
  id: string;
  type: string;
  title: string;
  draft: string;
  published: string | null;
  draft_version: number;
  published_version: number;
  ever_published: number;
  updated_at: string;
  updated_by: string;
}

export interface MediaRow {
  id: string;
  kind: 'static' | 'upload';
  base: string;
  ext: string;
  widths: string;
  w: number;
  h: number;
  alt: string;
  caption: string;
  credit: string;
  status: string;
  focal_x: number;
  focal_y: number;
  focal_xm: number;
  focal_ym: number;
  origin: string;
  created_at: string;
}

interface Snapshot {
  rev: string;
  records: Map<string, RecordRow>;
  media: Map<string, MediaRow>;
  redirects: Map<string, string>;
  config: Map<string, string>;
}

let snap: Snapshot | null = null;
let inflight: Promise<void> | null = null;

async function load(rev: string): Promise<void> {
  const [records, media, redirects, config] = await Promise.all([
    q<RecordRow>('SELECT * FROM records ORDER BY id'),
    q<MediaRow>('SELECT * FROM media ORDER BY created_at DESC, id'),
    q<{ from_path: string; to_path: string }>('SELECT from_path, to_path FROM redirects'),
    q<{ key: string; value: string }>('SELECT key, value FROM config'),
  ]);
  snap = {
    rev,
    records: new Map(records.map((r) => [r.id, r])),
    media: new Map(media.map((m) => [m.id, m])),
    redirects: new Map(redirects.map((r) => [r.from_path, r.to_path])),
    config: new Map(config.map((c) => [c.key, c.value])),
  };
}

/** Make the snapshot current. Called at the start of every request (one
 *  small query) and after every write (force). */
export async function sync(force = false): Promise<void> {
  if (inflight && !force) return inflight;
  const run = (async () => {
    const row = await q1<{ value: string }>("SELECT value FROM config WHERE key = 'content_rev'");
    const rev = row?.value ?? '0';
    if (force || !snap || snap.rev !== rev) await load(rev);
  })();
  inflight = run;
  try {
    await run;
  } finally {
    if (inflight === run) inflight = null;
  }
}

function current(): Snapshot {
  if (!snap) throw new Error('Content snapshot not loaded: the middleware must call sync() first.');
  return snap;
}

export function snapRecords(): RecordRow[] {
  return [...current().records.values()];
}
export function snapRecord(id: string): RecordRow | undefined {
  return current().records.get(id);
}
export function snapMedia(): MediaRow[] {
  return [...current().media.values()];
}
export function snapMediaById(id: string): MediaRow | undefined {
  return current().media.get(id);
}
export function snapRedirect(path: string): string | undefined {
  return current().redirects.get(path);
}

export function getConfig(key: string): string | null {
  return current().config.get(key) ?? null;
}

export async function setConfig(key: string, value: string): Promise<void> {
  await tx(async (c) => {
    await c.query(
      `INSERT INTO config(key, value) VALUES($1, $2)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [key, value]
    );
  });
}
