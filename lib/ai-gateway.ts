import { createOpenAICompatible } from "@ai-sdk/openai-compatible"

export const DEFAULT_AI_MODEL = "openai/gpt-4.1-mini"

export class AIGatewayConfigError extends Error {}

export function getAIGatewayConfig() {
  const configuredBaseUrl = process.env.NEON_AI_GATEWAY_BASE_URL?.trim()
  const token = process.env.NEON_AI_GATEWAY_TOKEN?.trim()
  if (!configuredBaseUrl || !token) return null

  let baseUrl: URL
  try {
    baseUrl = new URL(configuredBaseUrl)
  } catch {
    throw new AIGatewayConfigError("NEON_AI_GATEWAY_BASE_URL must be a valid URL.")
  }

  const hostname = baseUrl.hostname.replace(/^\[|\]$/g, "").toLowerCase()
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1"
  if (baseUrl.username || baseUrl.password || baseUrl.search || baseUrl.hash) {
    throw new AIGatewayConfigError("NEON_AI_GATEWAY_BASE_URL must not contain credentials, query parameters, or a fragment.")
  }
  if (baseUrl.protocol !== "https:" && !(baseUrl.protocol === "http:" && isLocal && process.env.NODE_ENV !== "production")) {
    throw new AIGatewayConfigError("Use HTTPS for the AI Gateway. HTTP is allowed only for localhost development.")
  }
  if (process.env.NODE_ENV === "production" && isLocal) {
    throw new AIGatewayConfigError("A deployed console needs a reachable HTTPS AI Gateway URL.")
  }

  baseUrl.pathname = `${baseUrl.pathname.replace(/\/+$/, "")}${baseUrl.pathname.replace(/\/+$/, "").endsWith("/v1") ? "" : "/v1"}`
  return { baseUrl, token }
}

export function getAIGatewayModel() {
  const config = getAIGatewayConfig()
  if (!config) return null

  const provider = createOpenAICompatible({
    name: "neon-ai-gateway",
    baseURL: config.baseUrl.toString().replace(/\/+$/, ""),
    apiKey: config.token,
  })
  return provider(process.env.NEON_AI_GATEWAY_MODEL?.trim() || DEFAULT_AI_MODEL)
}
