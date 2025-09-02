import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './drizzle',
  schema: './src/models/**/*.ts', // 👈 pick all models
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!, // from .env
  },
});
