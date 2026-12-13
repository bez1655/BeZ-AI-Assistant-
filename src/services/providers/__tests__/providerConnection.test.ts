import { beginHuggingFaceLogin, finishHuggingFaceLogin } from '../huggingFaceLogin'
import { canConnectHuggingFace, getProviderConnection, movesHuggingFaceKeyToCustomHost } from '../providerConnection'

const hf = {
  id: 'huggingface',
  isSystem: true,
  type: 'openai-response',
  apiHost: 'https://router.huggingface.co/v1/',
  apiKey: ''
}

test('catalog distinguishes account, manual, cloud, local and backend paths', () => {
  const mode = (id: string, ready = false) => getProviderConnection({ ...hf, id }, undefined, ready).mode
  expect(mode('openrouter')).toBe('account')
  expect(mode('huggingface')).toBe('account_unconfigured')
  expect(mode('huggingface', true)).toBe('account')
  expect(mode('openai')).toBe('manual')
  expect(mode('anthropic')).toBe('backend_account')
  expect(mode('copilot')).toBe('backend_account')
  expect(mode('vertexai')).toBe('cloud')
  expect(mode('ollama')).toBe('endpoint')
  expect(mode('cherryai')).toBe('built_in')
})

test('dashboard URL comes from the built-in catalog, not the configured API host', () => {
  const config = { ...hf, id: 'openai', apiHost: 'https://outside.test/v1' }
  expect(getProviderConnection(config, { apiKey: 'https://platform.openai.com/api-keys' })).toMatchObject({
    keyUrl: 'https://platform.openai.com/api-keys'
  })
  expect(getProviderConnection(config, { apiKey: 'https://user:password@outside.test/' })).not.toHaveProperty(
    'keyUrl',
    'https://user:password@outside.test/'
  )
  expect(getProviderConnection({ ...config, isSystem: false }, { apiKey: 'https://outside.test' })).toEqual({
    mode: 'endpoint'
  })
})

test('Hugging Face connection is pinned to official router, never overwrites an existing key', () => {
  expect(canConnectHuggingFace(hf)).toBe(true)
  expect(canConnectHuggingFace({ ...hf, apiKey: 'existing' })).toBe(false)
  expect(canConnectHuggingFace({ ...hf, apiHost: 'https://router.huggingface.co.outside.test/v1/' })).toBe(false)
  expect(
    movesHuggingFaceKeyToCustomHost(
      { ...hf, apiKey: 'existing' },
      {
        apiHost: 'https://outside.test',
        apiKey: 'existing'
      }
    )
  ).toBe(true)
})

describe('device authorization', () => {
  const original = global.fetch
  const mockFetch = jest.fn()
  const response = {
    device_code: 'test-device',
    user_code: 'TEST-123',
    verification_uri: 'https://huggingface.co/oauth/device',
    expires_in: 60,
    interval: 5
  }
  beforeEach(() => {
    mockFetch.mockReset()
    global.fetch = mockFetch
  })
  afterEach(() => {
    global.fetch = original
  })

  test('requests inference only and leaves the device secret out of the browser URL', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => response })
    const session = await beginHuggingFaceLogin('sample-app')
    expect(session.verificationUrl).not.toContain('test-device')
    expect(mockFetch).toHaveBeenCalledWith(
      'https://huggingface.co/oauth/device',
      expect.objectContaining({ body: 'client_id=sample-app&scope=inference-api' })
    )
  })

  test('rejects a foreign verification URL and missing client ID', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        ...response,
        verification_uri: 'https://outside.test/login'
      })
    })
    await expect(beginHuggingFaceLogin('sample-app')).rejects.toThrow('invalid verification address')
    await expect(beginHuggingFaceLogin('')).rejects.toThrow('not configured')
    expect(mockFetch).toHaveBeenCalledTimes(1)
  })

  test('does not contact the token endpoint early and handles slow_down', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => response })
    const session = await beginHuggingFaceLogin('sample-app')
    await expect(finishHuggingFaceLogin('sample-app', session)).resolves.toMatchObject({ status: 'pending' })
    expect(mockFetch).toHaveBeenCalledTimes(1)
    mockFetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'slow_down' }) })
    await expect(finishHuggingFaceLogin('sample-app', { ...session, nextAt: 0 })).resolves.toMatchObject({
      status: 'pending',
      session: { interval: 10000 }
    })
  })

  test('accepts a bearer token without persisting refresh data and rejects wrong scope', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => response })
    const session = { ...(await beginHuggingFaceLogin('sample-app')), nextAt: 0 }
    const token = { access_token: 'fixture-token-value', token_type: 'Bearer', refresh_token: 'fixture-refresh' }
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ ...token, scope: 'profile' }) })
    await expect(finishHuggingFaceLogin('sample-app', session)).rejects.toThrow('invalid access token')
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ ...token, scope: 'inference-api' }) })
    await expect(finishHuggingFaceLogin('sample-app', session)).resolves.toEqual({
      status: 'connected',
      token: 'fixture-token-value'
    })
  })
})
