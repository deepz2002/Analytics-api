const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Unified Event Analytics API',
    version: '1.0.0',
    description: 'API documentation for the unified analytics platform.',
  },
  servers: [{ url: '/api', description: 'API base path' }],
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new app and issue an API key',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  origin: { type: 'string' },
                },
                required: ['name'],
              },
            },
          },
        },
        responses: {
          201: {
            description: 'App created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    appId: { type: 'string' },
                    apiKey: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/analytics/collect': {
      post: {
        tags: ['Analytics'],
        summary: 'Collect an event',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  event: { type: 'string' },
                  timestamp: { type: 'string', format: 'date-time' },
                },
                required: ['event', 'timestamp'],
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Event stored',
          },
        },
      },
    },
    '/analytics/event-summary': {
      get: {
        tags: ['Analytics'],
        summary: 'Get aggregated event summary',
        parameters: [
          { in: 'query', name: 'event', schema: { type: 'string' } },
          { in: 'query', name: 'appId', schema: { type: 'string' } },
          { in: 'query', name: 'startDate', schema: { type: 'string', format: 'date' } },
          { in: 'query', name: 'endDate', schema: { type: 'string', format: 'date' } },
        ],
        responses: {
          200: {
            description: 'Summary information',
          },
        },
      },
    },
    '/analytics/user-stats': {
      get: {
        tags: ['Analytics'],
        summary: 'Get stats for a user',
        parameters: [
          { in: 'query', name: 'userId', schema: { type: 'string' }, required: true },
          { in: 'query', name: 'appId', schema: { type: 'string' } },
        ],
        responses: {
          200: {
            description: 'User stats returned',
          },
        },
      },
    },
  },
};

export default swaggerDocument;
