import { FastifyRequest, FastifyReply } from 'fastify';
import { Category, ICategory } from '../models/Category';
import { v4 as uuidv4 } from 'uuid';
import Joi from 'joi';

// Validation schemas
const createCategorySchema = Joi.object({
  name: Joi.string().required().min(1).max(50).trim(),
  displayName: Joi.string().required().min(1).max(100).trim(),
  icon: Joi.string().required().min(1).max(10),
  description: Joi.string().optional().max(500).trim(),
  isActive: Joi.boolean().optional().default(true),
  sortOrder: Joi.number().optional().min(0),
});

const updateCategorySchema = Joi.object({
  name: Joi.string().optional().min(1).max(50).trim(),
  displayName: Joi.string().optional().min(1).max(100).trim(),
  icon: Joi.string().optional().min(1).max(10),
  description: Joi.string().optional().max(500).trim().allow(''),
  isActive: Joi.boolean().optional(),
  sortOrder: Joi.number().optional().min(0),
});

export class CategoryController {
  /**
   * Get all categories
   */
  static async getCategories(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { active } = request.query as { active?: string };
      
      let categories: ICategory[];
      
      if (active === 'true') {
        categories = await Category.find({ isActive: true }).sort({ sortOrder: 1 });
      } else {
        categories = await Category.find().sort({ sortOrder: 1 });
      }

      return reply.status(200).send({
        success: true,
        data: categories,
        count: categories.length,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error fetching categories:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'FETCH_CATEGORIES_ERROR',
          message: 'Failed to fetch categories',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get category by ID
   */
  static async getCategoryById(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      const category = await Category.findOne({ id });

      if (!category) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'CATEGORY_NOT_FOUND',
            message: `Category with ID '${id}' not found`,
          },
          timestamp: new Date().toISOString(),
        });
      }

      return reply.status(200).send({
        success: true,
        data: category,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error fetching category:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'FETCH_CATEGORY_ERROR',
          message: 'Failed to fetch category',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Create new category
   */
  static async createCategory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { error, value } = createCategorySchema.validate(request.body);

      if (error) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid category data',
            details: error.details,
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Check if category with same name already exists
      const existingCategory = await Category.findOne({ name: value.name.toLowerCase() });
      if (existingCategory) {
        return reply.status(409).send({
          success: false,
          error: {
            code: 'CATEGORY_EXISTS',
            message: `Category with name '${value.name}' already exists`,
          },
          timestamp: new Date().toISOString(),
        });
      }

      const categoryData = {
        ...value,
        id: uuidv4(),
        name: value.name.toLowerCase(),
      };

      const category = new Category(categoryData);
      await category.save();

      return reply.status(201).send({
        success: true,
        data: category,
        message: 'Category created successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error creating category:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'CREATE_CATEGORY_ERROR',
          message: 'Failed to create category',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Update category
   */
  static async updateCategory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const { error, value } = updateCategorySchema.validate(request.body);

      if (error) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid category data',
            details: error.details,
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Check if category exists
      const category = await Category.findOne({ id });
      if (!category) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'CATEGORY_NOT_FOUND',
            message: `Category with ID '${id}' not found`,
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Check if new name conflicts with existing category
      if (value.name && value.name.toLowerCase() !== category.name) {
        const existingCategory = await Category.findOne({ name: value.name.toLowerCase() });
        if (existingCategory) {
          return reply.status(409).send({
            success: false,
            error: {
              code: 'CATEGORY_EXISTS',
              message: `Category with name '${value.name}' already exists`,
            },
            timestamp: new Date().toISOString(),
          });
        }
        value.name = value.name.toLowerCase();
      }

      // Update category
      Object.assign(category, value);
      await category.save();

      return reply.status(200).send({
        success: true,
        data: category,
        message: 'Category updated successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error updating category:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'UPDATE_CATEGORY_ERROR',
          message: 'Failed to update category',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Delete category
   */
  static async deleteCategory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      const category = await Category.findOne({ id });
      if (!category) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'CATEGORY_NOT_FOUND',
            message: `Category with ID '${id}' not found`,
          },
          timestamp: new Date().toISOString(),
        });
      }

      // TODO: Check if category has associated styles and handle accordingly
      // For now, we'll allow deletion

      await Category.deleteOne({ id });

      return reply.status(200).send({
        success: true,
        message: 'Category deleted successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error deleting category:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'DELETE_CATEGORY_ERROR',
          message: 'Failed to delete category',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get category statistics
   */
  static async getCategoryStats(request: FastifyRequest, reply: FastifyReply) {
    try {
      const totalCategories = await Category.countDocuments();
      const activeCategories = await Category.countDocuments({ isActive: true });
      const inactiveCategories = totalCategories - activeCategories;

      const categories = await Category.find().sort({ sortOrder: 1 });

      return reply.status(200).send({
        success: true,
        data: {
          total: totalCategories,
          active: activeCategories,
          inactive: inactiveCategories,
          categories: categories.map(cat => ({
            id: cat.id,
            name: cat.name,
            displayName: cat.displayName,
            isActive: cat.isActive,
            sortOrder: cat.sortOrder,
          })),
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error fetching category stats:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'FETCH_STATS_ERROR',
          message: 'Failed to fetch category statistics',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }
}
