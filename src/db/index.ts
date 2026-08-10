import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { PGlite } from '@electric-sql/pglite';
import * as schema from './schema.ts';
import fs from 'fs';
import path from 'path';

function initDatabase() {
  const dbDir = './data';
  const pgliteDir = path.join(dbDir, 'pglite_db');
  
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  // Workaround for PGlite postmaster.pid lock file issue in containers
  const lockFile = path.join(pgliteDir, 'postmaster.pid');
  if (fs.existsSync(lockFile)) {
    console.warn(`[DATABASE] Found stale lock file at ${lockFile}. Removing it to allow PGlite to start.`);
    try {
      fs.unlinkSync(lockFile);
    } catch (e) {
      console.error(`[DATABASE] Failed to remove stale lock file:`, e);
    }
  }

  const client = new PGlite(pgliteDir);
  return drizzlePglite(client, { schema });
}

export const db = initDatabase();
