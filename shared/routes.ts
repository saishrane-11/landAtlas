import { z } from 'zod';
import { insertLandSchema, insertOwnerSchema, insertAdminSchema, lands, owners, admins } from './schema';

// Error schemas
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  conflict: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  // Public/User Routes
  lands: {
    listByOwner: {
      method: 'GET' as const,
      path: '/api/owners/:ownerId/lands',
      responses: {
        200: z.array(z.custom<typeof lands.$inferSelect>()),
        404: errorSchemas.notFound,
      },
    },
  },
  
  // Admin Routes
  admin: {
    login: {
      method: 'POST' as const,
      path: '/api/admin/login',
      input: insertAdminSchema,
      responses: {
        200: z.object({ message: z.string(), token: z.string().optional() }),
        401: errorSchemas.unauthorized,
      },
    },
    // Land Management
    listLands: {
      method: 'GET' as const,
      path: '/api/admin/lands',
      responses: {
        200: z.array(z.custom<typeof lands.$inferSelect>()),
      },
    },
    createLand: {
      method: 'POST' as const,
      path: '/api/admin/lands',
      input: insertLandSchema,
      responses: {
        201: z.custom<typeof lands.$inferSelect>(),
        400: errorSchemas.validation,
        409: errorSchemas.conflict, // For overlap
      },
    },
    updateLand: {
      method: 'PUT' as const,
      path: '/api/admin/lands/:id',
      input: insertLandSchema.partial(),
      responses: {
        200: z.custom<typeof lands.$inferSelect>(),
        404: errorSchemas.notFound,
        409: errorSchemas.conflict,
      },
    },
    deleteLand: {
      method: 'DELETE' as const,
      path: '/api/admin/lands/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    
    // Owner Management
    listOwners: {
      method: 'GET' as const,
      path: '/api/admin/owners',
      responses: {
        200: z.array(z.custom<typeof owners.$inferSelect>()),
      },
    },
    createOwner: {
      method: 'POST' as const,
      path: '/api/admin/owners',
      input: insertOwnerSchema,
      responses: {
        201: z.custom<typeof owners.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    updateOwner: {
      method: 'PUT' as const,
      path: '/api/admin/owners/:id',
      input: insertOwnerSchema.partial(),
      responses: {
        200: z.custom<typeof owners.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    deleteOwner: {
      method: 'DELETE' as const,
      path: '/api/admin/owners/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
