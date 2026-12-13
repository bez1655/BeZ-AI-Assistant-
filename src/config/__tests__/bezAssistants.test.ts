import { bezAssistants } from '../bezAssistants'

describe('BeZ Russian assistant catalog', () => {
  it('uses unique namespaced IDs', () => {
    const ids = bezAssistants.map(assistant => assistant.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.every(id => id.startsWith('bez-ru-'))).toBe(true)
  })

  it('has Russian titles and prompts without pre-existing topics', () => {
    expect(bezAssistants).toHaveLength(12)
    for (const assistant of bezAssistants) {
      expect(assistant.name).toMatch(/[А-Яа-яЁё]/)
      expect(assistant.prompt).toMatch(/[А-Яа-яЁё]/)
      expect(assistant.type).toBe('built_in')
      expect(assistant.topics).toEqual([])
    }
  })
})
