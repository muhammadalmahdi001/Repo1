"use client"

import { FormEvent, useState } from "react"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"

type Job = {
  spec: Record<string, string | number>
  results: Record<string, number>
  files: Record<string, string>
}

const labels: Record<string, string> = {
  "drawing.pdf": "Drawing (PDF)",
  "simulation_report.pdf": "Simulation report (PDF)",
  "drawing.dxf": "Drawing (DXF)",
  "part.step": "3D model (STEP)",
}

function save(name: string, data: string) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
  const type = name.endsWith(".pdf") ? "application/pdf" : "application/octet-stream"
  const href = URL.createObjectURL(new Blob([bytes], { type }))
  const link = document.createElement("a")
  link.href = href
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(href), 10_000)
}

export function EngineeringPanel() {
  const [request, setRequest] = useState("aluminium bracket 500 N 120 mm long sf 2")
  const [optimise, setOptimise] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [job, setJob] = useState<Job | null>(null)

  async function run(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError("")
    setJob(null)
    try {
      const res = await fetch("/api/kesho/eng", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request, optimise }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data) throw new Error(data?.error ?? "The job failed or timed out.")
      setJob(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : "The job failed.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <form onSubmit={run} className="flex flex-col gap-3">
        <label htmlFor="eng-request" className="text-sm text-muted-foreground">
          Bracket, plate, tube or heat sink, with loads and sizes
        </label>
        <textarea id="eng-request" value={request} maxLength={300} rows={3} onChange={(e) => setRequest(e.target.value)} className="rounded-lg border border-border bg-background p-3 text-sm text-foreground" />
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={optimise} onChange={(e) => setOptimise(e.target.checked)} />
          Optimise for lower mass (slow; not for heat sinks)
        </label>
        <Button type="submit" disabled={busy || !request.trim()}>{busy ? "Simulating…" : "Design and simulate"}</Button>
      </form>

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {job && (
        <section className="flex flex-col gap-4 rounded-lg border border-border p-4">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-xs">
            {Object.entries({ ...job.spec, ...job.results }).map(([key, value]) => (
              <div key={key} className="contents">
                <dt className="text-muted-foreground">{key}</dt>
                <dd className="text-foreground">{typeof value === "number" ? +value.toFixed(3) : value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-2">
            {Object.entries(job.files).map(([name, data]) => (
              <Button key={name} type="button" variant="secondary" onClick={() => save(name, data)}>
                <Download data-icon="inline-start" />
                {labels[name] ?? name}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">Unchecked design. A qualified engineer must review it before use.</p>
        </section>
      )}
    </div>
  )
}
