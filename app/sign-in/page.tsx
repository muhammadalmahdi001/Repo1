import Image from "next/image"
import { redirect } from "next/navigation"
import { AuthForm } from "@/components/auth/auth-form"
import { getOperatorSession } from "@/lib/auth-guard"

export const dynamic = "force-dynamic"

export default async function SignInPage() {
  if (await getOperatorSession()) redirect("/")

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1fr_0.92fr]">
      <section className="relative hidden min-h-screen items-center justify-center border-r border-border bg-card p-12 lg:flex">
        <Image src="/kesho-logo.png" alt="KESHO compass mark and wordmark" width={320} height={320} className="size-72 object-contain" priority />
        <p className="absolute bottom-10 font-mono text-[10px] tracking-[0.2em] text-muted-foreground">LEARNING, WITH A HUMAN HAND ON THE SWITCH</p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-10">
        <AuthForm mode="sign-in" />
      </section>
    </main>
  )
}
