import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

// Explicitly load variables from .env.local
config({ path: '.env.local' });

export default defineConfig({
  schema: './drizzle/schema.js',
  out: './drizzle/migrations',
  dialect: 'turso',
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
});