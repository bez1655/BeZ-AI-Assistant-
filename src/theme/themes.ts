import type { DesignThemeId, IconPackId } from '@/types'

/** Тип процедурного векторного фона для дизайнерской темы */
export type ThemePatternType = 'circuit' | 'bio' | 'deco' | 'metal'

/** Полное описание палитры и визуальных токенов темы BeZ AI Assistant */
export interface BeZThemeDefinition {
  id: DesignThemeId
  labelKey: string
  /** Полярность для HeroUI, Uniwind, NavigationContainer и системных баров */
  isDark: boolean
  polarity: 'light' | 'dark'
  /** Градиент общего фона экрана */
  backgroundGradient: [string, string, string]
  background: string
  drawerBackground: string
  surface: string
  surfaceElevated: string
  surfaceMuted: string
  /** Основные и вторичные акценты */
  primary: string
  primaryText: string
  secondary: string
  secondaryText: string
  /** Границы и свечения карточек */
  border: string
  borderStrong: string
  glowColor: string
  /** Типографика */
  text: string
  textSecondary: string
  textMuted: string
  /** Статусные цвета */
  success: string
  warning: string
  danger: string
  /** Пузыри чата */
  userBubbleBg: string
  userBubbleBorder: string
  userBubbleText: string
  assistantCardBg: string
  assistantCardBorder: string
  /** Карточка маршрутизации Auto-Router */
  routerCardBg: string
  routerCardBorder: string
  /** Поле ввода сообщений */
  inputBg: string
  inputBorder: string
  /** Цветовые параметры фонового узора */
  patternType: ThemePatternType
  patternColor: string
  patternAccent: string
  patternOpacity: number
  /** Радиусы и визуальная рамка */
  cardRadius: number
  pillRadius: number
  /** Двойная рамка для темы Art Deco или заклёпки для Dark Metal */
  hasInnerFrame: boolean
  hasRivets: boolean
  /** Превью-цвета для селектора тем */
  previewColors: [string, string, string]
}

export interface IconPackDefinition {
  id: IconPackId
  labelKey: string
  description: string
  previewAccent: string
}

