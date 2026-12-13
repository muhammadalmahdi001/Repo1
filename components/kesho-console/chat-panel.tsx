"use client"

import { FormEvent, KeyboardEvent, useRef, useState } from "react"
import { ArrowUp, Bot, CircleHelp, Sparkles } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Message, MessageContent, MessageHeader } from "@/components/ui/message"
import { MessageScroller, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from "@/components/ui/message-scroller"
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker"
import type { ServiceHealth } from "./console-header"

type ChatMessage = { id: string; role: "user" | "assistant"; content: string; pending?: boolean; error?: boolean }

export function ChatPanel({ health }: { health?: ServiceHealth }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [question, setQuestion] = useState("")
  const [sending, setSending] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const connected = health?.connected ?? false

  async function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = question.trim()
    if (!value || sending || !connected) return

    const userId = crypto.randomUUID()
    const assistantId = crypto.randomUUID()
    setMessages((current) => [
      ...current,
      { id: userId, role: "user", content: value },
      { id: assistantId, role: "assistant", content: "", pending: true },
    ])
    setQuestion("")
    setSending(true)

    try {
      const response = await fetch("/api/kesho/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: value }),
      })
      const body = await response.json()
      if (!response.ok) throw new Error(typeof body.error === "string" ? body.error : "KESHO could not answer this question.")
      setMessages((current) => current.map((message) => message.id === assistantId ? { ...message, content: body.answer, pending: false } : message))
    } catch (error) {
      const message = error instanceof Error ? error.message : "The request failed. Check the AI Gateway configuration and try again."
      setMessages((current) => current.map((item) => item.id === assistantId ? { ...item, content: message, pending: false, error: true } : item))
    } finally {
      setSending(false)
    }
  }

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
      event.preventDefault()
      formRef.current?.requestSubmit()
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground">PRIVATE SERVER-SIDE PROXY</p>
          <h2 className="mt-2 text-3xl font-medium tracking-tight text-foreground">Ask your KESHO model.</h2>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">Questions are sent securely through the configured Neon AI Gateway. Conversation history stays in this browser session.</p>
      </div>

      {!connected && (
        <Alert>
          <CircleHelp aria-hidden="true" />
          <AlertTitle>Connect the AI Gateway to start a conversation.</AlertTitle>
          <AlertDescription>{health?.message ?? "Add NEON_AI_GATEWAY_BASE_URL and NEON_AI_GATEWAY_TOKEN to the Vercel environment."}</AlertDescription>
        </Alert>
      )}

      <Card className="flex min-h-[540px] flex-col overflow-hidden">
        <CardHeader className="border-b border-border">
          <CardTitle className="flex items-center gap-2"><Bot className="size-4 text-muted-foreground" aria-hidden="true" /> KESHO / MODEL CHAT</CardTitle>
          <CardDescription>One question at a time, answered by your connected model service.</CardDescription>
        </CardHeader>
        <CardContent className="flex min-h-0 flex-1 flex-col gap-4 pt-4">
          <MessageScrollerProvider>
            <MessageScroller className="min-h-[300px] flex-1">
              <MessageScrollerViewport aria-label="Conversation messages">
                <MessageScrollerContent className="justify-end px-1 py-3">
                  {messages.length === 0 ? (
                    <MessageScrollerItem>
                      <Empty className="min-h-[300px] border border-dashed border-border bg-background">
                        <EmptyHeader>
                          <EmptyMedia variant="icon"><Sparkles aria-hidden="true" /></EmptyMedia>
                          <EmptyTitle>Start with a question</EmptyTitle>
                          <EmptyDescription>{connected ? "Ask about something in the knowledge available to your model." : "Your conversation will appear here after the model endpoint is connected."}</EmptyDescription>
                        </EmptyHeader>
                      </Empty>
                    </MessageScrollerItem>
                  ) : messages.map((message) => (
                    <MessageScrollerItem key={message.id}>
                      <Message align={message.role === "user" ? "end" : "start"}>
                        <MessageContent>
                          <MessageHeader>{message.role === "user" ? "YOU" : "KESHO"}</MessageHeader>
                          <Bubble align={message.role === "user" ? "end" : "start"} variant={message.role === "user" ? "secondary" : "muted"}>
                            <BubbleContent className="whitespace-pre-wrap">{message.pending ? <Spinner /> : message.content}</BubbleContent>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  ))}
                </MessageScrollerContent>
              </MessageScrollerViewport>
            </MessageScroller>
          </MessageScrollerProvider>

          {messages.some((message) => message.error) && (
            <Marker variant="border" className="text-muted-foreground">
              <MarkerIcon><CircleHelp aria-hidden="true" /></MarkerIcon>
              <MarkerContent>Check the connection and API token in the Credentials panel.</MarkerContent>
            </Marker>
          )}

          <form ref={formRef} onSubmit={sendQuestion} className="flex flex-col gap-2">
            <InputGroup className="min-h-24 rounded-xl bg-background">
              <InputGroupTextarea
                aria-label="Ask KESHO a question"
                value={question}
                onChange={(event) => setQuestion(event.target.value.slice(0, 2_000))}
                onKeyDown={onComposerKeyDown}
                placeholder={connected ? "Ask a question…" : "Connect the model service to enable chat"}
                maxLength={2_000}
                disabled={!connected || sending}
                className="min-h-24 px-4 py-3"
              />
              <InputGroupAddon align="block-end" className="justify-between border-t border-border px-3 py-2">
                <span className="font-mono text-[10px] text-muted-foreground">SHIFT + ENTER FOR A NEW LINE · {question.length}/2000</span>
                <InputGroupButton type="submit" variant="default" size="icon-sm" aria-label="Send question" disabled={!connected || sending || !question.trim()}>
                  {sending ? <Spinner /> : <ArrowUp data-icon="inline-start" />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <p className="text-center text-[11px] text-muted-foreground">Your conversation stays in this browser session only.</p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
