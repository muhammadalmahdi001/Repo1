import { NextResponse } from "next/server"
import { getOperatorSession } from "@/lib/auth-guard"
import { getKeshoEndpoint, getKeshoHeaders, getKeshoServiceConfig, KeshoServiceConfigError } from "@/lib/kesho-service"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  if (!(await getOperatorSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } })
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0)
  if (contentLength > 10_000) {
    return NextResponse.json({ error: "Question is too large." }, { status: 413 })
  }

  let question: unknown
  try {
    const rawBody = await request.text()
    if (new TextEncoder().encode(rawBody).byteLength > 10_000) {
      return NextResponse.json({ error: "Question is too large." }, { status: 413 })
    }
    const body = JSON.parse(rawBody) as { question?: unknown }
    question = body.question
  } catch {
    return NextResponse.json({ error: "Send a JSON object with a question." }, { status: 400 })
  }

  if (typeof question !== "string" || !question.trim() || question.length > 2_000) {
    return NextResponse.json({ error: "Question must be 1–2,000 characters." }, { status: 400 })
  }

  try {
    const config = getKeshoServiceConfig()
    if (!config) {
      return NextResponse.json({ error: "KESHO_API_URL is not configured." }, { status: 503 })
    }

    const response = await fetch(getKeshoEndpoint(config, "ask"), {
      method: "POST",
      headers: { ...getKeshoHeaders(config), "Content-Type": "application/json" },
      body: JSON.stringify({ question: question.trim() }),
      cache: "no-store",
      signal: AbortSignal.timeout(45_000),
    })
    if (!response.ok) {
      return NextResponse.json({ error: response.status === 401 ? "The KESHO API rejected its configured token." : "The KESHO API could not answer this question." }, { status: 502 })
    }

    const result = await response.json().catch(() => null)
    if (typeof result?.answer !== "string") {
      return NextResponse.json({ error: "The KESHO API returned an invalid response." }, { status: 502 })
    }
    return NextResponse.json({ answer: result.answer }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    const message = error instanceof KeshoServiceConfigError
      ? error.message
      : error instanceof Error && error.name === "TimeoutError"
        ? "KESHO took too long to answer. Try again in a moment."
        : "The KESHO service is unavailable. Check the endpoint and try again."
    return NextResponse.json({ error: message }, { status: error instanceof KeshoServiceConfigError ? 503 : 502 })
  }
}
