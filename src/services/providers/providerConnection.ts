export const HUGGING_FACE_HOST = 'https://router.huggingface.co/v1/'
export type AccountProvider = 'openrouter' | 'huggingface'

type ProviderConnectionConfig = {
  id: string
  type: string
  isSystem?: boolean
  apiHost: string
  apiKey?: string
}

type ProviderWebsite = { apiKey?: string; official?: string; docs?: string }
const SELF_HOSTED = new Set(['ollama', 'lmstudio', 'new-api', 'gpustack', 'ovms'])
const CLOUD_PROJECT = new Set(['azure-openai', 'vertexai', 'aws-bedrock'])
const BACKEND_ACCOUNT = new Set(['anthropic', 'copilot'])

function httpsLink(value?: string) {
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password) return value
  } catch {
    // Invalid configuration is not a link.
  }
  return undefined
}

export function isOfficialHuggingFaceHost(value: string) {
  return value === HUGGING_FACE_HOST || value === 'https://router.huggingface.co/v1'
}

export function canConnectHuggingFace(provider: ProviderConnectionConfig) {
  return (
    provider.id === 'huggingface' &&
    provider.isSystem === true &&
    provider.type === 'openai-response' &&
    isOfficialHuggingFaceHost(provider.apiHost) &&
    !provider.apiKey?.trim()
  )
}

export function movesHuggingFaceKeyToCustomHost(
  current: ProviderConnectionConfig,
  next: { apiHost: string; apiKey?: string }
) {
  return (
    current.id === 'huggingface' &&
    isOfficialHuggingFaceHost(current.apiHost) &&
    !isOfficialHuggingFaceHost(next.apiHost) &&
    !!current.apiKey?.trim() &&
    !!next.apiKey?.trim()
  )
}

export function getProviderConnection(provider: ProviderConnectionConfig, website?: ProviderWebsite, hfReady = false) {
  if (!provider.isSystem || SELF_HOSTED.has(provider.id)) return { mode: 'endpoint' as const }
  if (provider.id === 'cherryai') return { mode: 'built_in' as const }

  const mode =
    provider.id === 'openrouter' || (provider.id === 'huggingface' && hfReady)
      ? 'account'
      : provider.id === 'huggingface'
        ? 'account_unconfigured'
        : BACKEND_ACCOUNT.has(provider.id)
          ? 'backend_account'
          : CLOUD_PROJECT.has(provider.id)
            ? 'cloud'
            : 'manual'
  return {
    mode,
    keyUrl: httpsLink(website?.apiKey),
    consoleUrl: httpsLink(website?.official) ?? httpsLink(website?.docs)
  }
}
