import { ValidationError } from "./errors"

export function extractApiKey(request: Request): string {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new ValidationError("API key required in Authorization header")
  }

  const key = authHeader.slice(7).trim()
  if (!key) {
    throw new ValidationError("API key required in Authorization header")
  }

  return key
}
