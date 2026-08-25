import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

const databaseUrl = process.env.DATABASE_URL || '';
const dbHost = process.env.DB_HOST || 'localhost';

const dbSsl =
  process.env.DB_SSL === 'true' ||
  process.env.DB_SSL === '1' ||
  /sslmode=require/i.test(databaseUrl) ||
  /neon\.tech/i.test(databaseUrl) ||
  /neon\.tech/i.test(dbHost);

const clientUrls = (process.env.CLIENT_URL || 'http://localhost:5005')
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''))
  .filter(Boolean);

const WEAK_JWT_SECRETS = new Set([
  'nextnaukri_dev_secret',
  'change_this_to_a_long_random_secret',
  'secret',
  'jwt_secret',
]);

if (isProd) {
  const jwtSecret = process.env.JWT_SECRET || '';
  if (!jwtSecret || WEAK_JWT_SECRETS.has(jwtSecret) || jwtSecret.length < 16) {
    throw new Error('JWT_SECRET must be a strong random value in production');
  }
  if (!process.env.CLIENT_URL) {
    throw new Error('CLIENT_URL must be set to your Vercel frontend URL in production');
  }
  if (!databaseUrl && !process.env.DB_HOST) {
    throw new Error('DATABASE_URL or DB_HOST must be set in production');
  }
}

const env = {
  port: Number(process.env.PORT) || 8005,
  nodeEnv,
  isProd,
  clientUrl: clientUrls[0],
  clientUrls,
  jwt: {
    secret: process.env.JWT_SECRET || 'nextnaukri_dev_secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  db: {
    url: databaseUrl,
    host: dbHost,
    port: Number(process.env.DB_PORT) || 5432,
    name: process.env.DB_NAME || 'nextnaukri',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    ssl: dbSsl,
  },
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@nextnaukri.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
  },
};

export default env;
