import 'dotenv/config';
import { z } from 'zod';

const configSchema = z.object({
  API_HOST: z.string().default('127.0.0.1'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  MYSQL_HOST: z.string().min(1),
  MYSQL_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
  MYSQL_USER: z.string().min(1),
  MYSQL_PASSWORD: z.string().default(''),
  MYSQL_DATABASE: z.string().regex(/^[A-Za-z0-9_]+$/),
  GOOGLE_CLIENT_ID: z.string().optional().default(''),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(''),
  GOOGLE_REDIRECT_URI: z.string().optional().default('http://localhost:5173/api/auth/google/callback'),
  ADMIN_EMAILS: z.string().optional().default(''),
});

const result = configSchema.safeParse(process.env);

if (!result.success) {
  const invalidVariables = result.error.issues.map((issue) => issue.path.join('.'));
  throw new Error(`Invalid server configuration: ${invalidVariables.join(', ')}`);
}

export const config = {
  host: result.data.API_HOST,
  port: result.data.API_PORT,
  database: {
    host: result.data.MYSQL_HOST,
    port: result.data.MYSQL_PORT,
    user: result.data.MYSQL_USER,
    password: result.data.MYSQL_PASSWORD,
    database: result.data.MYSQL_DATABASE,
  },
  google: {
    clientId: result.data.GOOGLE_CLIENT_ID,
    clientSecret: result.data.GOOGLE_CLIENT_SECRET,
    redirectUri: result.data.GOOGLE_REDIRECT_URI,
  },
  adminEmails: result.data.ADMIN_EMAILS
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
};
