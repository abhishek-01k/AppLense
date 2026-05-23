# ASO Audit Agent

A Mastra-powered TypeScript chat app for auditing public Apple App Store listings.

## What It Does

1. User pastes an Apple App Store URL.
2. The app fetches public listing metadata and asks for confirmation.
3. On confirmation, a Mastra workflow collects audit evidence and runs the ASO audit agent.
4. The UI streams progress and renders a scorecard, recommendations, and competitor comparison.

## Stack

- Next.js App Router
- TypeScript
- Mastra agents, tools, and workflows
- Tailwind CSS
- Zod schemas shared across API, agent, and UI

## Environment

Create `.env.local` if you want LLM-generated audits. Local development uses Groq, while production uses Kimi/Moonshot:

```bash
GROQ_API_KEY=...
GROQ_MODEL=llama-3.3-70b-versatile

KIMI_API_KEY=...
KIMI_MODEL=kimi-k2.6
```

Without a configured LLM key, the app still returns a deterministic heuristic audit so the flow remains testable end to end.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
```

## Notes

Apple's public metadata endpoints still use the legacy `itunes.apple.com` host. They support App Store app lookup and software search for arbitrary public listings, not just music or Spotify.

The iOS keyword field, review text, in-app events, and custom product pages are not fully observable from public metadata. The audit calls that out instead of inventing unavailable evidence.

