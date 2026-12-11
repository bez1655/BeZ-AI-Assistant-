export interface SecureCredentialPort {
  set(name: string, value: string): Promise<void>
  get(name: string): Promise<string | null>
  getSync(name: string): string | null
}

const marker = 'bez-keystore-v1:'
const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i

export class CredentialVault {
  constructor(
    private readonly port: SecureCredentialPort,
    private readonly randomId: () => string
  ) {}

  async stage(value: string | null | undefined): Promise<string | null | undefined> {
    if (value == null || value === '') return value
    const id = this.randomId()
    if (!uuidPattern.test(id)) throw new Error('Invalid credential vault identifier')
    const name = `bez.credential.${id}`
    try {
      await this.port.set(name, value)
      if ((await this.port.get(name)) !== value) throw new Error()
    } catch {
      throw new Error('Could not verify protected credential storage')
    }
    return marker + id
  }

  resolveSync(stored: string | null | undefined): string | null | undefined {
    if (!stored?.startsWith(marker)) return stored
    const id = stored.slice(marker.length)
    if (!uuidPattern.test(id)) throw new Error('Invalid stored credential reference')
    try {
      const value = this.port.getSync(`bez.credential.${id}`)
      if (value !== null) return value
    } catch {
      // Do not surface platform exception details at the credential boundary.
    }
    throw new Error('Stored credential unavailable')
  }

  async moveLegacy(
    oldValue: string | null | undefined,
    compareAndSet: (oldPlaintext: string, stagedReference: string) => Promise<boolean>
  ): Promise<'unmodified' | 'staged' | 'changed-concurrently'> {
    if (!oldValue || oldValue.startsWith(marker)) return 'unmodified'
    const reference = await this.stage(oldValue)
    if (!reference) throw new Error('Could not protect legacy credential')
    return (await compareAndSet(oldValue, reference)) ? 'staged' : 'changed-concurrently'
  }
}
