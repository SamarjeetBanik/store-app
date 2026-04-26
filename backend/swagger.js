const swaggerJsdoc = require('swagger-jsdoc');

// This file defines the top-level OpenAPI specification and tells swagger-jsdoc
// where to find the JSDoc comment blocks that describe each individual route.
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Store App API',
      version: '1.0.0',
      description:
        'REST API for the Store App. Provides authentication and product management endpoints. ' +
        'Login first via /api/auth/login to obtain a Bearer token, then click "Authorize" above to use protected routes.'
    },
    servers: [
      { url: 'http://localhost:5000', description: 'Local development server' }
    ],
    // Defines the "BearerAuth" security scheme so every protected route
    // shows a padlock icon and an "Authorize" button in the UI.
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Paste the token returned by POST /api/auth/login'
        }
      },
      schemas: {
        Product: {
          type: 'object',
          properties: {
            _id:   { type: 'string',  example: '663abc123def456789012345' },
            name:  { type: 'string',  example: 'Apple' },
            price: { type: 'number',  example: 1.99 },
            __v:   { type: 'integer', example: 0 }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['username', 'password'],
          properties: {
            username: { type: 'string', example: 'admin' },
            password: { type: 'string', example: 'admin123' }
          }
        },
        LoginResponse: {
          type: 'object',
          properties: {
            token:     { type: 'string',  example: 'eyJhbGci...' },
            role:      { type: 'string',  example: 'admin' },
            expiresIn: { type: 'string',  example: '1d' },
            expiresAt: { type: 'string',  example: '2026-04-26T10:00:00.000Z' }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Access denied. No token provided.' }
          }
        }
      }
    }
  },
  // Scan these files for /** @swagger */ JSDoc comment blocks
  apis: ['./routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
