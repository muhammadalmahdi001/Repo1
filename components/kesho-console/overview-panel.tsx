import Image from "next/image"
import { ArrowRight, ArrowUpRight, Check, CircleDashed, ExternalLink, LockKeyhole, MessageSquareText, Radio, Server, ShieldCheck } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { ServiceHealth } from "./console-header"
import type { ConsoleView } from "./console-sidebar"

export function OverviewPanel({
  health,
  onNavigate,
}: {
  health?: ServiceHealth
  onNavigate: (view: ConsoleView) => void
}) {
  const connected = health?.connected ?? false

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
      <section className="relative overflow-hidden rounded-xl border border-border bg-card p-6 sm:p-9">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground">KESHO // CONTROL PLANE</p>
            <h2 className="mt-4 text-balance text-3xl font-serif font-medium tracking-tight text-foreground sm:text-5xl">Intelligence, under your control.</h2>
            <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">Talk to your learning system, inspect its operating posture, and keep every credential where it belongs.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button onClick={() => onNavigate("chat")} disabled={!connected}>
                <MessageSquareText data-icon="inline-start" /> Ask KESHO <ArrowRight data-icon="inline-end" />
              </Button>
              <Button variant="outline" onClick={() => onNavigate("credentials")}>
                <LockKeyhole data-icon="inline-start" /> Connect a model
              </Button>
            </div>
          </div>
          <div className="mx-auto shrink-0 sm:mx-0">
            <Image src="/kesho-logo.png" alt="KESHO compass mark and wordmark" width={184} height={184} className="size-36 object-contain opacity-90 sm:size-44" priority />
          </div>
        </div>
      </section>

      {!connected && (
        <Alert>
          <CircleDashed aria-hidden="true" />
          <AlertTitle>{health?.configured ? "Model endpoint is not responding" : "The model service is not connected yet"}</AlertTitle>
          <AlertDescription>{health?.message ?? "Add KESHO_API_URL and a server-only KESHO_API_TOKEN to the Vercel environment, and configure the same token on your KESHO API host."}</AlertDescription>
        </Alert>
      )}

      <section aria-label="Connection status" className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription className="font-mono text-[10px] tracking-[0.15em]">MODEL SERVICE</CardDescription>
            <CardTitle className="mt-1 flex items-center gap-2 text-xl"><span className="size-2 rounded-full bg-foreground" aria-hidden="true" />{connected ? "Responding" : "Not connected"}</CardTitle>
          </CardHeader>
          <CardContent><p className="text-xs leading-relaxed text-muted-foreground">{connected ? "Health check from the configured KESHO endpoint." : "No live model status is shown until the API endpoint is configured."}</p></CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription className="font-mono text-[10px] tracking-[0.15em]">LEARNING LOOP</CardDescription>
            <CardTitle className="mt-1 flex items-center gap-2 text-xl"><Radio className="size-4 text-muted-foreground" aria-hidden="true" /> Human-gated</CardTitle>
          </CardHeader>
          <CardContent><p className="text-xs leading-relaxed text-muted-foreground">The repository uses a signed heartbeat and evaluation gates. Live GitHub Actions status is not connected to this console.</p></CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription className="font-mono text-[10px] tracking-[0.15em]">CONTROL PLANE</CardDescription>
            <CardTitle className="mt-1 flex items-center gap-2 text-xl"><ShieldCheck className="size-4 text-muted-foreground" aria-hidden="true" /> Protected by design</CardTitle>
          </CardHeader>
          <CardContent><p className="text-xs leading-relaxed text-muted-foreground">Self-modification is off by default; guardian enforcement requires explicit human configuration.</p></CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Connected repositories</CardTitle>
            <CardDescription>Published source for this KESHO deployment.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {[
              ["kesho", "Private · learner and model pipeline", "https://github.com/muhammadalmahdi001/kesho"],
              ["kesho-guardian", "Private · PR review guard", "https://github.com/muhammadalmahdi001/kesho-guardian"],
              ["kesho-control", "Public · signed heartbeat", "https://github.com/muhammadalmahdi001/kesho-control"],
            ].map(([name, description, url]) => (
              <a key={name} href={url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background px-4 py-3 transition-colors hover:bg-muted">
                <span className="flex min-w-0 items-center gap-3"><Server className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /><span className="min-w-0"><span className="block font-mono text-xs text-foreground">{name}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{description}</span></span></span>
                <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </a>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Before you go live</CardTitle>
            <CardDescription>The control repo is public, but the automation is not activated until its owner setup is complete.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground"><Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" /> Keep the heartbeat private signing key on your own device.</p>
            <p className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground"><Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" /> Add automation tokens as per-repository GitHub Actions secrets.</p>
            <p className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground"><Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden="true" /> Use an HTTPS KESHO API endpoint and keep its token server-side.</p>
            <Button variant="ghost" className="mt-1 w-fit px-0" onClick={() => onNavigate("credentials")}>
              Credential locations <ArrowUpRight data-icon="inline-end" />
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
