const REDACTED = '[REDACTED]'
const PRIVATE_KEYS = new Set([
  'apikey',
  'authorization',
  'proxyauthorization',
  'xapikey',
  'clientsecret',
  'secretaccesskey',
  'accesskeyid',
  'password',
  'basicauthpassword',
  'basicauthusername',
  'accesstoken',
  'refreshtoken',
  'idtoken',
  'token',
  'cookie',
  'setcookie',
  'headers',
  'extraheaders',
  'requestheaders',
  'responseheaders'
])

/** Cover explicit authentication syntax; arbitrary user text is never considered a safe secret store. */
export function redactLogText(value: string): string {
  return value
    .replace(/\b(?:Bearer|Basic)[ \t]+[A-Za-z0-9._~+/=-]+/gi, auth => auth.split(/[ \t]/, 1)[0] + ' ' + REDACTED)
    .replace(/([a-z][a-z0-9+.-]*:\/\/)[^\s/?#]+@/gi, '$1' + REDACTED + '@')
    .replace(
      /([?&](?:key|api[_-]?key|token|access[_-]?token|refresh[_-]?token|client[_-]?secret|password)=)[^\s&#]*/gi,
      '$1' + REDACTED
    )
    .replace(
      /\b((?:api[_ -]?key|client[_ -]?secret|password|token)["']?\s*[:=]\s*)(?:"[^"\r\n]*"|'[^'\r\n]*'|[^\s,;}]+)/gi,
      '$1' + REDACTED
    )
}

export function redactLogData(value: unknown): unknown {
  const seen = new WeakSet<object>()
  let remaining = 100

  const visit = (item: unknown, depth: number): unknown => {
    if (typeof item === 'string') return redactLogText(item).slice(0, 4000)
    if (typeof item === 'bigint') return '[bigint]'
    if (typeof item === 'function' || typeof item === 'symbol') return undefined
    if (item === null || typeof item !== 'object') return item
    if (seen.has(item) || depth >= 5 || remaining-- <= 0) return '[truncated]'
    seen.add(item)

    if (item instanceof Error) return { name: redactLogText(item.name), message: redactLogText(item.message) }
    if (Array.isArray(item)) return item.slice(0, 30).map(entry => visit(entry, depth + 1))

    // Avoid invoking getters or serialization hooks on SDK responses.
    const fields = Object.getOwnPropertyDescriptors(item)
    return Object.fromEntries(
      Object.keys(fields)
        .slice(0, 30)
        .filter(key => fields[key].enumerable && Object.hasOwn(fields[key], 'value'))
        .map(key => [
          redactLogText(key),
          PRIVATE_KEYS.has(key.toLowerCase().replace(/[^a-z0-9]/g, '')) ? REDACTED : visit(fields[key].value, depth + 1)
        ])
    )
  }

  try {
    return visit(value, 0)
  } catch {
    return '[unavailable]'
  }
}

/** Old log content was not sanitized at write time. Keep only its time and severity. */
export function exportDiagnosticLog(raw: string): string {
  const validLevels = new Set(['error', 'warn', 'info', 'debug', 'verbose', 'silly'])
  return raw
    .split('\n')
    .filter(Boolean)
    .slice(-2000)
    .flatMap(line => {
      try {
        const entry: unknown = JSON.parse(line)
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return []
        const record = entry as Record<string, unknown>
        if (record.privacyVersion === 1) return [JSON.stringify(redactLogData(record))]
        const timestamp =
          typeof record.timestamp === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(record.timestamp)
            ? record.timestamp
            : undefined
        const level = typeof record.level === 'string' && validLevels.has(record.level) ? record.level : undefined
        return [{ timestamp, level, message: '[legacy details excluded]' }].map(value => JSON.stringify(value))
      } catch {
        return []
      }
    })
    .join('\n')
}
