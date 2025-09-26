import AdminJS from 'adminjs';
import AdminJSFastify from '@adminjs/fastify';
import AdminJSMongoose from '@adminjs/mongoose';
import { FastifyInstance } from 'fastify';
import { Style } from '../models/Style';
import { config } from '../config/environment';

// Register the mongoose adapter
AdminJS.registerAdapter(AdminJSMongoose);

// Simplified AdminJS configuration for Node.js v21
const adminOptions = {
  rootPath: '/admin',
  branding: {
    companyName: 'HenAi Admin Panel',
    logo: false,
    softwareBrothers: false,
    theme: {
      colors: {
        primary100: '#4285f4',
        primary80: '#5a95f5',
        primary60: '#73a5f6',
        primary40: '#8cb5f7',
        primary20: '#a5c5f8',
        grey100: '#151515',
        grey80: '#333333',
        grey60: '#666666',
        grey40: '#999999',
        grey20: '#cccccc',
        filterBg: '#f8f9fa',
        accent: '#4285f4',
        hoverBg: '#f0f0f0',
      },
    },
  },
  resources: [
    {
      resource: Category,
      options: {
        navigation: {
          name: 'Content Management',
          icon: 'Category',
        },
        listProperties: ['id', 'displayName', 'name', 'icon', 'isActive', 'sortOrder', 'createdAt'],
        showProperties: ['id', 'name', 'displayName', 'icon', 'description', 'isActive', 'sortOrder', 'createdAt', 'updatedAt'],
        editProperties: ['name', 'displayName', 'icon', 'description', 'isActive', 'sortOrder'],
        filterProperties: ['name', 'displayName', 'isActive'],
        sort: {
          sortBy: 'sortOrder',
          direction: 'asc',
        },
        properties: {
          id: {
            isVisible: { list: true, show: true, edit: false, filter: false },
          },
          name: {
            type: 'string',
            isRequired: true,
            description: 'Internal category name (lowercase)',
          },
          displayName: {
            type: 'string',
            isRequired: true,
            description: 'Display name for users',
          },
          icon: {
            type: 'string',
            isRequired: true,
            description: 'Emoji or icon character',
          },
          description: {
            type: 'textarea',
            description: 'Optional category description',
          },
          isActive: {
            type: 'boolean',
            description: 'Whether category is active',
          },
          sortOrder: {
            type: 'number',
            description: 'Display order (lower numbers first)',
          },
          createdAt: {
            isVisible: { list: true, show: true, edit: false, filter: false },
          },
          updatedAt: {
            isVisible: { list: false, show: true, edit: false, filter: false },
          },
        },
        actions: {
          new: {
            before: async (request: any) => {
              if (request.payload) {
                // Generate UUID for new categories
                const { v4: uuidv4 } = await import('uuid');
                request.payload.id = uuidv4();
                
                // Ensure name is lowercase
                if (request.payload.name) {
                  request.payload.name = request.payload.name.toLowerCase();
                }
              }
              return request;
            },
          },
          edit: {
            before: async (request: any) => {
              if (request.payload && request.payload.name) {
                // Ensure name is lowercase
                request.payload.name = request.payload.name.toLowerCase();
              }
              return request;
            },
          },
        },
      },
    },
    {
      resource: Style,
      options: {
        navigation: {
          name: 'Content Management',
          icon: 'Palette',
        },
        listProperties: ['id', 'title', 'category', 'isActive', 'sortOrder', 'metadata.difficulty', 'createdAt'],
        showProperties: [
          'id', 'title', 'description', 'prompt', 'category', 'imageUrl', 
          'isActive', 'sortOrder', 'metadata', 'createdAt', 'updatedAt'
        ],
        editProperties: [
          'title', 'description', 'prompt', 'category', 'isActive', 'sortOrder', 'metadata'
        ],
        filterProperties: ['title', 'category', 'isActive', 'metadata.difficulty'],
        sort: {
          sortBy: 'category',
          direction: 'asc',
        },
        properties: {
          id: {
            isVisible: { list: true, show: true, edit: false, filter: false },
          },
          title: {
            type: 'string',
            isRequired: true,
            description: 'Style title/name',
          },
          description: {
            type: 'textarea',
            description: 'Optional style description',
          },
          prompt: {
            type: 'textarea',
            isRequired: true,
            description: 'AI generation prompt',
            props: {
              rows: 8,
            },
          },
          category: {
            type: 'string',
            isRequired: true,
            description: 'Category name (must exist)',
          },
          imageUrl: {
            type: 'string',
            description: 'GCP Cloud Storage image URL',
            components: {
              show: 'ImageShow',
            },
          },
          isActive: {
            type: 'boolean',
            description: 'Whether style is active',
          },
          sortOrder: {
            type: 'number',
            description: 'Display order within category',
          },
          'metadata.tags': {
            type: 'mixed',
            description: 'Tags array',
          },
          'metadata.difficulty': {
            type: 'string',
            availableValues: [
              { value: 'Easy', label: 'Easy' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Hard', label: 'Hard' },
            ],
          },
          'metadata.estimatedTime': {
            type: 'number',
            description: 'Estimated time in minutes',
          },
          createdAt: {
            isVisible: { list: true, show: true, edit: false, filter: false },
          },
          updatedAt: {
            isVisible: { list: false, show: true, edit: false, filter: false },
          },
        },
        actions: {
          new: {
            before: async (request: any) => {
              if (request.payload) {
                // Generate UUID for new styles
                const { v4: uuidv4 } = await import('uuid');
                request.payload.id = uuidv4();
                
                // Set default imageUrl if not provided
                if (!request.payload.imageUrl) {
                  request.payload.imageUrl = '';
                }
              }
              return request;
            },
          },
        },
      },
    },
  ],
  dashboard: {
    component: AdminJS.bundle('./dashboard'),
  },
  pages: {
    'Image Upload': {
      component: AdminJS.bundle('./imageUpload'),
    },
    'Bulk Operations': {
      component: AdminJS.bundle('./bulkOperations'),
    },
  },
};

// Create AdminJS instance
export const admin = new AdminJS(adminOptions);

// Build AdminJS router for Fastify
export const buildAdminRouter = async (fastify: any) => {
  await AdminJSFastify.buildRouter(admin, fastify, {
    authenticate: async (email: string, password: string) => {
      // Simple authentication (in production, use proper auth)
      if (email === config.admin.email && password === config.admin.password) {
        return { email, role: 'admin' };
      }
      return null;
    },
    cookiePassword: 'henai-admin-secret-key-change-in-production',
    cookieName: 'henai-admin-session',
  });
};