export const BEZ_THEMES: Record<DesignThemeId, BeZThemeDefinition> = {
  'cyber-neon': {
    id: 'cyber-neon',
    labelKey: 'bez.themes.cyber_neon',
    isDark: true,
    polarity: 'dark',
    backgroundGradient: ['#05080F', '#08101E', '#0B0B1A'],
    background: '#05080F',
    drawerBackground: '#0A0D16',
    surface: 'rgba(11, 20, 34, 0.88)',
    surfaceElevated: 'rgba(17, 27, 45, 0.94)',
    surfaceMuted: 'rgba(255, 255, 255, 0.06)',
    primary: '#00F5D4',
    primaryText: '#031312',
    secondary: '#D946EF',
    secondaryText: '#FFFFFF',
    border: 'rgba(0, 245, 212, 0.35)',
    borderStrong: '#00F5D4',
    glowColor: 'rgba(0, 245, 212, 0.28)',
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#F43F5E',
    userBubbleBg: '#06B6D4',
    userBubbleBorder: '#67E8F9',
    userBubbleText: '#041218',
    assistantCardBg: 'rgba(12, 19, 34, 0.88)',
    assistantCardBorder: 'rgba(0, 245, 212, 0.22)',
    routerCardBg: 'rgba(88, 28, 135, 0.36)',
    routerCardBorder: '#D946EF',
    inputBg: 'rgba(11, 20, 34, 0.94)',
    inputBorder: 'rgba(0, 245, 212, 0.55)',
    patternType: 'circuit',
    patternColor: '#00F5D4',
    patternAccent: '#D946EF',
    patternOpacity: 0.16,
    cardRadius: 18,
    pillRadius: 14,
    hasInnerFrame: false,
    hasRivets: false,
    previewColors: ['#05080F', '#00F5D4', '#D946EF']
  },
  'bio-light': {
    id: 'bio-light',
    labelKey: 'bez.themes.bio_light',
    isDark: false,
    polarity: 'light',
    backgroundGradient: ['#ECFBF6', '#F4F7FC', '#F4EEFD'],
    background: '#F2FAF8',
    drawerBackground: '#F7FAF9',
    surface: 'rgba(255, 255, 255, 0.86)',
    surfaceElevated: 'rgba(255, 255, 255, 0.96)',
    surfaceMuted: 'rgba(20, 184, 166, 0.08)',
    primary: '#14B8A6',
    primaryText: '#FFFFFF',
    secondary: '#A855F7',
    secondaryText: '#FFFFFF',
    border: 'rgba(20, 184, 166, 0.28)',
    borderStrong: '#14B8A6',
    glowColor: 'rgba(20, 184, 166, 0.16)',
    text: '#132A2E',
    textSecondary: '#4B6B70',
    textMuted: '#7E9AA0',
    success: '#059669',
    warning: '#D97706',
    danger: '#E11D48',
    userBubbleBg: '#99F6E4',
    userBubbleBorder: '#5EEAD4',
    userBubbleText: '#0F2E2B',
    assistantCardBg: 'rgba(255, 255, 255, 0.9)',
    assistantCardBorder: 'rgba(168, 85, 247, 0.22)',
    routerCardBg: 'rgba(243, 232, 255, 0.85)',
    routerCardBorder: '#C084FC',
    inputBg: 'rgba(255, 255, 255, 0.95)',
    inputBorder: 'rgba(20, 184, 166, 0.35)',
    patternType: 'bio',
    patternColor: '#14B8A6',
    patternAccent: '#A855F7',
    patternOpacity: 0.14,
    cardRadius: 22,
    pillRadius: 18,
    hasInnerFrame: false,
    hasRivets: false,
    previewColors: ['#ECFBF6', '#14B8A6', '#A855F7']
  },
  'art-deco': {
    id: 'art-deco',
    labelKey: 'bez.themes.art_deco',
    isDark: false,
    polarity: 'light',
    backgroundGradient: ['#F8F2E7', '#F2E8D5', '#EBDDC4'],
    background: '#F4ECDD',
    drawerBackground: '#F6EFE2',
    surface: 'rgba(253, 250, 243, 0.94)',
    surfaceElevated: '#FFFDF8',
    surfaceMuted: 'rgba(184, 147, 82, 0.12)',
    primary: '#1B5E52',
    primaryText: '#FFFDF8',
    secondary: '#7A1E3A',
    secondaryText: '#FFFDF8',
    border: 'rgba(184, 147, 82, 0.65)',
    borderStrong: '#B89352',
    glowColor: 'rgba(184, 147, 82, 0.22)',
    text: '#231C14',
    textSecondary: '#665640',
    textMuted: '#8F7D62',
    success: '#1B5E52',
    warning: '#B45309',
    danger: '#7A1E3A',
    userBubbleBg: '#1B5E52',
    userBubbleBorder: '#B89352',
    userBubbleText: '#FDF9F0',
    assistantCardBg: 'rgba(253, 250, 243, 0.96)',
    assistantCardBorder: '#B89352',
    routerCardBg: 'rgba(27, 94, 82, 0.92)',
    routerCardBorder: '#D4B06A',
    inputBg: '#FFFDF8',
    inputBorder: '#B89352',
    patternType: 'deco',
    patternColor: '#B89352',
    patternAccent: '#1B5E52',
    patternOpacity: 0.2,
    cardRadius: 12,
    pillRadius: 10,
    hasInnerFrame: true,
    hasRivets: false,
    previewColors: ['#F6EFE2', '#B89352', '#1B5E52']
  },
  'dark-metal': {
    id: 'dark-metal',
    labelKey: 'bez.themes.dark_metal',
    isDark: true,
    polarity: 'dark',
    backgroundGradient: ['#141619', '#1D1B1A', '#241D18'],
    background: '#161719',
    drawerBackground: '#191817',
    surface: 'rgba(34, 31, 28, 0.92)',
    surfaceElevated: 'rgba(43, 38, 34, 0.96)',
    surfaceMuted: 'rgba(200, 109, 59, 0.12)',
    primary: '#C86D3B',
    primaryText: '#FFF8F1',
    secondary: '#D9822B',
    secondaryText: '#1A130C',
    border: 'rgba(138, 102, 74, 0.65)',
    borderStrong: '#C86D3B',
    glowColor: 'rgba(200, 109, 59, 0.24)',
    text: '#EDE6DC',
    textSecondary: '#B3A28E',
    textMuted: '#7D6F61',
    success: '#6E9A68',
    warning: '#D9822B',
    danger: '#C24136',
    userBubbleBg: '#3A2E25',
    userBubbleBorder: '#C86D3B',
    userBubbleText: '#F5ECE1',
    assistantCardBg: 'rgba(34, 31, 28, 0.94)',
    assistantCardBorder: 'rgba(138, 102, 74, 0.55)',
    routerCardBg: 'rgba(58, 38, 25, 0.92)',
    routerCardBorder: '#D9822B',
    inputBg: 'rgba(28, 26, 24, 0.96)',
    inputBorder: 'rgba(200, 109, 59, 0.6)',
    patternType: 'metal',
    patternColor: '#8A664A',
    patternAccent: '#C86D3B',
    patternOpacity: 0.18,
    cardRadius: 10,
    pillRadius: 8,
    hasInnerFrame: false,
    hasRivets: true,
    previewColors: ['#161719', '#C86D3B', '#8A664A']
  }
}

