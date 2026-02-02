import {
  projects,
  stages,
  settings,
  type Project,
  type Stage,
  type InsertProject,
} from "../db/schema"
import { db } from "../db"
import { eq, asc } from "drizzle-orm"

export interface IStorage {
  getProjects(): Promise<Project[]>
  getProject(id: number): Promise<Project | undefined>
  getProjectStages(projectId: number): Promise<Stage[]>
  createProject(
    project: InsertProject,
    stages: { prompt: string }[],
  ): Promise<Project>
  updateProjectStatus(id: number, status: string): Promise<void>
  updateStageStatus(
    id: number,
    status: string,
    resultUrl?: string,
    error?: string,
  ): Promise<void>
  getStage(id: number): Promise<Stage | undefined>
  duplicateProject(sourceId: number): Promise<Project>
  deleteProject(id: number): Promise<void>
  getSetting(key: string): Promise<string | null>
  setSetting(key: string, value: string): Promise<void>
  updateStagePrompt(id: number, prompt: string): Promise<Stage>
}

export class DatabaseStorage implements IStorage {
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(projects.createdAt)
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, id))
    return project
  }

  async getProjectStages(projectId: number): Promise<Stage[]> {
    return await db
      .select()
      .from(stages)
      .where(eq(stages.projectId, projectId))
      .orderBy(asc(stages.order))
  }

  async createProject(
    insertProject: InsertProject,
    stagePrompts: { prompt: string }[],
  ): Promise<Project> {
    return await db.transaction(async (tx) => {
      const [result] = await tx
        .insert(projects)
        .values(insertProject)
        .returning()

      if (stagePrompts.length > 0) {
        const stagesToInsert = stagePrompts.map((s, index) => ({
          projectId: result.id,
          order: index,
          prompt: s.prompt,
          status: "pending",
        }))
        await tx.insert(stages).values(stagesToInsert)
      }

      return result
    })
  }

  async updateProjectStatus(id: number, status: string): Promise<void> {
    await db.update(projects).set({ status }).where(eq(projects.id, id))
  }

  async updateStageStatus(
    id: number,
    status: string,
    resultUrl?: string,
    error?: string,
  ): Promise<void> {
    await db
      .update(stages)
      .set({ status, resultUrl, error })
      .where(eq(stages.id, id))
  }

  async getStage(id: number): Promise<Stage | undefined> {
    const [stage] = await db.select().from(stages).where(eq(stages.id, id))
    return stage
  }

  async duplicateProject(sourceId: number): Promise<Project> {
    const source = await this.getProject(sourceId)
    if (!source) throw new Error("Source project not found")

    const sourceStages = await this.getProjectStages(sourceId)

    return await db.transaction(async (tx) => {
      const [newProject] = await tx
        .insert(projects)
        .values({
          name: `${source.name} (Copy)`,
          isMultistage: source.isMultistage,
        })
        .returning()

      if (sourceStages.length > 0) {
        const stagesToInsert = sourceStages.map((s) => ({
          projectId: newProject.id,
          order: s.order,
          prompt: s.prompt,
          status: "pending",
        }))
        await tx.insert(stages).values(stagesToInsert)
      }

      return newProject
    })
  }

  async deleteProject(id: number): Promise<void> {
    await db.transaction(async (tx) => {
      await tx.delete(stages).where(eq(stages.projectId, id))
      await tx.delete(projects).where(eq(projects.id, id))
    })
  }

  async getSetting(key: string): Promise<string | null> {
    const [row] = await db
      .select()
      .from(settings)
      .where(eq(settings.key, key))
    return row?.value ?? null
  }

  async setSetting(key: string, value: string): Promise<void> {
    await db
      .insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value, updatedAt: new Date() },
      })
  }

  async updateStagePrompt(id: number, prompt: string): Promise<Stage> {
    const [updated] = await db
      .update(stages)
      .set({ prompt })
      .where(eq(stages.id, id))
      .returning()
    return updated
  }
}

export const storage = new DatabaseStorage()
