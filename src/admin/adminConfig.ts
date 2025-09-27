// AdminJS configuration - temporarily disabled due to missing packages
import { FastifyInstance } from 'fastify';

// Placeholder admin setup function
export async function setupAdmin(app: FastifyInstance) {
  // AdminJS setup will be implemented once packages are properly installed
  console.log('Admin panel setup - temporarily disabled');
  
  // Simple admin route for now
  app.get('/admin', async (request, reply) => {
    return { message: 'Admin panel - coming soon' };
  });
}
