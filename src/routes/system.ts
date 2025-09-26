import { FastifyInstance } from 'fastify';
import { SystemController } from '../controllers/SystemController';

export async function systemRoutes(fastify: FastifyInstance) {
  // Health check
  fastify.get('/health', SystemController.healthCheck);

  // System statistics
  fastify.get('/stats', SystemController.getStats);

  // API information
  fastify.get('/info', SystemController.getApiInfo);

  // Export data
  fastify.get('/export', SystemController.exportData);

  // Reset data (development only)
  fastify.post('/reset', SystemController.resetData);
}
