"use client"

import { useEffect, useRef } from "react"
import { ArrowDown, SendHorizonal, Sparkles, Wand2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { UseAsoAuditResult } from "@/types"

import { AppPreviewCard } from "./app-preview-card"

type ChatPanelProps = UseAsoAuditResult & {
  onViewReport: () => void
  llmModelLabel: string
}

export function ChatPanel(props: ChatPanelProps) {
  const {
    appUrl,
    setAppUrl,
    status,
    chatEntries,
    canSubmit,
    handleMessage,
    runAudit,
    onViewReport,
    llmModelLabel,
  } = props
  const chatListRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chatList = chatListRef.current
    if (!chatList) return

    requestAnimationFrame(() => {
      chatList.scrollTo({
        top: chatList.scrollHeight,
        behavior: "smooth",
      })
    })
  }, [chatEntries])

  return (
    <aside className="relative mx-auto flex h-[min(680px,calc(100svh-3rem))] min-h-[560px] max-w-4xl flex-col overflow-hidden rounded-[2.5rem] border bg-card/88 p-4 shadow-2xl shadow-primary/15 backdrop-blur-xl">
      <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-br from-primary/15 via-secondary/15 to-transparent" />
      <div className="relative flex items-center gap-3 border-b border-border/70 pb-4">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
          <Sparkles className="size-5" />
        </div>
        <div>
          <h1 className="font-semibold tracking-tight">AppLense</h1>
          <p className="text-sm text-muted-foreground">
            AI-powered ASO auditor
          </p>
        </div>
        <div className="ml-auto max-w-[46%] truncate rounded-full bg-secondary/35 px-3 py-1 text-xs font-medium text-secondary-foreground">
          LLM: {llmModelLabel}
        </div>
      </div>

      <div
        ref={chatListRef}
        className="relative min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain py-5 pr-1"
      >
        {chatEntries.map((entry) => {
          if (entry.type === "message") {
            return (
              <div
                key={entry.id}
                className={cn(
                  "max-w-[88%] rounded-3xl px-4 py-3 text-sm leading-6 shadow-sm md:max-w-[76%]",
                  entry.message.role === "user"
                    ? "ml-auto bg-primary text-primary-foreground shadow-primary/20"
                    : "border bg-background/75"
                )}
              >
                {entry.message.content}
              </div>
            )
          }

          if (entry.type === "preview") {
            return (
              <AppPreviewCard
                key={entry.id}
                preview={entry.preview}
                isAuditing={status === "auditing"}
                onConfirm={runAudit}
              />
            )
          }

          return (
            <section
              key={entry.id}
              className="max-w-[92%] rounded-3xl border bg-background/85 p-5 shadow-lg shadow-primary/10 md:max-w-[78%]"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">
                    Short audit summary
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                    {entry.audit.overallScore}/100 for {entry.audit.appName}
                  </h2>
                </div>
                <div className="rounded-2xl bg-primary px-4 py-3 text-center text-primary-foreground shadow-lg shadow-primary/25">
                  <p className="text-2xl font-semibold">
                    {entry.audit.overallScore}
                  </p>
                  <p className="text-[10px] tracking-[0.2em] uppercase opacity-80">
                    score
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                {entry.audit.summary}
              </p>
              <Button className="mt-5 rounded-2xl" onClick={onViewReport}>
                See whole summary
                <ArrowDown />
              </Button>
            </section>
          )
        })}
      </div>

      <form
        className="relative flex gap-2 border-t border-border/70 pt-4"
        onSubmit={(event) => {
          event.preventDefault()
          void handleMessage()
        }}
      >
        <input
          value={appUrl}
          onChange={(event) => setAppUrl(event.target.value)}
          placeholder="Say hi, or paste an App Store URL to audit..."
          className="min-w-0 flex-1 rounded-2xl border bg-background/85 px-4 py-3 text-sm shadow-inner ring-ring/35 transition outline-none placeholder:text-muted-foreground/70 focus:ring-4"
        />
        <Button
          size="lg"
          disabled={!canSubmit}
          className="h-auto rounded-2xl px-4"
        >
          {status === "previewing" || status === "auditing" ? (
            <Wand2 className="animate-pulse" />
          ) : (
            <SendHorizonal />
          )}
          Analyze
        </Button>
      </form>
    </aside>
  )
}
