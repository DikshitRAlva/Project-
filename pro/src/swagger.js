module.exports = {
  openapi: '3.0.1',
  info: {
    title: 'Phone Verification API',
    version: '1.0.0',
    description: 'API documentation for phone verification with JWT, SMS, and MongoDB persistence.'
  },
  servers: [
    { url: '/' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      PhoneRequest: {
        type: 'object',
        properties: {
          phone: {
            type: 'string',
            example: '+1234567890'
          }
        },
        required: ['phone']
      },
      VerifyRequest: {
        type: 'object',
        properties: {
          phone: {
            type: 'string',
            example: '+1234567890'
          },
          code: {
            type: 'string',
            example: '123456'
          }
        },
        required: ['phone', 'code']
      }
    }
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/api/auth/request-code': {
      post: {
        tags: ['Authentication'],
        summary: 'Request a verification code',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PhoneRequest' }
            }
          }
        },
        responses: {
          '200': { description: 'Verification code sent' },
          '400': { description: 'Invalid phone number' }
        }
      }
    },
    '/api/auth/verify-code': {
      post: {
        tags: ['Authentication'],
        summary: 'Verify a received code',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/VerifyRequest' }
            }
          }
        },
        responses: {
          '200': { description: 'Phone verified successfully' },
          '400': { description: 'Invalid or expired code' },
          '401': { description: 'Incorrect verification code' }
        }
      }
    },
    '/api/auth/resend-code': {
      post: {
        tags: ['Authentication'],
        summary: 'Resend a new verification code',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PhoneRequest' }
            }
          }
        },
        responses: {
          '200': { description: 'Verification code resent' },
          '400': { description: 'Invalid phone number' }
        }
      }
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Return the verified user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'User profile returned' },
          '401': { description: 'Authentication required' }
        }
      }
    }
  }
};
