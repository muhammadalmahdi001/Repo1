"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { authClient } from "@/lib/auth-client"

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [pending, setPending] = useState(false)
  const isSignUp = mode === "sign-up"

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setErrorMessage("")
    try {
      const result = isSignUp
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password })
      if (result.error) {
        setErrorMessage(isSignUp ? "Could not create this account. Check the allowlisted operator email and try again." : "Could not sign in. Check your email and password, then try again.")
        return
      }
      router.replace("/")
      router.refresh()
    } catch {
      setErrorMessage("Authentication is unavailable right now. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <Image src="/kesho-logo.png" alt="KESHO" width={64} height={64} className="mb-5 size-14 rounded-lg object-cover" priority />
        <p className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground">KESHO / PRIVATE CONSOLE</p>
        <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground">{isSignUp ? "Create operator access" : "Welcome back"}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{isSignUp ? "Only addresses on the operator allowlist can register. Email ownership verification is not enabled." : "Sign in to reach the KESHO control room."}</p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-5">
        <FieldGroup className="flex flex-col gap-4">
          {isSignUp && (
            <Field>
              <FieldLabel htmlFor="name">Operator name</FieldLabel>
              <Input id="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value.slice(0, 120))} maxLength={120} required />
            </Field>
          )}
          <Field>
            <FieldLabel htmlFor="email">Operator email</FieldLabel>
            <Input id="email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value.slice(0, 254))} maxLength={254} required />
            <FieldDescription>Must match an address in KESHO_ALLOWED_EMAILS.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input id="password" type="password" autoComplete={isSignUp ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value.slice(0, 128))} minLength={12} maxLength={128} required />
            {isSignUp && <FieldDescription>Use at least 12 characters. Passwords are hashed by Better Auth.</FieldDescription>}
          </Field>
        </FieldGroup>

        {errorMessage && (
          <Alert variant="destructive">
            <AlertTitle>Could not complete authentication</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" size="lg" disabled={pending} className="w-full justify-between">
          <span>{pending ? "Checking access…" : isSignUp ? "Create account" : "Sign in"}</span>
          {pending ? <Spinner data-icon="inline-end" /> : <ArrowRight data-icon="inline-end" />}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isSignUp ? "Already have access? " : "New operator? "}
        <Link className="font-medium text-foreground underline-offset-4 hover:underline" href={isSignUp ? "/sign-in" : "/sign-up"}>
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  )
}
