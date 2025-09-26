import { FastifyRequest, FastifyReply } from 'fastify';
import { config } from '../config/environment';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

class RateLimiter {
  private store: RateLimitStore = {};
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number = config.rateLimit.max, windowMs: number = config.rateLimit.windowMs) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;

    // Clean up expired entries every 5 minutes
    setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }

  private getClientId(request: FastifyRequest): string {
    // Use IP address as client identifier
    return request.ip || 'unknown';
  }

  private cleanup(): void {
    const now = Date.now();
    Object.keys(this.store).forEach(key => {
      if (this.store[key].resetTime < now) {
        delete this.store[key];
      }
    });
  }

  public middleware() {
    return async (request: FastifyRequest, reply: FastifyReply) => {
      const clientId = this.getClientId(request);
      const now = Date.now();

      // Initialize or get existing record
      if (!this.store[clientId] || this.store[clientId].resetTime < now) {
        this.store[clientId] = {
          count: 0,
          resetTime: now + this.windowMs,
        };
      }

      const record = this.store[clientId];

      // Check if limit exceeded
      if (record.count >= this.maxRequests) {
        const resetTime = new Date(record.resetTime).toISOString();
        
        reply.header('X-RateLimit-Limit', this.maxRequests);
        reply.header('X-RateLimit-Remaining', 0);
        reply.header('X-RateLimit-Reset', resetTime);

        return reply.status(429).send({
          success: false,
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many requests, please try again later',
            retryAfter: Math.ceil((record.resetTime - now) / 1000),
          },
          timestamp: new Date().toISOString(),
        });
      }

      // Increment counter
      record.count++;

      // Set rate limit headers
      reply.header('X-RateLimit-Limit', this.maxRequests);
      reply.header('X-RateLimit-Remaining', Math.max(0, this.maxRequests - record.count));
      reply.header('X-RateLimit-Reset', new Date(record.resetTime).toISOString());
    };
  }

  public getStats(): { totalClients: number; activeRequests: number } {
    const now = Date.now();
    let activeRequests = 0;
    
    Object.values(this.store).forEach(record => {
      if (record.resetTime > now) {
        activeRequests += record.count;
      }
    });

    return {
      totalClients: Object.keys(this.store).length,
      activeRequests,
    };
  }
}

export const rateLimiter = new RateLimiter();
