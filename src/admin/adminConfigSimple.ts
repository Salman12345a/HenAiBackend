import AdminJS from 'adminjs';
import AdminJSFastify from '@adminjs/fastify';
import AdminJSMongoose from '@adminjs/mongoose';
import { FastifyInstance } from 'fastify';
import { Style } from '../models/Style';
import { config } from '../config/environment';

// Register the mongoose adapter
AdminJS.registerAdapter(AdminJSMongoose);

// Minimal AdminJS configuration
const adminOptions = {
  rootPath: '/admin',
  branding: {
    companyName: 'HenAi Admin Panel',
  },
  resources: [
    {
      resource: Style,
      options: {
        listProperties: ['title', 'category', 'isActive', 'createdAt'],
        showProperties: ['title', 'description', 'prompt', 'category', 'imageUrl', 'isActive', 'metadata', 'createdAt', 'updatedAt'],
        editProperties: ['title', 'description', 'prompt', 'category', 'isActive', 'sortOrder', 'metadata'],
        filterProperties: ['title', 'category', 'isActive'],
        properties: {
          category: {
            availableValues: [
              { value: 'objects', label: 'Objects 🎨' },
              { value: 'female', label: 'Female 👩' },
              { value: 'male', label: 'Male 👨' },
            ],
          },
          'metadata.difficulty': {
            availableValues: [
              { value: 'Easy', label: 'Easy' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Hard', label: 'Hard' },
            ],
          },
        },
      },
    },
  ],
};

// Create AdminJS instance
const admin = new AdminJS(adminOptions);

// Build and register AdminJS router
export async function buildAdminRouter(fastify: FastifyInstance) {
  await fastify.register(AdminJSFastify.buildRouter(admin), {
    authenticate: async () => {
      // Simple authentication - in production, use proper auth
      return {
        email: config.admin.email,
        title: 'HenAi Admin',
      };
    },
    cookieName: 'henai-admin-session',
    cookiePassword: 'henai-admin-secret-key-change-in-production',
  });

  console.log('✅ AdminJS registered at /admin');
}

export { admin };
