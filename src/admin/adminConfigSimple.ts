// AdminJS configuration - temporarily disabled due to missing packages
import { FastifyInstance } from 'fastify';

// Placeholder simple admin setup function
export async function buildAdminRouter(app: FastifyInstance) {
  // AdminJS setup will be implemented once packages are properly installed
  console.log('Simple admin panel setup - temporarily disabled');
  
  // Simple admin route for now
  app.get('/admin/simple', async (request, reply) => {
    return { message: 'Simple admin panel - coming soon' };
  });
}
