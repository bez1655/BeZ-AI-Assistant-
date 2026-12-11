import { CredentialVault } from '../credentialVault'

const id = 'a53cb24a-0626-4b79-9890-7da7337277e0'

const fixture = () => {
  const values = new Map<string, string>()
  const port = {
    set: jest.fn(async (name: string, value: string) => {
      values.set(name, value)
    }),
    get: jest.fn(async (name: string) => values.get(name) ?? null),
    getSync: jest.fn((name: string) => values.get(name) ?? null)
  }

  return { port, vault: new CredentialVault(port, () => id) }
}

describe('CredentialVault', () => {
  it('roundtrips test credentials via references without storing the raw value in SQLite', async () => {
    const { vault } = fixture()
    const ref = await vault.stage('synthetic-key')
    expect(ref).toBe('bez-keystore-v1:' + id)
    expect(vault.resolveSync(ref)).toBe('synthetic-key')
  })

  it('stores the MCP header object as a protected reference and preserves legacy header JSON readability', async () => {
    const { vault } = fixture()
    const headers = { Authorization: 'Bearer synthetic-token', 'X-Example': 'test' }
    const encoded = JSON.stringify(headers)
    const reference = await vault.stage(encoded)
    expect(reference).not.toContain('synthetic-token')
    expect(JSON.parse(vault.resolveSync(reference)!)).toEqual(headers)
    expect(vault.resolveSync(encoded)).toBe(encoded)
  })

  it('keeps empty fields and old format readable without writing to the vault', async () => {
    const { port, vault } = fixture()
    expect(await vault.stage('')).toBe('')
    expect(await vault.stage(undefined)).toBeUndefined()
    expect(vault.resolveSync('synthetic-legacy-key')).toBe('synthetic-legacy-key')
    expect(port.set).not.toHaveBeenCalled()
  })

  it('fails closed without leaking a platform error or attempting a database update', async () => {
    const { port, vault } = fixture()
    port.get.mockRejectedValueOnce(new Error('synthetic-detail'))
    const update = jest.fn()
    await expect(vault.moveLegacy('synthetic-legacy-key', update)).rejects.toThrow(
      'Could not verify protected credential storage'
    )
    expect(update).not.toHaveBeenCalled()
  })

  it('does not use missing vault entries or malformed references as API keys', () => {
    const { vault } = fixture()
    expect(() => vault.resolveSync('bez-keystore-v1:' + id)).toThrow('Stored credential unavailable')
    expect(() => vault.resolveSync('bez-keystore-v1:not-an-id')).toThrow('Invalid stored credential reference')
  })

  it('does not overwrite a row that was updated concurrently', async () => {
    const { vault } = fixture()
    const update = jest.fn(async () => false)
    await expect(vault.moveLegacy('synthetic-legacy-key', update)).resolves.toBe('changed-concurrently')
    expect(update).toHaveBeenCalledWith('synthetic-legacy-key', 'bez-keystore-v1:' + id)
  })
})
