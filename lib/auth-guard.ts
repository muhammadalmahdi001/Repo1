import { headers } from "next/headers"
import { auth, isAllowedOperatorEmail } from "@/lib/auth"

export async function getOperatorSession() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user || !isAllowedOperatorEmail(session.user.email)) return null
  return session
}
