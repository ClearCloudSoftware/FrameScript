import { NextResponse } from "next/server"
import { AppError, ValidationError } from "./errors"
import { logger } from "./logger"

export function withErrorHandling(
  handler: (
    request: Request,
    context: { params: Promise<Record<string, string>> },
  ) => Promise<NextResponse>,
) {
  return async (
    request: Request,
    context: { params: Promise<Record<string, string>> },
  ): Promise<NextResponse> => {
    try {
      return await handler(request, context)
    } catch (error: unknown) {
      if (error instanceof AppError) {
        const body: Record<string, unknown> = {
          error: error.code,
          message: error.message,
          status: error.status,
        }
        if (error instanceof ValidationError && error.fields) {
          body.fields = error.fields
        }
        return NextResponse.json(body, { status: error.status })
      }

      const errMsg = error instanceof Error ? error.message : String(error)
      logger.error("Unhandled error in route handler", { error: errMsg })
      return NextResponse.json(
        {
          error: "INTERNAL_ERROR",
          message: "Internal server error",
          status: 500,
        },
        { status: 500 },
      )
    }
  }
}
