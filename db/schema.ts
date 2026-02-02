import {
  sqliteTable,
  text,
  integer,
  index,
} from "drizzle-orm/sqlite-core"
import { createInsertSchema } from "drizzle-zod"
import { z } from "zod"
import { relations, sql } from "drizzle-orm"

// Settings (key-value store)
export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
})

// Projects (Videos)
export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().default("Untitled Video"),
  isMultistage: integer("is_multistage", { mode: "boolean" }).default(false),
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  createdAt: integer("created_at", { mode: "timestamp" }).default(
    sql`(unixepoch())`,
  ),
})

// Stages (Segments of the video)
export const stages = sqliteTable(
  "stages",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    order: integer("order").notNull(), // 0, 1, 2...
    prompt: text("prompt").notNull(),
    status: text("status").notNull().default("pending"),
    resultUrl: text("result_url"),
    error: text("error"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(
      sql`(unixepoch())`,
    ),
  },
  (table) => [index("stages_project_id_idx").on(table.projectId)],
)

export const projectsRelations = relations(projects, ({ many }) => ({
  stages: many(stages),
}))

export const stagesRelations = relations(stages, ({ one }) => ({
  project: one(projects, {
    fields: [stages.projectId],
    references: [projects.id],
  }),
}))

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  status: true,
})

export const insertStageSchema = createInsertSchema(stages).omit({
  id: true,
  createdAt: true,
  status: true,
  resultUrl: true,
  error: true,
})

export type Project = typeof projects.$inferSelect
export type InsertProject = z.infer<typeof insertProjectSchema>
export type Stage = typeof stages.$inferSelect
export type InsertStage = z.infer<typeof insertStageSchema>

export type CreateProjectRequest = {
  name?: string
  isMultistage: boolean
  stages: { prompt: string }[]
}

export type GenerateRequest = {
  apiKey: string
}
