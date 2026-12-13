import { Check, ExternalLink, KeyRound, Shield, Terminal } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const repositories = [
  {
    name: "KESHO learner",
    url: "https://github.com/muhammadalmahdi001/kesho/settings/secrets/actions",
    secrets: ["HF_TOKEN", "KESHO_BOT_TOKEN", "KAGGLE_USERNAME / KAGGLE_KEY (GPU mode only)"],
    variables: ["KESHO_CONTROL_URL", "KESHO_TRAINER_MODE (optional)"],
  },
  {
    name: "KESHO guardian",
    url: "https://github.com/muhammadalmahdi001/kesho-guardian/settings/secrets/actions",
    secrets: ["GUARDIAN_TOKEN", "GEMINI_API_KEY"],
    variables: ["KESHO_REPO", "KESHO_CONTROL_URL", "AUTHOR_LOGINS", "GUARDIAN_LOGIN", "GUARDIAN_MODE (leave unset for dry run)"],
  },
]

function SecretRow({ name, location, detail }: { name: string; location: string; detail: string }) {
  return (
    <div className="grid gap-2 border-t border-border py-4 sm:grid-cols-[minmax(150px,0.7fr)_minmax(180px,1fr)_1.6fr] sm:items-start sm:gap-5">
      <code className="font-mono text-xs text-foreground">{name}</code>
      <span className="text-xs text-muted-foreground">{location}</span>
      <span className="text-sm leading-relaxed text-muted-foreground">{detail}</span>
    </div>
  )
}

export function CredentialsPanel() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="max-w-2xl">
        <p className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground">KEYS STAY WITH THEIR SERVICE</p>
        <h2 className="mt-3 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">Credentials never belong in the console.</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">This UI does not collect, display, or store tokens. Add each credential only to the service that consumes it.</p>
      </div>

      <Alert>
        <Shield aria-hidden="true" />
        <AlertTitle>Never paste a secret into a chat, source file, or browser form.</AlertTitle>
        <AlertDescription>Use GitHub Actions secrets for automation credentials and Vercel environment variables for the server-side connection from this console to the Neon AI Gateway.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <Shield aria-hidden="true" />
        <AlertTitle>Email ownership verification is not configured.</AlertTitle>
        <AlertDescription>The operator email allowlist narrows signup, but it does not prove an applicant owns that mailbox. Keep this deployment access-protected; add a verification-email provider before enabling public self-service registration.</AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>GitHub Actions</CardTitle>
          <CardDescription>Open each repository’s Actions secrets page to add its keys. Use repository-scoped, fine-grained GitHub tokens with expiry.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 lg:grid-cols-2">
            {repositories.map((repository) => (
              <section key={repository.name} className="rounded-lg border border-border bg-background p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">{repository.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Repository secrets and variables</p>
                  </div>
                  <a className="inline-flex items-center gap-1 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" href={repository.url} target="_blank" rel="noreferrer">
                    Open settings <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                </div>
                <div className="mt-5">
                  <p className="mb-2 font-mono text-[10px] tracking-[0.16em] text-muted-foreground">ACTIONS SECRETS</p>
                  <div className="flex flex-wrap gap-2">
                    {repository.secrets.map((secret) => <Badge key={secret} variant="secondary" className="font-mono text-[10px]">{secret}</Badge>)}
                  </div>
                </div>
                <div className="mt-4">
                  <p className="mb-2 font-mono text-[10px] tracking-[0.16em] text-muted-foreground">ACTIONS VARIABLES</p>
                  <div className="flex flex-wrap gap-2">
                    {repository.variables.map((variable) => <Badge key={variable} variant="outline" className="font-mono text-[10px]">{variable}</Badge>)}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Console → Neon AI Gateway</CardTitle>
          <CardDescription>These values configure the server-side AI connection. They are read only by Next.js route handlers and are never sent to the browser.</CardDescription>
        </CardHeader>
        <CardContent>
          <SecretRow name="NEON_AI_GATEWAY_BASE_URL" location="Vercel → Settings → Environment Variables" detail="HTTPS base URL for the OpenAI-compatible Neon AI Gateway. Use the gateway API base URL, including /v1 when required by your gateway." />
          <SecretRow name="NEON_AI_GATEWAY_TOKEN" location="Vercel → Settings → Environment Variables" detail="Gateway bearer token. Keep it as a sensitive server-only variable; it is never exposed to the browser." />
          <SecretRow name="NEON_AI_GATEWAY_MODEL" location="Optional Vercel environment variable" detail="Optional model identifier. Defaults to openai/gpt-4.1-mini." />
          <SecretRow name="BETTER_AUTH_SECRET" location="Vercel environment variables" detail="Random session-signing secret (32+ characters). Keep it server-side and never commit it. It is already configured for this project." />
          <SecretRow name="KESHO_ALLOWED_EMAILS" location="Vercel environment variables" detail="Comma-separated operator email allowlist. Only these addresses can register or access the console." />
          <SecretRow name="DATABASE_URL" location="Neon integration" detail="Injected by the connected Neon integration and used for Better Auth accounts and sessions. Do not duplicate it in source or expose it to the browser." />
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><KeyRound className="size-4" aria-hidden="true" /> Signing key</CardTitle>
            <CardDescription>The heartbeat private key is the off-switch authority.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">Keep <code className="font-mono text-foreground">control.key</code> on your own device with restrictive file permissions. Never put it in GitHub, Vercel, this console, or a cloud server. Only the signed heartbeat and public key belong in the public control repo.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Terminal className="size-4" aria-hidden="true" /> Optional GPU training</CardTitle>
            <CardDescription>Kaggle credentials are needed only when you deliberately enable LLM training.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">Store <code className="font-mono text-foreground">KAGGLE_USERNAME</code> and <code className="font-mono text-foreground">KAGGLE_KEY</code> as learner-repository Actions secrets. Leave them out for the default BM25 CPU mode.</p>
          </CardContent>
        </Card>
      </div>

      <p className="inline-flex items-center gap-2 text-xs text-muted-foreground"><Check className="size-3.5" aria-hidden="true" /> Tokens are not stored in localStorage or persisted by this frontend.</p>
    </div>
  )
}
