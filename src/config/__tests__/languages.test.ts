import { defaultLanguage, resolveLanguage } from '../languages'

describe('BeZ default language', () => {
  it('uses Russian when no preference is saved', () => {
    expect(defaultLanguage).toBe('ru-RU')
    expect(resolveLanguage()).toBe('ru-RU')
    expect(resolveLanguage('')).toBe('ru-RU')
  })

  it('preserves a supported saved language', () => {
    expect(resolveLanguage('en-US')).toBe('en-US')
    expect(resolveLanguage('ja-JP')).toBe('ja-JP')
  })

  it('falls back to Russian for an unsupported preference', () => {
    expect(resolveLanguage('de-DE')).toBe('ru-RU')
  })
})
