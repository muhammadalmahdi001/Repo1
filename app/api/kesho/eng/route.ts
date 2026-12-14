import { NextResponse } from "next/server"
import { getOperatorSession } from "@/lib/auth-guard"

export const dynamic = "force-dynamic"
export const maxDuration = 300

const noStore = { "Cache-Control": "no-store" }
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: noStore })

export async function POST(req: Request) {
  if (!(await getOperatorSession())) return fail("Unauthorized", 401)

  const url = process.env.KESHO_ENG_URL?.trim().replace(/\/+$/, "")
  const token = process.env.KESHO_ENG_TOKEN?.trim()
  if (!url?.startsWith("https://") || !token) return fail("Set KESHO_ENG_URL (https) and KESHO_ENG_TOKEN in Vercel.", 503)

  const body = await req.json().catch(() => null)
  const request = typeof body?.request === "string" ? body.request.trim() : ""
  if (!request || request.length > 300) return fail("Enter a request of up to 300 characters.", 400)

  try {
    const res = await fetch(`${url}/eng`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ request, optimise: body.optimise === true }),
      cache: "no-store",
      signal: AbortSignal.timeout(290_000),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => null)
      return fail(data?.error ?? "The engineering service returned an error.", res.status === 429 ? 429 : 502)
    }
    // Stream the result through: reports can exceed the size limit for buffered responses.
    return new Response(res.body, { headers: { ...noStore, "Content-Type": "application/json" } })
  } catch {
    return fail("Could not reach the engineering service. It may be waking up; try again in a minute.", 502)
  }
}
