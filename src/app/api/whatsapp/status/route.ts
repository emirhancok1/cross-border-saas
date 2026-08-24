import { NextResponse } from "next/server"

import { getWhatsAppSessionStatus } from "@/lib/whatsapp-sessions"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")

  if (!token) {
    return NextResponse.json({ error: "token is required." }, { status: 400 })
  }

  const status = getWhatsAppSessionStatus(token)

  if (!status) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 })
  }

  return NextResponse.json({ status })
}
