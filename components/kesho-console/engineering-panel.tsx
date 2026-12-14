"use client"

import { FormEvent, useState } from "react"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"

type Job = { spec: Record<string, string | number>; results: Record<string, number>; files: Record<string, string> }
type Turn = { id: number; request: string; job?: Job; error?: string }

const files: Record<string, [label: string, type: string]> = {
  "simulation_report.pdf": ["Report (PDF)", "application/pdf"],
  "simulation_report.docx": ["Report (Word)", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  "drawing.pdf": ["Drawing (PDF)", "application/pdf"],
  "drawing.dxf": ["Drawing (DXF)", "application/octet-stream"],
  "part.step": ["3D model (STEP)", "application/octet-stream"],
}

const PART = /bracket|plate|tube|pipe|pressure vessel|heat\s*sink/i
const NUM = "\\d+(?:\\.\\d+)?\\s*"
// Values a follow-up can replace; each is removed from the old request when the new one sets it.
const FIELDS = [
  "alumini?um|steel|titanium|copper|\\bpla\\b",
  NUM + "k?n\\b",
  NUM + "w\\b",
  NUM + "mm\\s*long",
  NUM + "mm\\s*wide",
  NUM + "mm\\s*(?:high|tall)",
  NUM + "mm\\s*hole",
  NUM + "mm\\s*(?:inner )?radius",
  NUM + "(?:bar|mpa)\\b",
  "(?:sf|safety(?: factor)?)\\s*" + NUM,
  "max\\s*" + NUM + "c?\\b",
  "\\bh\\s*" + NUM,
]

/** "make it 150 mm long" keeps the previous part and changes only the length. */
function merge(previous: string, next: string) {
  if (!previous || PART.test(next)) return next
  const kept = FIELDS.reduce(
    (text, field) => (new RegExp(field, "i").test(next) ? text.replace(new RegExp(field, "gi"), "") : text),
    previous,
  )
  return `${next} ${kept}`.replace(/\s+/g, " ").trim()
}

function save(name: string, data: string) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
  const href = URL.createObjectURL(new Blob([bytes], { type: files[name]?.[1] ?? "application/octet-stream" }))
  const link = document.createElement("a")
  link.href = href
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(href), 10_000)
}

export function EngineeringPanel() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [message, setMessage] = useState("")
  const [design, setDesign] = useState("")
  const [optimise, setOptimise] = useState(false)
  const [busy, setBusy] = useState(false)

  async function send(event: FormEvent) {
    event.preventDefault()
    const text = message.trim()
    if (!text || busy) return
    const id = Date.now()
    const request = merge(design, text)
    const update = (turn: Partial<Turn>) => setTurns((all) => all.map((t) => (t.id === id ? { ...t, ...turn } : t)))
    setTurns((all) => [...all, { id, request: text }])
    setMessage("")

    if (!PART.test(request)) {
      update({ error: "Name a part first: bracket, plate, tube or heat sink. For example: aluminium bracket 500 N 120 mm long." })
      return
    }
    if (request.length > 300) {
      update({ error: "That is over 300 characters. Name the part again with its values to start fresh." })
      return
    }

    setBusy(true)
    try {
      const res = await fetch("/api/kesho/eng", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request, optimise }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.files) throw new Error(data?.error ?? "The job failed or timed out. Try again.")
      setDesign(request)
      update({ job: data })
    } catch (e) {
      update({ error: e instanceof Error ? e.message : "The job failed." })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <p className="text-sm text-muted-foreground">
        Describe a bracket, plate, tube or heat sink with its loads and sizes. Then ask for changes, such as “make it 150 mm long”.
      </p>

      <div className="flex flex-col gap-4" aria-live="polite">
        {turns.map((turn) => (
          <div key={turn.id} className="flex flex-col gap-2">
            <p className="ml-auto max-w-[85%] rounded-lg bg-secondary px-3 py-2 text-sm">{turn.request}</p>
            {turn.error && <p role="alert" className="text-sm text-destructive">{turn.error}</p>}
            {!turn.job && !turn.error && <p className="text-sm text-muted-foreground">Designing and simulating. The first run can take a few minutes.</p>}
            {turn.job && (
              <section className="flex flex-col gap-3 rounded-lg border border-border p-4">
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-xs">
                  {Object.entries({ ...turn.job.spec, ...turn.job.results }).map(([key, value]) => (
                    <div key={key} className="contents">
                      <dt className="text-muted-foreground">{key}</dt>
                      <dd>{typeof value === "number" ? +value.toFixed(3) : value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(turn.job.files).map(([name, data]) => (
                    <Button key={name} type="button" variant="secondary" onClick={() => save(name, data)}>
                      <Download data-icon="inline-start" />
                      {files[name]?.[0] ?? name}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">Unchecked design. A qualified engineer must review it before use.</p>
              </section>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={send} className="flex flex-col gap-3">
        <label htmlFor="eng-message" className="sr-only">Message to KESHO</label>
        <textarea id="eng-message" value={message} maxLength={300} rows={3} onChange={(e) => setMessage(e.target.value)} placeholder="aluminium bracket 500 N 120 mm long sf 2" className="rounded-lg border border-border bg-background p-3 text-base text-foreground sm:text-sm" />
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={optimise} onChange={(e) => setOptimise(e.target.checked)} />
          Optimise for lower mass (slow; not for heat sinks)
        </label>
        <Button type="submit" disabled={busy || !message.trim()}>{busy ? "Simulating…" : "Send"}</Button>
      </form>
    </div>
  )
}
