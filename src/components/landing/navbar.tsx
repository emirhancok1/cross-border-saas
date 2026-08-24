import Link from "next/link"

import { LogoMark } from "@/components/landing/logo-mark"

const navLinks = [
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#matching" },
  { label: "Pricing", href: "/#pricing" },
]

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <LogoMark />

        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Login
          </Link>
          <Link
            href="/dashboard"
            className="ai-gradient-btn inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
          >
            Start Free Trial
          </Link>
        </div>
      </div>
    </header>
  )
}
