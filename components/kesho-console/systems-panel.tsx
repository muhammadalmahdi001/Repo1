import { ArrowUpRight, CircleCheck, CircleDot, FileCheck2, GitPullRequest, ShieldCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const safeguards = [
  { icon: FileCheck2, title: "Signed heartbeat", copy: "Learner and guardian stop when the heartbeat is absent, expired, halted, or does not match the governance digest." },
  { icon: CircleCheck, title: "Candidate evaluation", copy: "A candidate is promoted only after the configured holdout, canary, and regression gates pass." },
  { icon: GitPullRequest, title: "Self-modification", copy: "Off by default. When deliberately enabled, changes are proposed for review rather than merged by the learner." },
  { icon: ShieldCheck, title: "Guardian merge policy", copy: "The documented starting mode is dry-run. Enforced merges require separate human configuration and protected branch rules." },
]

export function SystemsPanel() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="max-w-2xl">
        <p className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground">HUMAN CONTROL REMAINS PRIMARY</p>
        <h2 className="mt-3 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">A learning loop with hard stops.</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">This page explains the repository’s documented safeguards. It does not claim live workflow status or change GitHub settings.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><CircleDot className="size-4" aria-hidden="true" /> Repository defaults</CardTitle>
          <CardDescription>Baseline settings from the published bundle; confirm live values in GitHub before relying on them.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-background p-4"><Badge variant="outline" className="font-mono text-[10px]">TRAINER</Badge><p className="mt-3 text-lg font-medium">BM25 / CPU</p><p className="mt-1 text-xs text-muted-foreground">No GPU credential required</p></div>
          <div className="rounded-lg border border-border bg-background p-4"><Badge variant="outline" className="font-mono text-[10px]">SELF-MOD</Badge><p className="mt-3 text-lg font-medium">Disabled</p><p className="mt-1 text-xs text-muted-foreground">Requires human-owned switches</p></div>
          <div className="rounded-lg border border-border bg-background p-4"><Badge variant="outline" className="font-mono text-[10px]">GUARDIAN</Badge><p className="mt-3 text-lg font-medium">Dry run</p><p className="mt-1 text-xs text-muted-foreground">Comments only by default</p></div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {safeguards.map(({ icon: Icon, title, copy }) => (
          <Card key={title}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Icon className="size-4 text-muted-foreground" aria-hidden="true" />{title}</CardTitle>
              <CardDescription className="leading-relaxed">{copy}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <a className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" href="https://github.com/muhammadalmahdi001/kesho/blob/main/docs/THREAT_MODEL.md" target="_blank" rel="noreferrer">
        Read the threat model <ArrowUpRight className="size-4" aria-hidden="true" />
      </a>
    </div>
  )
}
