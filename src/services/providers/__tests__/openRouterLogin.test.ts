import { createHash } from 'node:crypto'

import {
  beginOpenRouterLogin,
  canConnectOpenRouter,
  exchangeOpenRouterCode,
  reusesOpenRouterKeyAtDifferentHost
} from '../openRouterLogin'

jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  getRandomBytesAsync: jest.fn(async () => Uint8Array.from({ length: 32 }, (_, i) => i)),
  digest: jest.fn(
    async (_algorithm: string, value: Uint8Array) =>
      Uint8Array.from(require('node:crypto').createHash('sha256').update(value).digest()).buffer
  )
}))

const provider = {
  id: 'openrouter',
  isSystem: true,
  type: 'openai',
  apiHost: 'https://openrouter.ai/api/v1/',
  apiKey: ''
}

const mockFetch = jest.fn()
const originalFetch = global.fetch
beforeEach(() => {
  mockFetch.mockReset()
  global.fetch = mockFetch
})
afterEach(() => {
  global.fetch = originalFetch
})

test('starts on official OpenRouter without exposing the verifier or requiring a redirect site', async () => {
  const x = await beginOpenRouterLogin()
  const url = new URL(x.authorizationUrl)
  expect(url.origin + url.pathname).toBe('https://openrouter.ai/auth')
  expect(url.searchParams.get('callback_url')).toBeNull()
  expect(url.searchParams.get('code_challenge_method')).toBe('S256')
  expect(url.searchParams.get('code_challenge')).toBe(createHash('sha256').update(x.verifier).digest('base64url'))
  expect(x.authorizationUrl).not.toContain(x.verifier)
})

test('exchanges the trimmed single-use code only at the fixed endpoint', async () => {
  const x = await beginOpenRouterLogin()
  const key = 'sk-or-v1-' + 'a'.repeat(64)
  mockFetch.mockResolvedValue({ ok: true, json: async () => ({ key }) })
  await expect(exchangeOpenRouterCode(x, ' example ')).resolves.toBe(key)
  expect(mockFetch).toHaveBeenCalledWith(
    'https://openrouter.ai/api/v1/auth/keys',
    expect.objectContaining({ method: 'POST', redirect: 'error' })
  )
  expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({
    code: 'example',
    code_verifier: x.verifier,
    code_challenge_method: 'S256'
  })
})

test.each(['https://outside.test/code', '', 'code\n42'])(
  'rejects invalid pasted code %j without networking',
  async code => {
    await expect(exchangeOpenRouterCode(await beginOpenRouterLogin(), code)).rejects.toThrow('Invalid or expired')
    expect(mockFetch).not.toHaveBeenCalled()
  }
)

test('rejects expired attempts without networking', async () => {
  const x = await beginOpenRouterLogin()
  await expect(exchangeOpenRouterCode({ ...x, startedAt: x.startedAt - 600000 }, 'example')).rejects.toThrow('expired')
  expect(mockFetch).not.toHaveBeenCalled()
})

test('never exposes provider response bodies or accepts redirected exchanges', async () => {
  const x = await beginOpenRouterLogin()
  mockFetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'secret-code' }) })
  await expect(exchangeOpenRouterCode(x, 'example')).rejects.toThrow(/^OpenRouter authorization failed$/)
  mockFetch.mockResolvedValueOnce({ ok: true, redirected: true, json: async () => ({ key: 'secret' }) })
  await expect(exchangeOpenRouterCode(x, 'example')).rejects.toThrow(/^OpenRouter authorization failed$/)
})

test('supports only an unconfigured official OpenRouter and will not forward its credential to a custom host', () => {
  expect(canConnectOpenRouter(provider)).toBe(true)
  expect(canConnectOpenRouter({ ...provider, apiKey: 'existing' })).toBe(false)
  expect(canConnectOpenRouter({ ...provider, apiHost: 'https://openrouter.ai.evil.test/api/v1' })).toBe(false)
  expect(canConnectOpenRouter({ ...provider, id: 'another' })).toBe(false)
  const current = { ...provider, apiKey: 'existing' }
  const next = { ...current, apiHost: 'https://proxy.invalid' }
  expect(reusesOpenRouterKeyAtDifferentHost(current, next)).toBe(true)
  expect(reusesOpenRouterKeyAtDifferentHost(current, { ...next, apiKey: '' })).toBe(false)
  expect(reusesOpenRouterKeyAtDifferentHost(current, { ...next, apiKey: 'different' })).toBe(true)
})
