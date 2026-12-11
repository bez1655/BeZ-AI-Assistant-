import type { Assistant, Provider } from '@/types/assistant'
import type { WebSearchProvider } from '@/types/websearch'

import {
  addMissingConnectionConfigs,
  exportAssistantConfig,
  exportProviderConfig,
  exportSearchConfig
} from '../backupConnections'

const llm: Provider = {
  id: 'custom-ai',
  name: 'Test AI',
  type: 'openai',
  apiKey: 'fixture-token',
  apiHost: 'https://fixture-name:fixture-password@example.test:8443/v1?api_key=fixture-query#fixture-hash',
  models: [],
  enabled: true,
  isAuthed: true,
  extra_headers: { 'X-Auth': 'fixture-header' }
}

const search: WebSearchProvider = {
  id: 'custom-search',
  name: 'Test Search',
  type: 'api',
  apiKey: 'fixture-search-token',
  url: 'https://example.test/search?token=fixture-search-query',
  basicAuthUsername: 'fixture-search-username',
  basicAuthPassword: 'fixture-search-password',
  engines: ['test']
}

describe('connection settings in backup exports', () => {
  it('omits model credentials and disables authenticated configurations until reconnected', () => {
    const exported = exportProviderConfig(llm)
    expect(exported).toMatchObject({
      id: 'custom-ai',
      apiKey: '',
      apiHost: 'https://example.test:8443/v1',
      enabled: false,
      isAuthed: false
    })
    expect(JSON.stringify(exported)).not.toContain('fixture-')
    expect(llm.apiKey).toBe('fixture-token')
    expect(llm.enabled).toBe(true)
  })

  it('preserves ordinary noncredential endpoints and connection enablement', () => {
    const exported = exportProviderConfig({
      ...llm,
      apiKey: '',
      apiHost: 'http://localhost:11434',
      extra_headers: undefined,
      isAuthed: false
    })
    expect(exported).toMatchObject({ apiHost: 'http://localhost:11434', enabled: true })
  })

  it('does not copy search keys or basic-auth fields and keeps engine settings', () => {
    const exported = exportSearchConfig(search)
    expect(exported).toMatchObject({ id: 'custom-search', url: 'https://example.test/search', engines: ['test'] })
    expect(JSON.stringify(exported)).not.toContain('fixture-')
    expect(search.basicAuthPassword).toBe('fixture-search-password')
  })

  it('keeps assistant content but excludes nested MCP connections', () => {
    const assistant: Assistant = {
      id: 'test',
      name: 'Test assistant',
      type: 'external',
      prompt: 'Keep this text',
      topics: [],
      mcpServers: [{ id: 'remote', name: 'Test MCP', isActive: true, headers: { Authorization: 'fixture-mcp-key' } }]
    }
    const exported = exportAssistantConfig(assistant)
    expect(exported.prompt).toBe(assistant.prompt)
    expect(JSON.stringify(exported)).not.toContain('fixture-mcp-key')
    expect(assistant.mcpServers).toHaveLength(1)
  })

  it('preserves local connections and strips credentials from newly imported ones', () => {
    const incoming = [
      { ...llm, apiKey: 'fixture-stale-token' },
      { ...llm, id: 'second', apiKey: 'fixture-imported-token' },
      { ...llm, id: 'second' }
    ]
    const additions = addMissingConnectionConfigs([llm], incoming, exportProviderConfig)
    expect(additions).toHaveLength(1)
    expect(additions[0]).toMatchObject({ id: 'second', enabled: false, apiKey: '' })
    expect(llm.apiKey).toBe('fixture-token')
  })
})
