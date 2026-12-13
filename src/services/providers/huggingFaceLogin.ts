const ORIGIN = 'https://huggingface.co'
const SCOPE = 'inference-api'
export const huggingFaceClientId = process.env.EXPO_PUBLIC_HUGGING_FACE_CLIENT_ID?.trim() ?? ''

export function validHuggingFaceClientId(value: string) {
  return /^[\w.-]{4,200}$/.test(value)
}

interface DeviceSession {
  deviceCode: string
  userCode: string
  verificationUrl: string
  expiresAt: number
  nextAt: number
  interval: number
}

async function post(path: 'device' | 'token', body: Record<string, string>) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(ORIGIN + '/oauth/' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: Object.entries(body)
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
        .join('&'),
      redirect: 'error',
      signal: controller.signal
    })
    if (response.redirected) throw new Error()
    const value: unknown = await response.json()
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error()
    return { ok: response.ok, data: value as Record<string, unknown> }
  } catch {
    throw new Error('Hugging Face authorization failed')
  } finally {
    clearTimeout(timer)
  }
}

export async function beginHuggingFaceLogin(clientId: string): Promise<DeviceSession> {
  if (!validHuggingFaceClientId(clientId)) throw new Error('Hugging Face app is not configured')
  const { ok, data } = await post('device', { client_id: clientId, scope: SCOPE })
  const { device_code, user_code, verification_uri, expires_in, interval } = data
  let url: URL
  try {
    if (typeof verification_uri !== 'string') throw new Error()
    url = new URL(verification_uri)
    if (url.origin !== ORIGIN || url.username || url.password || url.hash) throw new Error()
  } catch {
    throw new Error('Hugging Face returned an invalid verification address')
  }
  if (
    !ok ||
    typeof device_code !== 'string' ||
    device_code.length < 1 ||
    device_code.length > 2048 ||
    typeof user_code !== 'string' ||
    !/^[A-Za-z0-9 -]{3,48}$/.test(user_code) ||
    typeof expires_in !== 'number' ||
    !Number.isFinite(expires_in) ||
    expires_in <= 0
  )
    throw new Error('Hugging Face returned an invalid authorization session')
  const now = Date.now()
  const delay = typeof interval === 'number' && Number.isFinite(interval) ? Math.max(5, interval) * 1000 : 5000
  return {
    deviceCode: device_code,
    userCode: user_code,
    verificationUrl: url.toString(),
    expiresAt: now + Math.min(expires_in, 1800) * 1000,
    nextAt: now + delay,
    interval: delay
  }
}

export async function finishHuggingFaceLogin(clientId: string, session: DeviceSession) {
  const now = Date.now()
  if (!validHuggingFaceClientId(clientId) || now >= session.expiresAt) throw new Error('Authorization expired')
  if (now < session.nextAt) return { status: 'pending' as const, session }
  const { ok, data } = await post('token', {
    client_id: clientId,
    grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
    device_code: session.deviceCode
  })
  if (!ok) {
    if (data.error === 'authorization_pending' || data.error === 'slow_down') {
      const interval = session.interval + (data.error === 'slow_down' ? 5000 : 0)
      return { status: 'pending' as const, session: { ...session, interval, nextAt: Date.now() + interval } }
    }
    throw new Error('Hugging Face authorization rejected or expired')
  }
  if (
    typeof data.access_token !== 'string' ||
    !/^[A-Za-z0-9_.~-]{10,2048}$/.test(data.access_token) ||
    typeof data.token_type !== 'string' ||
    data.token_type.toLowerCase() !== 'bearer' ||
    (typeof data.scope === 'string' && !data.scope.split(/\s+/).includes(SCOPE))
  )
    throw new Error('Hugging Face returned an invalid access token')
  return { status: 'connected' as const, token: data.access_token }
}
