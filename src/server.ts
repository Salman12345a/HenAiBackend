import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import staticFiles from '@fastify/static';
import path from 'path';
import { config, isDevelopment } from './config/environment';
import { database } from './config/database';
import { errorHandler, notFoundHandler, requestLogger } from './middleware/errorHandler';
// import { rateLimiter } from './middleware/rateLimiter'; // Disabled
// import { categoryRoutes } from './routes/categories'; // Removed - using hardcoded categories
import { styleRoutes } from './routes/styles';
import { systemRoutes } from './routes/system';
// import { buildAdminRouter } from './admin/adminConfigSimple'; // Disabled due to Node.js v21 compatibility

// Create Fastify instance
const fastify = Fastify({
  logger: {
    level: config.logging.level,
    transport: isDevelopment ? {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    } : undefined,
  },
  trustProxy: true, // Important for Cloud Run
});

// Graceful shutdown handler
const gracefulShutdown = async (signal: string) => {
  console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);
  
  try {
    // Close Fastify server
    await fastify.close();
    console.log('✅ Fastify server closed');
    
    // Close database connection
    await database.disconnect();
    console.log('✅ Database connection closed');
    
    console.log('✅ Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during graceful shutdown:', error);
    process.exit(1);
  }
};

// Setup graceful shutdown
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Setup server
async function setupServer() {
  try {
    // Register CORS
    await fastify.register(cors, {
      origin: config.cors.origin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    });

    // Register multipart for file uploads
    await fastify.register(multipart, {
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    });

    // Register static files for admin panel
    await fastify.register(staticFiles, {
      root: path.join(__dirname, '../public/admin'),
      prefix: '/admin/',
    });

    // Admin panel route
    fastify.get('/admin', async (request, reply) => {
      return reply.redirect('/admin/');
    });

    // Register Swagger for API documentation
    await fastify.register(swagger, {
      openapi: {
        info: {
          title: 'HenAi Backend API',
          description: 'Backend API for HenAi mobile application - AI image generation styles management',
          version: '1.0.0',
          contact: {
            name: 'HenAi Support',
            email: 'support@henai.com',
          },
        },
        servers: [
          {
            url: isDevelopment ? `http://localhost:${config.server.port}` : 'https://your-production-url.com',
            description: isDevelopment ? 'Development server' : 'Production server',
          },
        ],
        tags: [
          { name: 'Categories', description: 'Category management endpoints' },
          { name: 'Styles', description: 'Style management endpoints' },
          { name: 'System', description: 'System and health endpoints' },
        ],
      },
    });

    // Register Swagger UI
    await fastify.register(swaggerUi, {
      routePrefix: '/docs',
      uiConfig: {
        docExpansion: 'list',
        deepLinking: false,
      },
      staticCSP: true,
      transformStaticCSP: (header) => header,
    });

    // Add request logging middleware
    if (isDevelopment) {
      fastify.addHook('preHandler', requestLogger);
    }

    // Rate limiting disabled
    // fastify.addHook('preHandler', rateLimiter.middleware());

    // Register API routes
    // Categories are now hardcoded - no category routes needed
    await fastify.register(styleRoutes, { prefix: `/api/${config.server.apiVersion}/styles` });
    await fastify.register(systemRoutes, { prefix: `/api/${config.server.apiVersion}` });

    // Register AdminJS - Disabled due to Node.js v21 compatibility
    // await buildAdminRouter(fastify);

    // Root endpoint
    fastify.get('/', async (request, reply) => {
      return {
        success: true,
        message: 'HenAi Backend API',
        version: '1.0.0',
        environment: config.server.nodeEnv,
        timestamp: new Date().toISOString(),
        endpoints: {
          api: `/api/${config.server.apiVersion}`,
          docs: '/docs',
          admin: '/admin/', // HTML Admin Panel
          health: `/api/${config.server.apiVersion}/health`,
        },
      };
    });

    // Set error handlers
    fastify.setErrorHandler(errorHandler);
    fastify.setNotFoundHandler(notFoundHandler);

    console.log('✅ Server setup completed');
  } catch (error) {
    console.error('❌ Error setting up server:', error);
    throw error;
  }
}

// Start server
async function startServer() {
  try {
    console.log('🚀 Starting HenAi Backend Server...');
    
    // Connect to database
    await database.connect();
    
    // Setup server
    await setupServer();
    
    // Start listening
    await fastify.listen({
      port: config.server.port,
      host: config.server.host,
    });

    console.log(`
🎉 HenAi Backend Server is running!

📍 Server: http://${config.server.host}:${config.server.port}
📚 API Docs: http://${config.server.host}:${config.server.port}/docs
🔧 Admin Panel: http://${config.server.host}:${config.server.port}/admin
💚 Health Check: http://${config.server.host}:${config.server.port}/api/${config.server.apiVersion}/health

Environment: ${config.server.nodeEnv}
Database: ${config.mongodb.dbName}
GCP Bucket: ${config.gcp.storageBucket}
    `);

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
if (require.main === module) {
  startServer();
}

export { fastify };
