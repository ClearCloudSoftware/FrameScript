type LogLevel = "info" | "warn" | "error" | "debug"

const SENSITIVE_KEY_PATTERN =
  /^(.*?)?(key|token|secret|authorization|password|database_url)(.*)?$/i
const INLINE_SECRET_PATTERN = /(?:key|token|secret)=([^&\s]+)/gi
const DB_URL_PATTERN = /postgres(?:ql)?:\/\/[^\s]+/gi

function sanitizeValue(key: string, value: unknown): unknown {
  if (typeof value === "string") {
    const sanitized = value
      .replace(INLINE_SECRET_PATTERN, (match, _group) =>
        match.replace(_group, "[REDACTED]"),
      )
      .replace(DB_URL_PATTERN, "[REDACTED_DB_URL]")
    return sanitized
  }
  return value
}

function sanitizeKey(key: string, value: unknown): unknown {
  if (SENSITIVE_KEY_PATTERN.test(key) && typeof value === "string") {
    return "[REDACTED]"
  }
  return sanitizeValue(key, value)
}

function sanitizeObject(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      result[key] = sanitizeObject(value as Record<string, unknown>)
    } else {
      result[key] = sanitizeKey(key, value)
    }
  }
  return result
}

function formatLog(
  level: LogLevel,
  message: string,
  extra?: Record<string, unknown>,
): string {
  const entry: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    message,
  }

  if (extra) {
    Object.assign(entry, sanitizeObject(extra))
  }

  return JSON.stringify(entry)
}

export const logger = {
  info(message: string, extra?: Record<string, unknown>) {
    console.log(formatLog("info", message, extra))
  },
  warn(message: string, extra?: Record<string, unknown>) {
    console.warn(formatLog("warn", message, extra))
  },
  error(message: string, extra?: Record<string, unknown>) {
    console.error(formatLog("error", message, extra))
  },
  debug(message: string, extra?: Record<string, unknown>) {
    console.log(formatLog("debug", message, extra))
  },
}
