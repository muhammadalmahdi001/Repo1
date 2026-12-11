import { redirect } from "next/navigation"
import { KeshoConsole } from "@/components/kesho-console/kesho-console"
import { getOperatorSession } from "@/lib/auth-guard"

export const dynamic = "force-dynamic"

export default async function Home() {
  const session = await getOperatorSession()
  if (!session) redirect("/sign-in")
  return <KeshoConsole userEmail={session.user.email} />
}
