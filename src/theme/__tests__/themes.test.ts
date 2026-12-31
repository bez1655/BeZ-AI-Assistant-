import {
  BEZ_ICON_PACK_LIST,
  BEZ_THEME_LIST,
  DEFAULT_DESIGN_THEME_ID,
  DEFAULT_ICON_PACK_ID,
  resolveDesignTheme,
  resolveIconPack
} from '../themes'

describe('BeZ Theme Engine', () => {
  it('содержит ровно 4 дизайнерские темы и 3 стиля иконок', () => {
    expect(BEZ_THEME_LIST).toHaveLength(4)
    expect(BEZ_ICON_PACK_LIST).toHaveLength(3)
  })

  it('корректно определяет полярность каждой темы', () => {
    expect(resolveDesignTheme('cyber-neon').isDark).toBe(true)
    expect(resolveDesignTheme('dark-metal').isDark).toBe(true)
    expect(resolveDesignTheme('bio-light').isDark).toBe(false)
    expect(resolveDesignTheme('art-deco').isDark).toBe(false)
  })

  it('возвращает тему и пак иконок по умолчанию при неизвестном id', () => {
    expect(resolveDesignTheme('unknown-theme').id).toBe(DEFAULT_DESIGN_THEME_ID)
    expect(resolveDesignTheme(null).id).toBe(DEFAULT_DESIGN_THEME_ID)
    expect(resolveIconPack('invalid-pack').id).toBe(DEFAULT_ICON_PACK_ID)
  })

  it('активирует специфичные декоративные флаги Art Deco и Dark Metal', () => {
    expect(resolveDesignTheme('art-deco').hasInnerFrame).toBe(true)
    expect(resolveDesignTheme('dark-metal').hasRivets).toBe(true)
    expect(resolveDesignTheme('cyber-neon').hasInnerFrame).toBe(false)
    expect(resolveDesignTheme('cyber-neon').hasRivets).toBe(false)
  })
})
