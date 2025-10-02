import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

interface Config {
  server: {
    port: number;
    host: string;
    nodeEnv: string;
    apiVersion: string;
  };
  mongodb: {
    uri: string;
    dbName: string;
  };
  gcp: {
    projectId: string;
    storageBucket: string;
    keyFilename?: string;
  };
  cors: {
    origin: string[];
  };
  // rateLimit: {
  //   max: number;
  //   windowMs: number;
  // };
  admin: {
    email: string;
    password: string;
  };
  logging: {
    level: string;
  };
}

const requiredEnvVars = [
  'MONGODB_URI',
  'GCP_PROJECT_ID',
  'GCP_STORAGE_BUCKET'
];

// Validate required environment variables
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingEnvVars);
  process.exit(1);
}

export const config: Config = {
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || '0.0.0.0',
    nodeEnv: process.env.NODE_ENV || 'development',
    apiVersion: process.env.API_VERSION || 'v1',
  },
  mongodb: {
    uri: process.env.MONGODB_URI!,
    dbName: process.env.MONGODB_DB_NAME || 'henai',
  },
  gcp: {
    projectId: process.env.GCP_PROJECT_ID!,
    storageBucket: process.env.GCP_STORAGE_BUCKET!,
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS || path.join(process.cwd(), 'gcp-service-account.json'),
  },
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || [
      'http://localhost:3000',
      'https://henai-backend-b4ruhfkf3a-el.a.run.app'
    ],
  },
  // rateLimit: {
  //   max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  //   windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '900000', 10), // 15 minutes
  // },
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@henai.com',
    password: process.env.ADMIN_PASSWORD || 'admin123',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

export const isDevelopment = config.server.nodeEnv === 'development';
export const isProduction = config.server.nodeEnv === 'production';
export const isTest = config.server.nodeEnv === 'test';

// Log configuration in development
if (isDevelopment) {
  console.log('🔧 Configuration loaded:', {
    ...config,
    admin: { ...config.admin, password: '***' }, // Hide password in logs
  });
}
