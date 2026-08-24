import { NextResponse } from "next/server"
import { z } from "zod"

import { markWhatsAppSessionConnected } from "@/lib/whatsapp-sessions"

export const runtime = "nodejs"

const requestSchema = z.object({
  token: z.string().min(1),
})

// Demo-only stand-in for the webhook/socket event a real WhatsApp client
// (e.g. the official Business Cloud API, or a self-hosted Web protocol
// client) would fire once a device actually scans the QR and completes
// pairing. Nothing here talks to WhatsApp — it exists so the polling UI has
// a real state transition to observe end-to-end.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const parsed = requestSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body. Expected { token }." },
      { status: 400 }
    )
  }

  const ok = markWhatsAppSessionConnected(parsed.data.token)

  if (!ok) {
    return NextResponse.json(
      { error: "Session not found or expired." },
      { status: 404 }
    )
  }

  return NextResponse.json({ status: "connected" })
}
