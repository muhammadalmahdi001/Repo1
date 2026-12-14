import { ArrowUpRight, CircleHelp, UserRound, Wifi, WifiOff } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SignOutButton } from "@/components/auth/sign-out-button"
import type { ConsoleView } from "./console-sidebar"

const pageTitles: Record<ConsoleView, { title: string; eyebrow: string }> = {
  overview: { title: "Overview", eyebrow: "SYSTEM SNAPSHOT" },
  chat: { title: "Ask KESHO", eyebrow: "MODEL INTERFACE" },
  engineering: { title: "Engineering", eyebrow: "DRAWING & SIMULATION" },
  systems: { title: "Safety & systems", eyebrow: "GOVERNANCE" },
  credentials: { title: "Credentials", eyebrow: "SECURE CONFIGURATION" },
}

export type ServiceHealth = {
  configured: boolean
  connected: boolean
  message: string
}

export function ConsoleHeader({
  activeView,
  health,
  isLoading,
  userEmail,
  onNavigate,
}: {
  activeView: ConsoleView
  health?: ServiceHealth
  isLoading: boolean
  userEmail: string
  onNavigate: (view: ConsoleView) => void
}) {
  const page = pageTitles[activeView]
  const connected = health?.connected ?? false
  const label = isLoading ? "CHECKING" : connected ? "MODEL ONLINE" : health?.configured ? "API UNREACHABLE" : "SETUP REQUIRED"

  return (
    <header className="flex flex-col gap-4 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
      <div>
        <p className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground">{page.eyebrow}</p>
        <h1 className="mt-1 text-xl font-medium tracking-tight text-foreground">{page.title}</h1>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <Badge variant="outline" className="h-8 gap-2 rounded-full px-3 font-mono text-[10px] tracking-[0.12em] text-muted-foreground">
          {connected ? <Wifi aria-hidden="true" /> : <WifiOff aria-hidden="true" />}
          {label}
        </Badge>
        <Button variant="ghost" size="sm" onClick={() => onNavigate("credentials")}>
          <CircleHelp data-icon="inline-start" />
          Setup
          <ArrowUpRight data-icon="inline-end" />
        </Button>
        <span className="hidden max-w-48 items-center gap-2 truncate text-xs text-muted-foreground xl:inline-flex" title={userEmail}>
          <UserRound className="size-3.5 shrink-0" aria-hidden="true" />{userEmail}
        </span>
        <SignOutButton />
      </div>
    </header>
  )
}
