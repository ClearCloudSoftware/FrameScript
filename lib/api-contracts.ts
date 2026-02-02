import { z } from "zod"
import { projects, stages } from "../db/schema"

export const errorSchemas = {
  validation: z.object({
    error: z.string(),
    message: z.string(),
    status: z.number(),
    fields: z.record(z.string(), z.string()).optional(),
  }),
  notFound: z.object({
    error: z.string(),
    message: z.string(),
    status: z.number(),
  }),
  internal: z.object({
    error: z.string(),
    message: z.string(),
    status: z.number(),
  }),
}

export const api = {
  projects: {
    list: {
      method: "GET" as const,
      path: "/api/projects",
      responses: {
        200: z.array(z.custom<typeof projects.$inferSelect>()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/projects/:id",
      responses: {
        200: z.object({
          project: z.custom<typeof projects.$inferSelect>(),
          stages: z.array(z.custom<typeof stages.$inferSelect>()),
        }),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/projects",
      input: z.object({
        name: z.string().optional(),
        isMultistage: z.boolean(),
        aspectRatio: z.enum(["16:9", "9:16"]).optional(),
        resolution: z.enum(["720p", "1080p", "4k"]).optional(),
        durationSeconds: z.union([z.literal(4), z.literal(6), z.literal(8)]).optional(),
        stages: z.array(
          z.object({
            prompt: z.string().min(1, "Prompt is required"),
            negativePrompt: z.string().optional(),
            aspectRatio: z.enum(["16:9", "9:16"]).optional(),
            resolution: z.enum(["720p", "1080p", "4k"]).optional(),
            durationSeconds: z.union([z.literal(4), z.literal(6), z.literal(8)]).optional(),
          }),
        ),
      }),
      responses: {
        201: z.custom<typeof projects.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/projects/:id",
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    duplicate: {
      method: "POST" as const,
      path: "/api/projects/:id/duplicate",
      responses: {
        201: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    generate: {
      method: "POST" as const,
      path: "/api/projects/:id/generate",
      responses: {
        202: z.object({ message: z.string() }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },
  settings: {
    get: {
      method: "GET" as const,
      path: "/api/settings",
      responses: {
        200: z.object({ hasApiKey: z.boolean() }),
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/settings",
      input: z.object({ apiKey: z.string().min(1) }),
      responses: {
        200: z.object({ success: z.boolean() }),
        400: errorSchemas.validation,
      },
    },
  },
  stages: {
    update: {
      method: "PATCH" as const,
      path: "/api/stages/:id",
      input: z.object({ prompt: z.string().min(1) }),
      responses: {
        200: z.custom<typeof stages.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    retry: {
      method: "POST" as const,
      path: "/api/stages/:id/retry",
      responses: {
        202: z.object({ message: z.string() }),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
    cancel: {
      method: "POST" as const,
      path: "/api/stages/:id/cancel",
      responses: {
        200: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    },
  },
}

export function buildUrl(
  path: string,
  params?: Record<string, string | number>,
): string {
  let url = path
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value))
      }
    })
  }
  return url
}
