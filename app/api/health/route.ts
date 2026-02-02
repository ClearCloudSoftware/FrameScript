import { db } from "../../../db"
import { sql } from "drizzle-orm"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    db.run(sql`SELECT 1`)
    return NextResponse.json({ status: "ok", db: "connected" })
  } catch (error) {
    return NextResponse.json(
      { status: "error", db: "disconnected", message: String(error) },
      { status: 500 },
    )
  }
}
