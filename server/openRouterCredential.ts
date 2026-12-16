// A provider credential must never come from a browser or a public env name.
// Keep upstream access off until deployment access controls are configured.
export function getServerOpenRouterKey(env: NodeJS.ProcessEnv = process.env): string {
  return env.OPENROUTER_ENABLED === "true" ? (env.OPENROUTER_API_KEY ?? "").trim() : "";
}
