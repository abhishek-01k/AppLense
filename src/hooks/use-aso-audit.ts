"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import type {
  AppPreview,
  AsoAudit,
  AsoStreamEvent,
  ChatEntry,
  AuditStatus,
  ChatMessage,
} from "@/types"

const WELCOME_MESSAGE =
  "Hi! I'm AppLense. Paste any Apple App Store URL and I'll run a full ASO audit — or just say hello to learn more."

const WELCOME_CHAT_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content: WELCOME_MESSAGE,
}

const WELCOME_CHAT_ENTRY: ChatEntry = {
  id: "welcome-entry",
  type: "message",
  message: WELCOME_CHAT_MESSAGE,
}

export function useAsoAudit() {
  const [input, setInput] = useState("")
  const [status, setStatus] = useState<AuditStatus>("idle")
  const [messages, setMessages] = useState<ChatMessage[]>([
    WELCOME_CHAT_MESSAGE,
  ])
  const [chatEntries, setChatEntries] = useState<ChatEntry[]>([
    WELCOME_CHAT_ENTRY,
  ])
  const [preview, setPreview] = useState<AppPreview | null>(null)
  const [audit, setAudit] = useState<AsoAudit | null>(null)
  const [progress, setProgress] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  // Snapshot of messages used when building history for the agent
  const messagesRef = useRef(messages)
  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  const canSubmit = useMemo(
    () =>
      input.trim().length > 0 &&
      status !== "previewing" &&
      status !== "auditing",
    [input, status]
  )

  async function sendMessage(text: string) {
    if (!text.trim()) return

    const userMessage = text.trim()
    setStatus("previewing")
    setError(null)
    setProgress([])

    appendMessage("user", userMessage)
    setInput("")

    // Build history from current messages, excluding the welcome message
    const history = messagesRef.current
      .filter((m) => m.id !== "welcome")
      .map((m) => ({ role: m.role, content: m.content }))

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage, history }),
      })

      if (!response.body) throw new Error("No stream from server.")

      await readEventStream(response.body)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong."
      setStatus("error")
      setError(message)
      appendMessage("assistant", message)
    }
  }

  async function handleSubmit() {
    await sendMessage(input)
  }

  async function confirmAudit(appUrl = preview?.appStoreUrl) {
    if (!appUrl) return
    await sendMessage(`Yes, run the full ASO audit for ${appUrl}`)
  }

  function reset() {
    setStatus("idle")
    setPreview(null)
    setAudit(null)
    setError(null)
    setProgress([])
    setInput("")
    setMessages([WELCOME_CHAT_MESSAGE])
    setChatEntries([WELCOME_CHAT_ENTRY])
  }

  async function readEventStream(body: ReadableStream<Uint8Array>) {
    const reader = body.getReader()
    const decoder = new TextDecoder()
    let buffer = ""

    while (true) {
      const { value, done } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const events = buffer.split("\n\n")
      buffer = events.pop() ?? ""

      for (const event of events) {
        const dataLine = event
          .split("\n")
          .find((line) => line.startsWith("data: "))
        if (!dataLine) continue

        handleStreamEvent(
          JSON.parse(dataLine.replace("data: ", "")) as
            | AsoStreamEvent
            | { type: "text"; content: string }
        )
      }
    }
  }

  function handleStreamEvent(
    event: AsoStreamEvent | { type: "text"; content: string }
  ) {
    if (event.type === "status") {
      setProgress((prev) => [...prev, event.message])
      if (event.message.toLowerCase().includes("audit")) {
        setStatus("auditing")
      }
    }

    if (event.type === "text") {
      appendMessage("assistant", event.content)
      setStatus("idle")
    }

    if (event.type === "preview") {
      setPreview(event.preview)
      setStatus("awaiting-confirmation")
      appendPreview(event.preview)
    }

    if (event.type === "audit") {
      setAudit(event.audit)
      setStatus("complete")
      appendMessage(
        "assistant",
        `Audit complete. Overall ASO score: ${event.audit.overallScore}/100.`
      )
      appendAudit(event.audit)
    }

    if (event.type === "error") {
      setStatus("error")
      setError(event.message)
      appendMessage("assistant", event.message)
    }
  }

  function appendMessage(role: ChatMessage["role"], content: string) {
    const message = { id: crypto.randomUUID(), role, content }

    setMessages((prev) => [...prev, message])
    setChatEntries((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "message",
        message,
      },
    ])
  }

  function appendPreview(nextPreview: AppPreview) {
    setChatEntries((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "preview",
        preview: nextPreview,
      },
    ])
  }

  function appendAudit(nextAudit: AsoAudit) {
    setChatEntries((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "audit",
        audit: nextAudit,
      },
    ])
  }

  return {
    input,
    setInput,
    // keep appUrl alias so ChatPanel doesn't need to change its prop name
    appUrl: input,
    setAppUrl: setInput,
    status,
    messages,
    chatEntries,
    preview,
    audit,
    progress,
    error,
    canSubmit,
    handleMessage: handleSubmit,
    runAudit: confirmAudit,
    reset,
  }
}
