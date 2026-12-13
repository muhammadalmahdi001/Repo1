import { generateText } from "ai"
import { NextResponse } from "next/server"
import { getOperatorSession } from "@/lib/auth-guard"
import { AIGatewayConfigError, getAIGatewayConfig, getAIGatewayModel } from "@/lib/ai-gateway"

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
    const config = getAIGatewayConfig()
    if (!config) {
      return NextResponse.json({ error: "The Neon AI Gateway is not configured." }, { status: 503 })
    }
    const model = getAIGatewayModel()
    if (!model) {
      return NextResponse.json({ error: "The Neon AI Gateway is not configured." }, { status: 503 })
    }

    const result = await generateText({
      model,
      system: "You are KESHO, a clear and helpful AI assistant for a human-governed learning system. Answer the user's question directly and honestly. Do not claim access to live system data, repositories, or tools unless that information is included in the conversation.",
      prompt: question.trim(),
      maxOutputTokens: 700,
      abortSignal: AbortSignal.timeout(45_000),
    })

    return NextResponse.json({ answer: result.text }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    const gatewayStatus = typeof error === "object" && error !== null && "statusCode" in error ? error.statusCode : undefined
    const message = error instanceof AIGatewayConfigError
      ? error.message
      : error instanceof Error && error.name === "TimeoutError"
        ? "KESHO took too long to answer. Try again in a moment."
        : gatewayStatus === 403
          ? "Neon AI Gateway is not enabled for the current account plan. Enable it in Neon billing or use an account plan with AI Gateway access."
          : gatewayStatus === 401
            ? "Neon AI Gateway rejected its configured token. Check the server-side token."
            : "The AI Gateway could not answer this question. Check the gateway configuration and try again."
    return NextResponse.json({ error: message }, { status: error instanceof AIGatewayConfigError ? 503 : 502, headers: { "Cache-Control": "no-store" } })
  }
}
