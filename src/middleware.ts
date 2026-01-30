import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(_request: NextRequest) {
  const requestId = crypto.randomUUID()
  const response = NextResponse.next()
  response.headers.set("X-Request-Id", requestId)
  return response
}

export const config = {
  matcher: "/api/:path*",
}
