import { database } from '../config/database';

// Test environment setup
beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/henai-test';
  
  // Connect to test database
  await database.connect();
});

afterAll(async () => {
  // Clean up and disconnect
  await database.disconnect();
});

// Global test utilities
(global as any).testUtils = {
  // Add any global test utilities here
};
