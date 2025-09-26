import { FastifyRequest, FastifyReply } from 'fastify';
import { Style, IStyle } from '../models/Style';
import { CategoryService } from '../services/CategoryService';
import { storageService } from '../services/StorageService';
import { v4 as uuidv4 } from 'uuid';
import Joi from 'joi';

// Validation schemas - Simplified for essential fields only
const createStyleSchema = Joi.object({
  title: Joi.string().required().min(1).max(200).trim(),
  description: Joi.string().optional().max(1000).trim().allow('').default(''),
  prompt: Joi.string().required().min(1).max(5000).trim(),
  category: Joi.string().required().min(1).max(50).trim(),
  isActive: Joi.boolean().optional().default(true),
  sortOrder: Joi.number().optional().min(0).default(1),
  metadata: Joi.object({
    tags: Joi.array().items(Joi.string().max(50)).optional().default([]),
    difficulty: Joi.string().valid('Easy', 'Medium', 'Hard').optional().default('Medium'),
    estimatedTime: Joi.number().min(1).max(120).optional().default(15),
  }).optional().default({}),
});

const updateStyleSchema = Joi.object({
  title: Joi.string().optional().min(1).max(200).trim(),
  description: Joi.string().optional().max(1000).trim().allow(''),
  prompt: Joi.string().optional().min(1).max(5000).trim(),
  category: Joi.string().optional().min(1).max(50).trim(),
  isActive: Joi.boolean().optional(),
  sortOrder: Joi.number().optional().min(0),
  metadata: Joi.object({
    tags: Joi.array().items(Joi.string().max(50)).optional(),
    difficulty: Joi.string().valid('Easy', 'Medium', 'Hard').optional(),
    estimatedTime: Joi.number().min(1).max(120).optional(),
  }).optional(),
});

