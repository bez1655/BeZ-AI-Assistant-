import type { Assistant, Provider } from '@/types/assistant'
import type { WebSearchProvider } from '@/types/websearch'

function plainEndpoint(value?: string): string | undefined {
  if (!value) return value
  // Avoid URL setters, which aren't consistently implemented in React Native.
  // Never preserve user info, queries or fragments in a portable archive.
  if (/[\s\\]/.test(value)) return undefined
  for (const char of value) {
    const code = char.charCodeAt(0)
    if (code < 32 || code === 127) return undefined
  }
  const parts = /^(https?:\/\/)([^/?#]+)(\/[^?#]*)?/i.exec(value)
  if (!parts) return undefined

  const authority = parts[2].slice(parts[2].lastIndexOf('@') + 1)
  if (!/^(?:[\w.-]+|\[[0-9a-f:.]+\])(?::\d{1,5})?$/i.test(authority)) return undefined
  return parts[1] + authority + (parts[3] ?? '')
}

/** Redact connection credentials at the archive boundary; never mutate live provider settings. */
export function exportProviderConfig(provider: Provider): Provider {
  const apiHost = plainEndpoint(provider.apiHost) ?? ''
  const anthropicApiHost = plainEndpoint(provider.anthropicApiHost)
  const requiresReconnect =
    Boolean(provider.apiKey || provider.isAuthed || provider.extra_headers) ||
    apiHost !== provider.apiHost ||
    anthropicApiHost !== provider.anthropicApiHost

  return {
    ...provider,
    apiKey: '',
    apiHost,
    anthropicApiHost,
    extra_headers: undefined,
    isAuthed: false,
    enabled: requiresReconnect ? false : provider.enabled
  }
}

export function exportSearchConfig(provider: WebSearchProvider): WebSearchProvider {
  return {
    ...provider,
    apiKey: undefined,
    apiHost: plainEndpoint(provider.apiHost),
    url: plainEndpoint(provider.url),
    basicAuthUsername: undefined,
    basicAuthPassword: undefined
  }
}

export function exportAssistantConfig(assistant: Assistant): Assistant {
  return { ...assistant, mcpServers: undefined }
}

/** When merging portable data, never overwrite a configured connection. */
export function addMissingConnectionConfigs<T extends { id: string }>(
  existing: readonly T[],
  incoming: readonly T[],
  toPortable: (connection: T) => T
): T[] {
  const seen = new Set(existing.map(({ id }) => id))
  return incoming.flatMap(item => {
    if (seen.has(item.id)) return []
    seen.add(item.id)
    return [toPortable(item)]
  })
}
