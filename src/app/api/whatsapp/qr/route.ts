import { NextResponse } from "next/server"
import QRCode from "qrcode"

import {
  createWhatsAppSession,
  WHATSAPP_SESSION_TTL_SECONDS,
} from "@/lib/whatsapp-sessions"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET() {
  const token = createWhatsAppSession()

  const qrDataUrl = await QRCode.toDataURL(token, {
    width: 220,
    margin: 1,
    color: { dark: "#1e1b4b", light: "#ffffff" },
  })

  return NextResponse.json({
    token,
    qrDataUrl,
    expiresInSeconds: WHATSAPP_SESSION_TTL_SECONDS,
  })
}
