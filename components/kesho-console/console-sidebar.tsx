"use client"

import Image from "next/image"
import {
  Activity,
  BookOpenCheck,
  DraftingCompass,
  LayoutDashboard,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type ConsoleView = "overview" | "chat" | "engineering" | "systems" | "credentials"

const navigation: { id: ConsoleView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "chat", label: "Ask KESHO", icon: MessageSquareText },
  { id: "engineering", label: "Engineering", icon: DraftingCompass },
  { id: "systems", label: "Safety & systems", icon: ShieldCheck },
  { id: "credentials", label: "Credentials", icon: BookOpenCheck },
]

export function ConsoleSidebar({
  activeView,
  onNavigate,
}: {
  activeView: ConsoleView
  onNavigate: (view: ConsoleView) => void
}) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-sidebar-border bg-sidebar px-4 py-4 lg:min-h-screen lg:w-64 lg:border-r lg:border-b-0 lg:px-5 lg:py-6">
      <div className="flex items-center gap-3">
        <Image src="/kesho-logo.png" alt="KESHO" width={64} height={64} priority className="size-14 rounded-lg object-cover" />
        <div>
          <p className="font-mono text-xs tracking-[0.24em] text-sidebar-foreground">KESHO</p>
          <p className="mt-1 text-xs text-muted-foreground">Control room</p>
        </div>
      </div>

      <p className="mb-3 mt-8 hidden px-3 font-mono text-[10px] tracking-[0.2em] text-muted-foreground lg:block">WORKSPACE</p>
      <nav aria-label="Main navigation" className="mt-5 flex gap-2 overflow-x-auto lg:mt-0 lg:flex-col">
        {navigation.map(({ id, label, icon: Icon }) => (
          <Button
            key={id}
            type="button"
            variant={activeView === id ? "secondary" : "ghost"}
            aria-current={activeView === id ? "page" : undefined}
            onClick={() => onNavigate(id)}
            className={cn("h-10 justify-start px-3 text-muted-foreground hover:text-foreground", activeView === id && "text-foreground")}
          >
            <Icon data-icon="inline-start" />
            <span className="whitespace-nowrap">{label}</span>
          </Button>
        ))}
      </nav>

      <div className="mt-auto hidden border-t border-sidebar-border pt-5 lg:block">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-muted-foreground">
          <Activity className="size-3.5" aria-hidden="true" />
          CONTROL STATUS
        </div>
        <p className="mt-3 text-sm text-sidebar-foreground">Human-owned safeguards</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Learning and merge automation stay gated by signed control.</p>
      </div>
    </aside>
  )
}
