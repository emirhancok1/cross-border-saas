import Link from "next/link"
import { Globe2 } from "lucide-react"

export function LogoMark({ className }: { className?: string }) {
  return (
    <Link href="/" className={`flex shrink-0 items-center gap-2.5 ${className ?? ""}`}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(139,92,246,0.5)]">
        <Globe2 className="size-4 text-white" />
      </span>
      <span className="text-base font-semibold tracking-tight">
        FOREM <span className="text-violet-400">CrossBorder</span>
      </span>
    </Link>
  )
}
