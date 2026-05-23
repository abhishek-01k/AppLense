import { Check, Loader2 } from "lucide-react"

import type { ProgressTimelineProps } from "@/types"

export function ProgressTimeline({
  items,
  percent,
  isRunning,
}: ProgressTimelineProps) {
  if (items.length === 0) {
    return null
  }

  const boundedPercent = Math.min(100, Math.max(0, Math.round(percent)))
  const currentStepIndex = Math.max(0, items.length - 1)

  return (
    <section className="rounded-3xl border bg-card/88 p-5 shadow-xl shadow-primary/5 backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-medium text-primary">
          {isRunning ? <Loader2 className="size-4 animate-spin" /> : null}
          Audit progress
        </div>
        <div className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          {boundedPercent}%
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-linear-to-r from-primary to-secondary transition-all duration-500 ease-out"
          style={{ width: `${boundedPercent}%` }}
        />
      </div>

      <div className="mt-4 space-y-3">
        {items.map((item, index) => {
          const isCurrent = isRunning && index === currentStepIndex
          const isDone = !isRunning || index < currentStepIndex

          return (
            <div key={`${item}-${index}`} className="flex gap-3 text-sm">
              <div
                className={[
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                  isDone
                    ? "bg-transparent text-emerald-500"
                    : isCurrent
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground",
                ].join(" ")}
              >
                {isDone ? (
                  <Check className="size-3.5" />
                ) : (
                  <span
                    className={[
                      "size-2 rounded-full",
                      isCurrent ? "animate-pulse bg-primary" : "bg-current",
                    ].join(" ")}
                  />
                )}
              </div>
              <p
                className={
                  isCurrent
                    ? "font-medium text-foreground"
                    : "text-muted-foreground"
                }
              >
                {item}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
