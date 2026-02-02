import { z } from "zod"

const envSchema = z.object({
  DATABASE_PATH: z.string().optional().default("./data/framescript.db"),
  GOOGLE_API_KEY: z.string().optional(),
})

const result = envSchema.safeParse(process.env)

if (!result.success) {
  console.error("Environment validation failed:")
  for (const issue of result.error.issues) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`)
  }
  process.exit(1)
}

export const env = result.data
