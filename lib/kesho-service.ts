export type KeshoServiceConfig = {
  baseUrl: URL
  token?: string
}

export class KeshoServiceConfigError extends Error {}

export function getKeshoServiceConfig(): KeshoServiceConfig | null {
  const configuredUrl = process.env.KESHO_API_URL?.trim()
  if (!configuredUrl) return null

  let baseUrl: URL
  try {
    baseUrl = new URL(configuredUrl)
  } catch {
    throw new KeshoServiceConfigError("KESHO_API_URL must be a valid URL.")
  }

  if (baseUrl.username || baseUrl.password || baseUrl.search || baseUrl.hash) {
    throw new KeshoServiceConfigError("KESHO_API_URL must not contain credentials, query parameters, or a fragment.")
  }

  const hostname = baseUrl.hostname.replace(/^\[|\]$/g, "").toLowerCase()
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1"
  if (baseUrl.protocol !== "https:" && !(baseUrl.protocol === "http:" && isLocal && process.env.NODE_ENV !== "production")) {
    throw new KeshoServiceConfigError("Use HTTPS for remote KESHO_API_URL endpoints. HTTP is allowed only for localhost development.")
  }

  if (process.env.NODE_ENV === "production" && isLocal) {
    throw new KeshoServiceConfigError("A deployed console needs an HTTPS KESHO_API_URL reachable from Vercel.")
  }

  const token = process.env.KESHO_API_TOKEN?.trim()
  if (!isLocal && !token) {
    throw new KeshoServiceConfigError("Set KESHO_API_TOKEN in the Vercel environment and on the KESHO API host.")
  }

  return { baseUrl, token }
}

export function getKeshoEndpoint(config: KeshoServiceConfig, path: "health" | "ask"): URL {
  const base = new URL(config.baseUrl)
  base.pathname = `${base.pathname.replace(/\/+$/, "")}/${path}`
  base.search = ""
  base.hash = ""
  return base
}

export function getKeshoHeaders(config: KeshoServiceConfig): HeadersInit {
  return config.token ? { Authorization: `Bearer ${config.token}` } : {}
}
