"use client"

import { useState } from "react"
import useSWR from "swr"
import { ConsoleHeader, type ServiceHealth } from "./console-header"
import { ConsoleSidebar, type ConsoleView } from "./console-sidebar"
import { ChatPanel } from "./chat-panel"
import { CredentialsPanel } from "./credentials-panel"
import { EngineeringPanel } from "./engineering-panel"
import { OverviewPanel } from "./overview-panel"
import { SystemsPanel } from "./systems-panel"

async function fetchHealth(url: string): Promise<ServiceHealth> {
  const response = await fetch(url, { cache: "no-store" })
  if (!response.ok) throw new Error("Could not load KESHO connection status.")
  return response.json()
}

export function KeshoConsole({ userEmail }: { userEmail: string }) {
  const [activeView, setActiveView] = useState<ConsoleView>("overview")
  const { data: health, isLoading } = useSWR<ServiceHealth>("/api/kesho/health", fetchHealth, {
    refreshInterval: 15_000,
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  })

  return (
    <div className="min-h-screen bg-background lg:flex">
      <ConsoleSidebar activeView={activeView} onNavigate={setActiveView} />
      <main className="min-w-0 flex-1">
        <ConsoleHeader activeView={activeView} health={health} isLoading={isLoading} userEmail={userEmail} onNavigate={setActiveView} />
        <div className="px-5 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
          {activeView === "overview" && <OverviewPanel health={health} onNavigate={setActiveView} />}
          {activeView === "chat" && <ChatPanel health={health} />}
          {activeView === "engineering" && <EngineeringPanel />}
          {activeView === "systems" && <SystemsPanel />}
          {activeView === "credentials" && <CredentialsPanel />}
        </div>
        <footer className="border-t border-border px-5 py-4 text-center font-mono text-[10px] tracking-[0.16em] text-muted-foreground sm:px-8 lg:px-10">
          KESHO CONTROL ROOM <span className="mx-2">/</span> HUMAN CONTROL FIRST
        </footer>
      </main>
    </div>
  )
}
