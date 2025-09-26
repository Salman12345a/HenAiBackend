import { FastifyInstance } from 'fastify';
import { CategoryController } from '../controllers/CategoryController';

export async function categoryRoutes(fastify: FastifyInstance) {
  // Get all categories
  fastify.get('/', CategoryController.getCategories);

  // Get category by ID
  fastify.get('/:id', CategoryController.getCategoryById);

  // Create new category
  fastify.post('/', CategoryController.createCategory);

  // Update category
  fastify.put('/:id', CategoryController.updateCategory);

  // Delete category
  fastify.delete('/:id', CategoryController.deleteCategory);

  // Get category statistics
  fastify.get('/stats/overview', CategoryController.getCategoryStats);
}
