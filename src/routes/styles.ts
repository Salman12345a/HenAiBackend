import { FastifyInstance } from 'fastify';
import { StyleController } from '../controllers/StyleController';

export async function styleRoutes(fastify: FastifyInstance) {
  // Get hardcoded categories
  fastify.get('/categories', StyleController.getCategories);

  // Get all styles with pagination and filtering
  fastify.get('/', StyleController.getStyles);

  // Search styles
  fastify.get('/search', StyleController.searchStyles);

  // Get styles by category
  fastify.get('/category/:categoryId', StyleController.getStylesByCategory);

  // Get style by ID
  fastify.get('/:id', StyleController.getStyleById);

  // Create new style
  fastify.post('/', StyleController.createStyle);

  // Update style
  fastify.put('/:id', StyleController.updateStyle);

  // Delete style
  fastify.delete('/:id', StyleController.deleteStyle);

  // Upload image for style
  fastify.post('/:id/image', StyleController.uploadStyleImage);
}
