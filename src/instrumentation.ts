declare global {
  // Mastra checks this flag when it runs inside a custom server/runtime.
  var ___MASTRA_TELEMETRY___: boolean | undefined
}

export async function register() {
  globalThis.___MASTRA_TELEMETRY___ = true
}
