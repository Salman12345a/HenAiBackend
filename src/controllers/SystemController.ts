import { FastifyRequest, FastifyReply } from 'fastify';
import { Style } from '../models/Style';
import { CategoryService } from '../services/CategoryService';
import { database } from '../config/database';
import { storageService } from '../services/StorageService';
import { config } from '../config/environment';

export class SystemController {
  /**
   * Health check endpoint
   */
  static async healthCheck(request: FastifyRequest, reply: FastifyReply) {
    try {
      const checks = await Promise.allSettled([
        database.healthCheck(),
        storageService.healthCheck(),
      ]);

      const dbHealth = checks[0].status === 'fulfilled' ? checks[0].value : { status: 'error', message: 'Database check failed' };
      const storageHealth = checks[1].status === 'fulfilled' ? checks[1].value : { status: 'error', message: 'Storage check failed' };

      const overallStatus = dbHealth.status === 'healthy' && (storageHealth.status === 'healthy' || storageHealth.status === 'warning') ? 'healthy' : 'unhealthy';

      const healthData = {
        status: overallStatus,
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        environment: config.server.nodeEnv,
        services: {
          database: dbHealth,
          storage: storageHealth,
        },
        uptime: process.uptime(),
        memory: {
          used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
          total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        },
      };

      const statusCode = overallStatus === 'healthy' ? 200 : 503;

      return reply.status(statusCode).send({
        success: overallStatus === 'healthy',
        data: healthData,
      });
    } catch (error) {
      console.error('Health check error:', error);
      return reply.status(503).send({
        success: false,
        data: {
          status: 'error',
          message: 'Health check failed',
          timestamp: new Date().toISOString(),
          error: error,
        },
      });
    }
  }

  /**
   * Get system statistics
   */
  static async getStats(request: FastifyRequest, reply: FastifyReply) {
    try {
      const [
        totalStyles,
        activeStyles,
        stylesByCategory,
        stylesByDifficulty,
        categoriesWithCounts,
      ] = await Promise.all([
        Style.countDocuments(),
        Style.countDocuments({ isActive: true }),
        Style.aggregate([
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { count: -1 } }
        ]),
        Style.aggregate([
          { $group: { _id: '$metadata.difficulty', count: { $sum: 1 } } },
          { $sort: { count: -1 } }
        ]),
        CategoryService.getCategoriesWithStyleCounts(),
      ]);

      const stats = {
        styles: {
          total: totalStyles,
          active: activeStyles,
          inactive: totalStyles - activeStyles,
          byCategory: stylesByCategory,
          byDifficulty: stylesByDifficulty,
        },
        categories: {
          total: categoriesWithCounts.length,
          active: categoriesWithCounts.filter(cat => cat.isActive).length,
          inactive: 0, // All hardcoded categories are active
          details: categoriesWithCounts,
        },
        system: {
          uptime: process.uptime(),
          memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
          },
          nodeVersion: process.version,
          environment: config.server.nodeEnv,
        },
      };

      return reply.status(200).send({
        success: true,
        data: stats,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error fetching system stats:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'FETCH_STATS_ERROR',
          message: 'Failed to fetch system statistics',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Reset system data (development only)
   */
  static async resetData(request: FastifyRequest, reply: FastifyReply) {
    try {
      if (config.server.nodeEnv === 'production') {
        return reply.status(403).send({
          success: false,
          error: {
            code: 'OPERATION_NOT_ALLOWED',
            message: 'Data reset is not allowed in production environment',
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Delete all styles (categories are hardcoded)
      await Style.deleteMany({});

      return reply.status(200).send({
        success: true,
        message: 'System data reset successfully',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error resetting system data:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'RESET_DATA_ERROR',
          message: 'Failed to reset system data',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get API information
   */
  static async getApiInfo(request: FastifyRequest, reply: FastifyReply) {
    try {
      const apiInfo = {
        name: 'HenAi Backend API',
        version: '1.0.0',
        description: 'Backend API for HenAi mobile application - AI image generation styles management',
        environment: config.server.nodeEnv,
        apiVersion: config.server.apiVersion,
        endpoints: {
          categories: '/api/v1/categories',
          styles: '/api/v1/styles',
          health: '/api/v1/health',
          stats: '/api/v1/stats',
          docs: '/docs',
          admin: '/admin',
        },
        features: [
          'Dynamic style management',
          'Category organization',
          'Image upload to GCP Cloud Storage',
          'Full-text search',
          'Bulk operations',
          'AdminJS interface',
          'RESTful API',
          'MongoDB integration',
        ],
        contact: {
          email: 'support@henai.com',
          documentation: '/docs',
        },
      };

      return reply.status(200).send({
        success: true,
        data: apiInfo,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error fetching API info:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'FETCH_API_INFO_ERROR',
          message: 'Failed to fetch API information',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Bulk export data
   */
  static async exportData(request: FastifyRequest, reply: FastifyReply) {
    try {
      const [categories, styles] = await Promise.all([
        CategoryService.getCategoriesWithStyleCounts(),
        Style.find().sort({ category: 1, sortOrder: 1 }),
      ]);

      const exportData = {
        exportedAt: new Date().toISOString(),
        version: '1.0.0',
        categories: categories.map((cat: any) => ({
          id: cat.id,
          name: cat.name,
          displayName: cat.displayName,
          icon: cat.icon,
          description: cat.description,
          isActive: cat.isActive,
          sortOrder: cat.sortOrder,
          styleCount: cat.styleCount,
        })),
        styles: styles.map((style: any) => ({
          id: style.id,
          title: style.title,
          description: style.description,
          prompt: style.prompt,
          category: style.category,
          imageUrl: style.imageUrl,
          isActive: style.isActive,
          sortOrder: style.sortOrder,
          metadata: style.metadata,
        })),
        counts: {
          categories: categories.length,
          styles: styles.length,
        },
      };

      reply.header('Content-Type', 'application/json');
      reply.header('Content-Disposition', `attachment; filename="henai-export-${Date.now()}.json"`);

      return reply.status(200).send(exportData);
    } catch (error) {
      console.error('Error exporting data:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'EXPORT_DATA_ERROR',
          message: 'Failed to export data',
          details: error,
        },
        timestamp: new Date().toISOString(),
      });
    }
  }
}
