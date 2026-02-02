import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-zod"
import { z } from "zod"
import { relations } from "drizzle-orm"

// Settings (key-value store)
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

// Projects (Videos)
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default("Untitled Video"),
  isMultistage: boolean("is_multistage").default(false),
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  createdAt: timestamp("created_at").defaultNow(),
})

// Stages (Segments of the video)
export const stages = pgTable(
  "stages",
  {
    id: serial("id").primaryKey(),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    order: integer("order").notNull(), // 0, 1, 2...
    prompt: text("prompt").notNull(),
    status: text("status").notNull().default("pending"),
    resultUrl: text("result_url"),
    error: text("error"),
    createdAt: timestamp("created_at").defaultNow(),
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
  apiKey: string // Passed in header usually, but typed here for clarity if body used
}
