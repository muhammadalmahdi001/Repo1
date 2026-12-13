import { NextResponse } from "next/server"
import { getOperatorSession } from "@/lib/auth-guard"
import { AIGatewayConfigError, getAIGatewayConfig } from "@/lib/ai-gateway"

export const dynamic = "force-dynamic"

export async function GET() {
  if (!(await getOperatorSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } })
  }

  try {
    const config = getAIGatewayConfig()
    if (!config) {
      return NextResponse.json({
        configured: false,
        connected: false,
        message: "Add NEON_AI_GATEWAY_BASE_URL and NEON_AI_GATEWAY_TOKEN to the Vercel environment.",
      }, { headers: { "Cache-Control": "no-store" } })
    }

    const modelsUrl = new URL(`${config.baseUrl.toString().replace(/\/+$/, "")}/models`)
    const response = await fetch(modelsUrl, {
      headers: { Authorization: `Bearer ${config.token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(4_000),
    })

    const connected = response.ok
    const message = connected
      ? "Neon AI Gateway is reachable and ready for model requests."
      : response.status === 403
        ? "Neon AI Gateway is not enabled for the current account plan. Enable it in Neon billing or use an account plan with AI Gateway access."
        : response.status === 401
          ? "Neon AI Gateway rejected its configured token. Check the server-side token."
          : "Could not verify Neon AI Gateway availability. Check its status and configuration."

    return NextResponse.json({ configured: true, connected, message }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    const message = error instanceof AIGatewayConfigError
      ? error.message
      : error instanceof Error && error.name === "TimeoutError"
        ? "Neon AI Gateway did not respond in time. Try again later."
        : "Could not reach Neon AI Gateway. Check its URL and availability."
    return NextResponse.json({
      configured: true,
      connected: false,
      message,
    }, { headers: { "Cache-Control": "no-store" } })
  }
}
