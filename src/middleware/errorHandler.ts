import { FastifyRequest, FastifyReply, FastifyError } from 'fastify';
import { config, isDevelopment } from '../config/environment';

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
  validation?: any[];
}

export class CustomError extends Error implements ApiError {
  public statusCode: number;
  public code: string;

  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_ERROR') {
    super(message);
    this.name = 'CustomError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function errorHandler(error: FastifyError, request: FastifyRequest, reply: FastifyReply) {
  // Log error details
  console.error('API Error:', {
    message: error.message,
    code: error.code,
    statusCode: error.statusCode,
    url: request.url,
    method: request.method,
    ip: request.ip,
    userAgent: request.headers['user-agent'],
    timestamp: new Date().toISOString(),
    stack: isDevelopment ? error.stack : undefined,
  });

  // Default error response
  let statusCode = 500;
  let errorCode = 'INTERNAL_ERROR';
  let message = 'Internal server error';
  let details: any = undefined;

  // Handle different error types
  if (error.statusCode) {
    statusCode = error.statusCode;
  }

  if (error.code) {
    errorCode = error.code;
  }

  // Fastify validation errors
  if (error.validation) {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = 'Request validation failed';
    details = error.validation;
  }

  // MongoDB/Mongoose errors
  if (error.name === 'MongoError' || error.name === 'MongooseError') {
    statusCode = 500;
    errorCode = 'DATABASE_ERROR';
    message = 'Database operation failed';
    
    // Handle specific MongoDB errors
    if ((error as any).code === 11000) {
      statusCode = 409;
      errorCode = 'DUPLICATE_KEY_ERROR';
      message = 'Resource already exists';
    }
  }

  // Cast errors (invalid ObjectId, etc.)
  if (error.name === 'CastError') {
    statusCode = 400;
    errorCode = 'INVALID_ID_FORMAT';
    message = 'Invalid ID format';
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    errorCode = 'INVALID_TOKEN';
    message = 'Invalid authentication token';
  }

  if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    errorCode = 'TOKEN_EXPIRED';
    message = 'Authentication token expired';
  }

  // File upload errors
  if (error.code === 'FST_FILES_LIMIT' || error.code === 'FST_FILE_SIZE_LIMIT') {
    statusCode = 413;
    errorCode = 'FILE_TOO_LARGE';
    message = 'File size exceeds limit';
  }

  // Custom errors
  if (error instanceof CustomError) {
    statusCode = error.statusCode;
    errorCode = error.code;
    message = error.message;
  }

  // Don't expose internal error details in production
  if (!isDevelopment && statusCode === 500) {
    message = 'Internal server error';
    details = undefined;
  }

  // Send error response
  reply.status(statusCode).send({
    success: false,
    error: {
      code: errorCode,
      message: message,
      ...(details && { details }),
      ...(isDevelopment && error.stack && { stack: error.stack }),
    },
    timestamp: new Date().toISOString(),
  });
}

// Not found handler
export function notFoundHandler(request: FastifyRequest, reply: FastifyReply) {
  reply.status(404).send({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${request.method} ${request.url} not found`,
    },
    timestamp: new Date().toISOString(),
  });
}

// Request logger middleware
export async function requestLogger(request: FastifyRequest, reply: FastifyReply) {
  const start = Date.now();

  // Use reply.raw.on instead of reply.addHook
  reply.raw.on('finish', () => {
    const duration = Date.now() - start;
    
    console.log({
      method: request.method,
      url: request.url,
      statusCode: reply.statusCode,
      duration: `${duration}ms`,
      ip: request.ip,
      userAgent: request.headers['user-agent'],
      timestamp: new Date().toISOString(),
    });
  });
}
