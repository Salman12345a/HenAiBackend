import { fastify } from '../server';

describe('Health Check API', () => {
  beforeAll(async () => {
    await fastify.ready();
  });

  afterAll(async () => {
    await fastify.close();
  });

  it('should return healthy status', async () => {
    const response = await fastify.inject({
      method: 'GET',
      url: '/api/v1/health',
    });

    expect(response.statusCode).toBe(200);
    
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('healthy');
    expect(body.data.services).toBeDefined();
    expect(body.data.services.database).toBeDefined();
    expect(body.data.services.storage).toBeDefined();
  });

  it('should return API info', async () => {
    const response = await fastify.inject({
      method: 'GET',
      url: '/api/v1/info',
    });

    expect(response.statusCode).toBe(200);
    
    const body = JSON.parse(response.body);
    expect(body.success).toBe(true);
    expect(body.data.name).toBe('HenAi Backend API');
    expect(body.data.version).toBe('1.0.0');
    expect(body.data.endpoints).toBeDefined();
  });

  it('should return 404 for non-existent routes', async () => {
    const response = await fastify.inject({
      method: 'GET',
      url: '/api/v1/non-existent',
    });

    expect(response.statusCode).toBe(404);
    
    const body = JSON.parse(response.body);
    expect(body.success).toBe(false);
    expect(body.error.code).toBe('NOT_FOUND');
  });
});
