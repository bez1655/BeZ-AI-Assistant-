import { exportDiagnosticLog, redactLogData, redactLogText } from '../logPrivacy'

describe('diagnostic data privacy', () => {
  it('redacts known credential fields and custom headers without changing live values', () => {
    const input = {
      api_key: 'fixture-private-key',
      headers: { 'X-Custom': 'fixture-private-header' },
      response: { status: 401, clientSecret: 'fixture-private-secret' }
    }

    expect(redactLogData(input)).toEqual({
      api_key: '[REDACTED]',
      headers: '[REDACTED]',
      response: { status: 401, clientSecret: '[REDACTED]' }
    })
    expect(input.api_key).toBe('fixture-private-key')
  })

  it('redacts structured error messages and explicit authentication syntax', () => {
    const errors = [
      new Error('Rejected Bearer fixture-one'),
      new Error('https://fixture-name:fixture-pw@example.test/v1?api_key=fixture-two'),
      new Error('api_key=fixture-three')
    ]
    const saved = JSON.stringify(redactLogData(errors))
    expect(saved).toContain('example.test')
    expect(saved).not.toContain('fixture-')
    expect(redactLogText('status 401')).toBe('status 401')
  })

  it('does not invoke getters or serialization hooks and safely handles cycles', () => {
    const input: { code: number; self?: unknown } = {
      code: 123,
      get self() {
        throw new Error('getter should not be called')
      }
    }
    expect(redactLogData(input)).toEqual({ code: 123 })
    const cycle: Record<string, unknown> = {}
    cycle.self = cycle
    expect(redactLogData(cycle)).toEqual({ self: '[truncated]' })
  })

  it('exports only safe metadata from old logs and drops malformed lines', () => {
    const legacy = { timestamp: '2026-12-10T00:00:00.000Z', level: 'warn', message: 'fixture-legacy-secret' }
    const current = { privacyVersion: 1, level: 'info', message: 'Ready', data: [{ api_key: 'fixture-current-key' }] }
    const exported = exportDiagnosticLog(
      [JSON.stringify(legacy), 'fixture-malformed', JSON.stringify(current)].join('\n')
    )
    expect(exported).not.toContain('fixture-')
    expect(exported.split('\n')).toHaveLength(2)
    expect(exported).toContain('legacy details excluded')
    expect(exported).toContain('Ready')
  })
})
