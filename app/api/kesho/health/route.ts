import { NextResponse } from "next/server"
import { getOperatorSession } from "@/lib/auth-guard"
import { getKeshoEndpoint, getKeshoHeaders, getKeshoServiceConfig, KeshoServiceConfigError } from "@/lib/kesho-service"

export const dynamic = "force-dynamic"

export async function GET() {
  if (!(await getOperatorSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } })
  }

  try {
    const config = getKeshoServiceConfig()
    if (!config) {
      return NextResponse.json({ configured: false, connected: false, message: "Add KESHO_API_URL to the Vercel project environment to connect a model service." }, { headers: { "Cache-Control": "no-store" } })
    }

    const response = await fetch(getKeshoEndpoint(config, "health"), {
      headers: getKeshoHeaders(config),
      cache: "no-store",
      signal: AbortSignal.timeout(4_000),
    })
    if (!response.ok) {
      return NextResponse.json({ configured: true, connected: false, message: "The KESHO service did not report healthy." }, { headers: { "Cache-Control": "no-store" } })
    }

    const body = await response.json().catch(() => null)
    const connected = body?.status === "ok"
    return NextResponse.json({
      configured: true,
      connected,
      message: connected ? "KESHO model service is responding." : "The KESHO service returned an unexpected health response.",
    }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    const message = error instanceof KeshoServiceConfigError
      ? error.message
      : "Could not reach the configured KESHO service. Check its HTTPS endpoint and availability."
    return NextResponse.json({ configured: Boolean(process.env.KESHO_API_URL), connected: false, message }, { headers: { "Cache-Control": "no-store" } })
  }
}
