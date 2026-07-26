import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from '../drizzle/schema.js';

let url = process.env.TURSO_DATABASE_URL;
if (url) {
  url = url.trim();
  if (url.startsWith('https://')) {
    url = url.replace('https://', 'libsql://');
  }
}

const turso = createClient({
  url: url,
  authToken: process.env.TURSO_AUTH_TOKEN?.trim(),
});

export const db = drizzle(turso, { schema });