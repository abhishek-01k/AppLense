"use client"

import * as React from "react"
import { AlertCircle, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type ToastVariant = "error"

type Toast = {
  id: string
  title: string
  description?: string
  variant: ToastVariant
}

type ToastInput = Omit<Toast, "id" | "variant"> & {
  variant?: ToastVariant
}

type ToastContextValue = {
  showToast: (toast: ToastInput) => void
  dismissToast: (id: string) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([])

  const dismissToast = React.useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = React.useCallback(
    ({ title, description, variant = "error" }: ToastInput) => {
      const id = crypto.randomUUID()

      setToasts((current) => [
        ...current,
        {
          id,
          title,
          description,
          variant,
        },
      ])

      window.setTimeout(() => dismissToast(id), 6000)
    },
    [dismissToast]
  )

  const value = React.useMemo(
    () => ({ showToast, dismissToast }),
    [dismissToast, showToast]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = React.useContext(ToastContext)

  if (!context) {
    throw new Error("useToast must be used within a ToastProvider.")
  }

  return context
}

function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: Toast[]
  onDismiss: (id: string) => void
}) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 md:right-6 md:bottom-6"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  )
}

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: Toast
  onDismiss: (id: string) => void
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border bg-card/95 p-4 text-card-foreground shadow-2xl backdrop-blur",
        toast.variant === "error" &&
          "border-destructive/30 shadow-destructive/15"
      )}
      role="alert"
    >
      <div className="flex gap-3">
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium">{toast.title}</p>
          {toast.description ? (
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {toast.description}
            </p>
          ) : null}
        </div>
        <Button
          aria-label="Dismiss notification"
          className="-mr-2 -mt-2 rounded-full"
          size="icon-sm"
          variant="ghost"
          onClick={() => onDismiss(toast.id)}
        >
          <X className="size-4" />
        </Button>
      </div>
    </div>
  )
}
