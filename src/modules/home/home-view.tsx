"use client"

import { useEffect, useRef, useState } from "react"
import {
  AlertCircle,
  ArrowDown,
  BadgeCheck,
  BarChart3,
  MessageSquareText,
  SearchCheck,
  Sparkles,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useAsoAudit } from "@/hooks/use-aso-audit"

import {
  ChatPanel,
  CompetitorTable,
  ProgressTimeline,
  RecommendationSection,
  ScoreCard,
} from "./components"

export function HomeView() {
  const auditState = useAsoAudit()
  const { audit, progress, progressPercent, status, error, reset } = auditState
  const [llmModelLabel, setLlmModelLabel] = useState("loading...")
  const chatSectionRef = useRef<HTMLElement>(null)
  const reportSectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    let isMounted = true

    async function loadLlmModel() {
      try {
        const response = await fetch("/api/llm-model")
        if (!response.ok) throw new Error("Unable to load LLM model.")

        const model = (await response.json()) as {
          providerId?: unknown
          modelId?: unknown
        }

        if (
          isMounted &&
          typeof model.providerId === "string" &&
          typeof model.modelId === "string"
        ) {
          setLlmModelLabel(`${model.providerId}/${model.modelId}`)
        }
      } catch {
        if (isMounted) setLlmModelLabel("unavailable")
      }
    }

    void loadLlmModel()

    return () => {
      isMounted = false
    }
  }, [])

  function scrollToChat() {
    chatSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }

  function scrollToReport() {
    reportSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }

  return (
    <main className="relative min-h-svh overflow-hidden bg-background">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_8%_12%,--theme(--color-primary/22),transparent_30%),radial-gradient(circle_at_88%_6%,--theme(--color-secondary/30),transparent_28%),radial-gradient(circle_at_50%_58%,--theme(--color-accent/44),transparent_32%),linear-gradient(135deg,--theme(--color-background),--theme(--color-background)_45%,--theme(--color-muted/55))]" />
      <div className="absolute top-16 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

      <section className="mx-auto flex min-h-svh max-w-7xl flex-col justify-center px-4 py-10 md:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.04fr_0.96fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-primary shadow-sm backdrop-blur">
              <Sparkles className="size-3.5" />
              Apple App Store Optimization
            </div>
            <h1 className="mt-6 max-w-5xl text-5xl font-semibold tracking-[-0.06em] text-balance md:text-7xl lg:text-8xl">
              Audit your app store presence like a growth team.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground md:text-xl">
              Paste an App Store URL and get a concise audit summary in chat,
              then open a detailed report with scores, competitors, and
              prioritized ASO recommendations.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                className="h-11 rounded-2xl px-5 "
                onClick={scrollToChat}
              >
                Start the audit
                <ArrowDown />
              </Button>
              <div className="flex items-center gap-2 rounded-2xl border bg-card/70 px-4 py-3 text-sm font-medium shadow-sm backdrop-blur">
                <BadgeCheck className="size-4 text-primary" />
                Chat first, report after
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -top-10 right-8 h-40 w-40 rounded-full bg-secondary/40 blur-3xl" />
            <div className="absolute -bottom-10 left-8 h-48 w-48 rounded-full bg-primary/25 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2.5rem] border bg-card/80 p-4 shadow-2xl shadow-primary/15 backdrop-blur-xl">
              <div className="rounded-[2rem] border bg-background/70 p-4 shadow-inner">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium tracking-[0.22em] text-primary uppercase">
                      Live audit desk
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                      From URL to action plan
                    </h2>
                  </div>
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
                    <MessageSquareText className="size-5" />
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {[
                    {
                      icon: SearchCheck,
                      label: "Listing scan",
                      copy: "Metadata, ratings, screenshots, and reviews.",
                    },
                    {
                      icon: BarChart3,
                      label: "Competitive score",
                      copy: "Weighted ASO dimensions with evidence.",
                    },
                    {
                      icon: Sparkles,
                      label: "Growth moves",
                      copy: "Quick wins and strategic changes ranked by effort.",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex gap-3 rounded-3xl border bg-card/80 p-4 shadow-sm"
                    >
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <item.icon className="size-5" />
                      </div>
                      <div>
                        <p className="font-semibold">{item.label}</p>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">
                          {item.copy}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-3xl bg-linear-to-br from-primary to-primary/80 p-5 text-primary-foreground shadow-2xl shadow-primary/25">
                  <p className="text-sm opacity-80">Example output</p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight">
                    82/100
                  </p>
                  <p className="mt-2 text-sm opacity-85">
                    Strong foundation. Biggest lift: keyword clarity and
                    screenshot story.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        ref={chatSectionRef}
        className="mx-auto max-w-5xl scroll-mt-6 px-4 py-16 md:px-8"
      >
        <div className="mb-6 text-center">
          <p className="text-sm font-medium tracking-[0.2em] text-primary uppercase">
            Audit chat
          </p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            Start with a focused conversation.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            The chat confirms the app, runs the audit, and gives you the short
            summary first. Use the report button when you are ready for the full
            analysis.
          </p>
        </div>

        <ChatPanel
          {...auditState}
          llmModelLabel={llmModelLabel}
          onViewReport={scrollToReport}
        />
      </section>

      <section
        ref={reportSectionRef}
        className="mx-auto max-w-7xl scroll-mt-6 px-4 pb-20 md:px-8"
      >
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium tracking-[0.2em] text-primary uppercase">
              Detailed analysis
            </p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight">
              Full ASO report
            </h2>
          </div>
          {audit ? (
            <Button variant="outline" className="rounded-2xl" onClick={reset}>
              Audit another app
            </Button>
          ) : null}
        </div>

        <div className="space-y-6">
          {error ? (
            <section className="rounded-3xl border border-destructive/30 bg-destructive/10 p-5 text-destructive shadow-lg shadow-destructive/10 backdrop-blur">
              <div className="flex items-center gap-2 font-medium">
                <AlertCircle className="size-4" />
                Audit error
              </div>
              <p className="mt-2 text-sm">{error}</p>
              <Button className="mt-4" variant="outline" onClick={reset}>
                Try another URL
              </Button>
            </section>
          ) : null}

          <ProgressTimeline
            items={progress}
            percent={progressPercent}
            isRunning={status === "auditing" || status === "previewing"}
          />

          {audit ? (
            <>
              <ScoreCard audit={audit} />
              <CompetitorTable competitors={audit.competitorComparison} />
              <RecommendationSection
                title="Quick Wins"
                description="High-impact changes implementable today"
                recommendations={audit.quickWins}
              />
              <RecommendationSection
                title="High-Impact Changes"
                description="Bigger changes worth planning next"
                recommendations={audit.highImpactChanges}
              />
              <RecommendationSection
                title="Strategic Recommendations"
                description="Longer-term ASO growth opportunities"
                recommendations={audit.strategicRecommendations}
              />
              {audit.caveats.length > 0 ? (
                <section className="rounded-3xl border bg-card/85 p-6 shadow-xl shadow-primary/5 backdrop-blur">
                  <h2 className="text-xl font-semibold">Caveats</h2>
                  <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                    {audit.caveats.map((caveat) => (
                      <li key={caveat}>{caveat}</li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </>
          ) : (
            <section className="rounded-[2rem] border bg-card/80 p-8 text-center shadow-2xl shadow-primary/10 backdrop-blur-xl">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <BarChart3 className="size-6" />
              </div>
              <h3 className="mt-5 text-2xl font-semibold tracking-tight">
                Your detailed report will appear here.
              </h3>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                Run an audit in the chat above to unlock the scorecard,
                recommendation sections, competitor comparison, and caveats.
              </p>
            </section>
          )}
        </div>
      </section>
    </main>
  )
}
