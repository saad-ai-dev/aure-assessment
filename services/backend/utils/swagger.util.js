// Configures Swagger/OpenAPI documentation and mounts the interactive UI.
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Aurelexa Authentication API',
      version: '1.0.0',
      description: 'REST API for user registration, login, and token-based authentication.',
      contact: {
        name: 'Aurelexa',
      },
    },
    servers: [
      {
        url: 'http://localhost:{port}',
        description: 'Development server',
        variables: {
          port: {
            default: '5000',
          },
        },
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

/**
 * Mounts Swagger UI on the given Express app at the /api-docs path.
 * @param {import('express').Express} app - The Express application instance.
 */
const setupSwagger = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

export { swaggerSpec, setupSwagger };
