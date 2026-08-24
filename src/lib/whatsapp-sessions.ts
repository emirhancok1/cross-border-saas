import { randomUUID } from "crypto"

// In-memory WhatsApp "link a device" session store. This is intentionally
// lightweight (no DB table, no Redis) and scoped to a single Node process —
// it does not survive serverless cold starts or multi-instance deployments.
// A production integration would back this with the official WhatsApp
// Business Cloud API (which doesn't use QR pairing at all) or, if genuinely
// emulating WhatsApp Web, a durable store shared by the persistent process
// holding the real socket connection.

export type WhatsAppSessionStatus = "connecting" | "connected" | "expired"

type WhatsAppSession = {
  status: WhatsAppSessionStatus
  createdAt: number
}

const SESSION_TTL_MS = 60_000

const globalForWhatsApp = globalThis as unknown as {
  whatsappSessions: Map<string, WhatsAppSession> | undefined
}

const sessions = globalForWhatsApp.whatsappSessions ?? new Map<string, WhatsAppSession>()

if (process.env.NODE_ENV !== "production") {
  globalForWhatsApp.whatsappSessions = sessions
}

function isExpired(session: WhatsAppSession) {
  return Date.now() - session.createdAt > SESSION_TTL_MS
}

export function createWhatsAppSession(): string {
  const token = randomUUID()
  sessions.set(token, { status: "connecting", createdAt: Date.now() })
  return token
}

export function getWhatsAppSessionStatus(token: string): WhatsAppSessionStatus | null {
  const session = sessions.get(token)
  if (!session) return null
  if (session.status === "connecting" && isExpired(session)) {
    session.status = "expired"
  }
  return session.status
}

export function markWhatsAppSessionConnected(token: string): boolean {
  const session = sessions.get(token)
  if (!session || session.status !== "connecting" || isExpired(session)) {
    return false
  }
  session.status = "connected"
  return true
}

export const WHATSAPP_SESSION_TTL_SECONDS = SESSION_TTL_MS / 1000