export const BEZ_THEME_LIST: BeZThemeDefinition[] = [
  BEZ_THEMES['cyber-neon'],
  BEZ_THEMES['bio-light'],
  BEZ_THEMES['art-deco'],
  BEZ_THEMES['dark-metal']
]

export const DEFAULT_DESIGN_THEME_ID: DesignThemeId = 'cyber-neon'

export const BEZ_ICON_PACKS: Record<IconPackId, IconPackDefinition> = {
  neon: {
    id: 'neon',
    labelKey: 'bez.icons.neon',
    description: 'Светящиеся неоновые рамки в стиле Cyber',
    previewAccent: '#00F5D4'
  },
  crystal: {
    id: 'crystal',
    labelKey: 'bez.icons.crystal',
    description: 'Гранёное стекло с хромированным бликом',
    previewAccent: '#60A5FA'
  },
  morf: {
    id: 'morf',
    labelKey: 'bez.icons.morf',
    description: 'Матовый объёмный сквиркл с мягким свечением',
    previewAccent: '#A855F7'
  }
}

export const BEZ_ICON_PACK_LIST: IconPackDefinition[] = [
  BEZ_ICON_PACKS.neon,
  BEZ_ICON_PACKS.crystal,
  BEZ_ICON_PACKS.morf
]

export const DEFAULT_ICON_PACK_ID: IconPackId = 'neon'

/** Возвращает валидную тему по идентификатору с безопасным fallback на Cyber Neon */
export function resolveDesignTheme(themeId?: string | null): BeZThemeDefinition {
  if (themeId && themeId in BEZ_THEMES) {
    return BEZ_THEMES[themeId as DesignThemeId]
  }
  return BEZ_THEMES[DEFAULT_DESIGN_THEME_ID]
}

/** Возвращает валидный стиль иконок с безопасным fallback */
export function resolveIconPack(iconPackId?: string | null): IconPackDefinition {
  if (iconPackId && iconPackId in BEZ_ICON_PACKS) {
    return BEZ_ICON_PACKS[iconPackId as IconPackId]
  }
  return BEZ_ICON_PACKS[DEFAULT_ICON_PACK_ID]
}
