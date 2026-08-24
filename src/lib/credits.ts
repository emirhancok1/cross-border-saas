import { prisma } from "@/lib/prisma"

export type CreditType = "ai" | "search"

export class InsufficientCreditsError extends Error {
  creditType: CreditType

  constructor(creditType: CreditType) {
    super("INSUFFICIENT_CREDITS")
    this.name = "InsufficientCreditsError"
    this.creditType = creditType
  }
}

async function getWorkspace() {
  return prisma.workspace.findFirstOrThrow()
}

// Single-entity AI actions (Lead Enrich) draw from aiCredits.
export async function requireAiCredit() {
  const workspace = await getWorkspace()
  if (workspace.aiCredits <= 0) {
    throw new InsufficientCreditsError("ai")
  }
  return workspace
}

// AI search/matching actions (Investment & Real Estate matching against a
// candidate pool) draw from searchCredits.
export async function requireSearchCredit() {
  const workspace = await getWorkspace()
  if (workspace.searchCredits <= 0) {
    throw new InsufficientCreditsError("search")
  }
  return workspace
}

// Decrement is atomic and only takes effect if a credit is still available —
// called after the AI call succeeds so a failed request doesn't burn a credit.
export async function consumeAiCredit(workspaceId: string) {
  await prisma.workspace.updateMany({
    where: { id: workspaceId, aiCredits: { gt: 0 } },
    data: { aiCredits: { decrement: 1 } },
  })
}

export async function consumeSearchCredit(workspaceId: string) {
  await prisma.workspace.updateMany({
    where: { id: workspaceId, searchCredits: { gt: 0 } },
    data: { searchCredits: { decrement: 1 } },
  })
}
