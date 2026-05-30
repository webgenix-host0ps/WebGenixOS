import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  apiPrefix: process.env.API_PREFIX || '/api/v1',

  database: {
    url: process.env.DATABASE_URL || 'mongodb://localhost:27017/companyos',
  },

  jwt: {
    accessToken: {
      secret: process.env.ACCESS_TOKEN_SECRET || 'fallback-dev-secret-do-not-use-in-prod',
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m',
    },
    refreshToken: {
      secret: process.env.REFRESH_TOKEN_SECRET || 'fallback-dev-secret-do-not-use-in-prod',
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
    },
  },

  cors: {
    allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173').split(',').map(o => o.trim()),
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },

  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'noreply@companyos.com',
  },

  logging: {
    level: process.env.LOG_LEVEL || 'debug',
    file: process.env.LOG_FILE || 'logs/app.log',
  },

  encryption: {
    key: process.env.ENCRYPTION_KEY || 'default-32-char-encryption-key!',
  },
} as const;

export default config;
