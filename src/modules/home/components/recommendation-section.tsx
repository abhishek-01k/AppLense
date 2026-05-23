import { ArrowRight } from "lucide-react"

import type { RecommendationSectionProps } from "@/types"

export function RecommendationSection({
  title,
  description,
  recommendations,
}: RecommendationSectionProps) {
  return (
    <section className="rounded-3xl border bg-card/88 p-6 shadow-xl shadow-primary/5 backdrop-blur">
      <div>
        <p className="text-sm font-medium text-primary">
          {description}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      </div>
      <div className="mt-5 grid gap-4">
        {recommendations.map((recommendation) => (
          <article
            key={recommendation.title}
            className="rounded-2xl border bg-background/72 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h3 className="font-semibold">{recommendation.title}</h3>
              <div className="flex gap-2 text-xs">
                <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">
                  {recommendation.impact} impact
                </span>
                <span className="rounded-full bg-secondary/35 px-2.5 py-1 font-medium text-secondary-foreground">
                  {recommendation.effort} effort
                </span>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {recommendation.recommendation}
            </p>
            <p className="mt-3 rounded-2xl bg-accent/60 p-3 text-xs text-accent-foreground/80">
              Evidence: {recommendation.evidence}
            </p>
            {recommendation.before || recommendation.after ? (
              <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-center">
                <TextExample label="Before" value={recommendation.before} />
                <ArrowRight className="hidden size-4 text-primary md:block" />
                <TextExample label="After" value={recommendation.after} />
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  )
}

function TextExample({
  label,
  value,
}: {
  label: string
  value?: string | null
}) {
  if (!value) {
    return null
  }

  return (
    <div className="rounded-2xl border bg-card/70 p-3">
      <p className="text-xs font-medium tracking-[0.16em] text-primary uppercase">
        {label}
      </p>
      <p className="mt-2 text-sm whitespace-pre-wrap">{value}</p>
    </div>
  )
}