export class StyleController {
  /**
   * Get all hardcoded categories
   */
  static async getCategories(request: FastifyRequest, reply: FastifyReply) {
    try {
      // Get basic categories first
      const basicCategories = CategoryService.getAllCategories();
      
      // Add style counts manually
      const categoriesWithCounts = await Promise.all(
        basicCategories.map(async (category) => {
          try {
            const styleCount = await Style.countDocuments({ 
              category: category.name,
              isActive: true 
            });
            
            return {
              ...category,
              styleCount,
            };
          } catch (error) {
            console.error(`Error counting styles for category ${category.name}:`, error);
            return {
              ...category,
              styleCount: 0,
            };
          }
        })
      );

      return reply.status(200).send({
        success: true,
        data: categoriesWithCounts,
        count: categoriesWithCounts.length,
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
   * Get all styles with pagination and filtering
   */
  static async getStyles(request: FastifyRequest, reply: FastifyReply) {
    try {
      const {
        page = 1,
        limit = 20,
        category,
        active,
        difficulty,
        search
      } = request.query as {
        page?: number;
        limit?: number;
        category?: string;
        active?: string;
        difficulty?: string;
        search?: string;
      };

      // Build query
      const query: any = {};
      
      if (active === 'true') {
        query.isActive = true;
      } else if (active === 'false') {
        query.isActive = false;
      }

      if (category) {
        query.category = category.toLowerCase();
      }

      if (difficulty) {
        query['metadata.difficulty'] = difficulty;
      }

      // Handle search
      let styles: IStyle[];
      let total: number;

      if (search) {
        // Text search
        styles = await Style.find({
          ...query,
          $text: { $search: search }
        }, {
          score: { $meta: 'textScore' }
        })
        .sort({ score: { $meta: 'textScore' }, sortOrder: 1 })
        .limit(Number(limit))
        .skip((Number(page) - 1) * Number(limit));

        total = await Style.countDocuments({
          ...query,
          $text: { $search: search }
        });
      } else {
        // Regular query
        styles = await Style.find(query)
          .sort({ category: 1, sortOrder: 1 })
          .limit(Number(limit))
          .skip((Number(page) - 1) * Number(limit));

        total = await Style.countDocuments(query);
      }

      const totalPages = Math.ceil(total / Number(limit));

      return reply.status(200).send({
        success: true,
        data: styles,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages,
          hasNext: Number(page) < totalPages,
          hasPrev: Number(page) > 1,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error fetching styles:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'FETCH_STYLES_ERROR',
          message: 'Failed to fetch styles',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get style by ID
   */
  static async getStyleById(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      const style = await Style.findOne({ id });

      if (!style) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'STYLE_NOT_FOUND',
            message: `Style with ID '${id}' not found`,
          },
          timestamp: new Date().toISOString(),
        });
      }

      return reply.status(200).send({
        success: true,
        data: style,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error fetching style:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'FETCH_STYLE_ERROR',
          message: 'Failed to fetch style',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get styles by category
   */
  static async getStylesByCategory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { categoryId } = request.params as { categoryId: string };
      const { active = 'true' } = request.query as { active?: string };

      // Verify category exists in hardcoded categories
      const category = CategoryService.getCategoryById(categoryId);
      if (!category) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'CATEGORY_NOT_FOUND',
            message: `Category with ID '${categoryId}' not found`,
          },
          timestamp: new Date().toISOString(),
        });
      }

      const query: any = { category: category.name };
      if (active === 'true') {
        query.isActive = true;
      }

      const styles = await Style.find(query).sort({ sortOrder: 1 });

      return reply.status(200).send({
        success: true,
        data: styles,
        category: {
          id: category.id,
          name: category.name,
          displayName: category.displayName,
        },
        count: styles.length,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error fetching styles by category:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'FETCH_CATEGORY_STYLES_ERROR',
          message: 'Failed to fetch styles by category',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Create new style with optional image upload
   */
  static async createStyle(request: FastifyRequest, reply: FastifyReply) {
    try {
      let styleData: any = {};
      let imageFile: any = null;

      // Check if request is multipart (with file upload)
      if (request.isMultipart()) {
        const parts = request.parts();
        
        for await (const part of parts) {
          if (part.type === 'file' && part.fieldname === 'image') {
            // Handle image file
            imageFile = {
              buffer: await part.toBuffer(),
              filename: part.filename,
              mimetype: part.mimetype,
            };
          } else if (part.type === 'field') {
            // Handle form fields
            const fieldName = part.fieldname;
            let fieldValue: any = part.value;
            
            // Parse JSON fields
            if (fieldName === 'metadata' && typeof fieldValue === 'string') {
              try {
                fieldValue = JSON.parse(fieldValue);
              } catch (e) {
                // Keep as string if not valid JSON
              }
            }
            
            // Convert boolean strings
            if (fieldValue === 'true') fieldValue = true;
            if (fieldValue === 'false') fieldValue = false;
            
            // Convert number strings
            if (fieldName === 'sortOrder' && !isNaN(Number(fieldValue))) {
              fieldValue = Number(fieldValue);
            }
            
            styleData[fieldName] = fieldValue;
          }
        }
      } else {
        // Handle regular JSON request
        styleData = request.body as any;
      }

      // Check if image is required and missing
      if (!imageFile) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'IMAGE_REQUIRED',
            message: 'Image file is required for style creation',
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Validate the style data
      const { error, value } = createStyleSchema.validate(styleData);

      if (error) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid style data',
            details: error.details,
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Verify category exists in hardcoded categories
      if (!CategoryService.isValidCategory(value.category)) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'INVALID_CATEGORY',
            message: `Category '${value.category}' does not exist. Valid categories: ${CategoryService.getCategoryNames().join(', ')}`,
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Create style data with defaults
      const finalStyleData = {
        id: uuidv4(),
        title: value.title,
        description: value.description || '', // Optional, defaults to empty
        prompt: value.prompt,
        category: value.category.toLowerCase(),
        imageUrl: '', // Will be set after image upload
        isActive: value.isActive !== undefined ? value.isActive : true, // Default to true
        sortOrder: value.sortOrder || 1, // Default to 1
        metadata: {
          tags: (value.metadata?.tags && Array.isArray(value.metadata.tags)) ? value.metadata.tags : [],
          difficulty: value.metadata?.difficulty || 'Medium', // Default to Medium
          estimatedTime: value.metadata?.estimatedTime || 15, // Default to 15 minutes
        },
      };

      // Upload image if provided (optional - won't fail style creation)
      let imageUploadSuccess = false;
      if (imageFile) {
        try {
          const uploadResult = await storageService.uploadFile(
            imageFile.buffer,
            imageFile.filename,
            'styles',
            {
              width: 512,
              height: 512,
              quality: 85,
              format: 'jpeg',
            }
          );
          finalStyleData.imageUrl = uploadResult.url;
          imageUploadSuccess = true;
        } catch (uploadError) {
          console.warn('Image upload failed, continuing without image:', uploadError);
          // Continue with style creation without image
          finalStyleData.imageUrl = '';
        }
      }

      // Create and save style
      const style = new Style(finalStyleData);
      await style.save();

      // Determine success message based on image upload
      let message = 'Style created successfully';
      if (imageFile) {
        message = imageUploadSuccess 
          ? 'Style created successfully with image' 
          : 'Style created successfully (image upload failed - GCP not configured)';
      }

      return reply.status(201).send({
        success: true,
        data: style,
        message,
        imageUploadSuccess: imageFile ? imageUploadSuccess : null,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error creating style:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'CREATE_STYLE_ERROR',
          message: 'Failed to create style',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Update style
   */
  static async updateStyle(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const { error, value } = updateStyleSchema.validate(request.body);

      if (error) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid style data',
            details: error.details,
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Try to find by custom id first, then by MongoDB _id
      let style = await Style.findOne({ id });
      if (!style) {
        // Try finding by MongoDB _id if custom id fails
        try {
          style = await Style.findById(id);
        } catch (error) {
          // Invalid ObjectId format
        }
      }
      
      if (!style) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'STYLE_NOT_FOUND',
            message: `Style with ID '${id}' not found`,
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Verify category exists if category is being updated
      if (value.category) {
        if (!CategoryService.isValidCategory(value.category)) {
          return reply.status(400).send({
            success: false,
            error: {
              code: 'INVALID_CATEGORY',
              message: `Category '${value.category}' does not exist. Valid categories: ${CategoryService.getCategoryNames().join(', ')}`,
            },
            timestamp: new Date().toISOString(),
          });
        }
        value.category = value.category.toLowerCase();
      }

      Object.assign(style, value);
      await style.save();

      return reply.status(200).send({
        success: true,
        data: style,
        message: 'Style updated successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error updating style:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'UPDATE_STYLE_ERROR',
          message: 'Failed to update style',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Delete style
   */
  static async deleteStyle(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      // Try to find by custom id first, then by MongoDB _id
      let style = await Style.findOne({ id });
      if (!style) {
        // Try finding by MongoDB _id if custom id fails
        try {
          style = await Style.findById(id);
        } catch (error) {
          // Invalid ObjectId format
        }
      }
      
      if (!style) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'STYLE_NOT_FOUND',
            message: `Style with ID '${id}' not found`,
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Delete associated image from GCS if exists
      if (style.imageUrl) {
        try {
          const urlParts = style.imageUrl.split('/');
          const filename = urlParts[urlParts.length - 1];
          await storageService.deleteFile(`styles/${filename}`);
        } catch (imageError) {
          console.warn('Failed to delete image from GCS:', imageError);
          // Continue with style deletion even if image deletion fails
        }
      }

      await Style.deleteOne({ _id: style._id });

      return reply.status(200).send({
        success: true,
        message: 'Style deleted successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error deleting style:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'DELETE_STYLE_ERROR',
          message: 'Failed to delete style',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Upload image for style
   */
  static async uploadStyleImage(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };

      const style = await Style.findOne({ id });
      if (!style) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'STYLE_NOT_FOUND',
            message: `Style with ID '${id}' not found`,
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Handle file upload
      const data = await request.file();
      if (!data) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'NO_FILE_UPLOADED',
            message: 'No file was uploaded',
          },
          timestamp: new Date().toISOString(),
        });
      }

      const buffer = await data.toBuffer();
      
      // Upload to GCS with image processing
      const uploadResult = await storageService.uploadFile(
        buffer,
        data.filename,
        'styles',
        { width: 800, height: 800, quality: 90 }
      );

      // Delete old image if exists
      if (style.imageUrl) {
        try {
          const urlParts = style.imageUrl.split('/');
          const oldFilename = urlParts[urlParts.length - 1];
          await storageService.deleteFile(`styles/${oldFilename}`);
        } catch (deleteError) {
          console.warn('Failed to delete old image:', deleteError);
        }
      }

      // Update style with new image URL
      style.imageUrl = uploadResult.url;
      await style.save();

      return reply.status(200).send({
        success: true,
        data: {
          style,
          upload: uploadResult,
        },
        message: 'Image uploaded successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error uploading style image:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'UPLOAD_IMAGE_ERROR',
          message: 'Failed to upload image',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Search styles
   */
  static async searchStyles(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { q: query, limit = 20 } = request.query as { q?: string; limit?: number };

      if (!query || query.trim().length === 0) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'MISSING_QUERY',
            message: 'Search query is required',
          },
          timestamp: new Date().toISOString(),
        });
      }

      const styles = await Style.find({
        isActive: true,
        $text: { $search: query }
      }, {
        score: { $meta: 'textScore' }
      })
      .sort({ score: { $meta: 'textScore' }, sortOrder: 1 })
      .limit(Number(limit));

      return reply.status(200).send({
        success: true,
        data: styles,
        query: query,
        count: styles.length,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error searching styles:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'SEARCH_STYLES_ERROR',
          message: 'Failed to search styles',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }
}
