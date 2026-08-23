"use server"

import { revalidatePath } from "next/cache"

import { prisma } from "@/lib/prisma"
import { communicationSchema } from "@/lib/validations"

export async function createCommunication(input: {
  leadId: string
  type: string
  content: string
}) {
  const parsed = communicationSchema.safeParse(input)

  if (!parsed.success) {
    return {
      error: Object.values(parsed.error.flatten().fieldErrors)
        .flat()
        .filter(Boolean)
        .join(" "),
    }
  }

  const workspace = await prisma.workspace.findFirstOrThrow()

  const communication = await prisma.communication.create({
    data: {
      leadId: parsed.data.leadId,
      type: parsed.data.type,
      direction: "OUTBOUND",
      content: parsed.data.content,
      sentiment: "NEUTRAL",
      workspaceId: workspace.id,
    },
  })

  revalidatePath("/dashboard/inbox")

  return { communication }
}
