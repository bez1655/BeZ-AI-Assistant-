import * as Crypto from 'expo-crypto'

export const OPENROUTER_LOGIN_HOST = 'https://openrouter.ai/api/v1/'
const MAX_LOGIN_AGE_MS = 10 * 60 * 1000

export type OpenRouterLoginAttempt = Readonly<{
  authorizationUrl: string
  verifier: string
  startedAt: number
}>

export function isOfficialOpenRouterHost(value: string) {
  return value === OPENROUTER_LOGIN_HOST || value === 'https://openrouter.ai/api/v1'
}

export function canConnectOpenRouter(provider: {
  id: string
  type: string
  isSystem?: boolean
  apiHost: string
  apiKey?: string
}) {
  return (
    provider.id === 'openrouter' &&
    provider.isSystem === true &&
    provider.type === 'openai' &&
    isOfficialOpenRouterHost(provider.apiHost) &&
    !provider.apiKey?.trim()
  )
}

export function reusesOpenRouterKeyAtDifferentHost(
  current: { id: string; apiHost: string; apiKey?: string },
  next: { apiHost: string; apiKey?: string }
) {
  return (
    current.id === 'openrouter' &&
    isOfficialOpenRouterHost(current.apiHost) &&
    !isOfficialOpenRouterHost(next.apiHost) &&
    !!current.apiKey?.trim() &&
    !!next.apiKey?.trim()
  )
}

export async function beginOpenRouterLogin(): Promise<OpenRouterLoginAttempt> {
  const randomness = await Crypto.getRandomBytesAsync(32)
  const verifier = Array.from(randomness, byte => byte.toString(16).padStart(2, '0')).join('')
  const digest = new Uint8Array(
    await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, new TextEncoder().encode(verifier))
  )
  const challenge = btoa(String.fromCharCode(...digest))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  const url = new URL('https://openrouter.ai/auth')
  url.searchParams.set('code_challenge', challenge)
  url.searchParams.set('code_challenge_method', 'S256')
  url.searchParams.set('key_label', 'BeZ AI Assistant')
  return { authorizationUrl: url.toString(), verifier, startedAt: Date.now() }
}

export function isOpenRouterCode(value: string) {
  return /^[\w.-]{1,2048}$/.test(value.trim())
}

export async function exchangeOpenRouterCode(attempt: OpenRouterLoginAttempt, code: string): Promise<string> {
  const age = Date.now() - attempt.startedAt
  if (age < 0 || age >= MAX_LOGIN_AGE_MS || !isOpenRouterCode(code)) {
    throw new Error('Invalid or expired OpenRouter authorization')
  }

  const abort = new AbortController()
  const timeout = setTimeout(() => abort.abort(), 15000)
  try {
    const response = await fetch('https://openrouter.ai/api/v1/auth/keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'error',
      signal: abort.signal,
      body: JSON.stringify({ code: code.trim(), code_verifier: attempt.verifier, code_challenge_method: 'S256' })
    })
    if (!response.ok || response.redirected) throw new Error('OpenRouter authorization failed')
    const data: unknown = await response.json()
    const key = data && typeof data === 'object' && 'key' in data ? data.key : undefined
    if (typeof key !== 'string' || !/^sk-or-v1-[a-zA-Z0-9_-]{16,512}$/.test(key)) {
      throw new Error('OpenRouter returned an invalid credential')
    }
    return key
  } catch {
    // Network errors and upstream bodies can contain authentication details.
    throw new Error('OpenRouter authorization failed')
  } finally {
    clearTimeout(timeout)
  }
}
