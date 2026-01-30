import { db } from "../../../db"
import { sql } from "drizzle-orm"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    await db.execute(sql`SELECT 1 as ok`)
    return NextResponse.json({ status: "ok", db: "connected" })
  } catch (error) {
    return NextResponse.json(
      { status: "error", db: "disconnected", message: String(error) },
      { status: 500 },
    )
  }
}
