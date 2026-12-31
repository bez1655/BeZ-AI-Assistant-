import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { View } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import type { IconPackId } from '@/types'

export interface ThemedIconProps {
  children: React.ReactNode
  size?: number
  accentColor?: string
  packOverride?: IconPackId
  className?: string
}

/**
 * Контейнер иконок в одном из 3 фирменных стилей из src/assets/branding/icons/:
 * - neon: светящаяся неоновая рамка (iconeon.png)
 * - crystal: глянцевый гранёный корпус со стеклянным бликом (icocristal.png)
 * - morf: матовый объёмный сквиркл (icomorf.png)
 */
export const ThemedIcon: React.FC<ThemedIconProps> = ({
  children,
  size = 38,
  accentColor,
  packOverride,
  className = ''
}) => {
  const { bezTheme, iconPackId } = useTheme()
  const activePack = packOverride ?? iconPackId
  const accent = accentColor ?? bezTheme.primary
  const radius = Math.round(size * 0.28)

  if (activePack === 'crystal') {
    return (
      <View
        className={`items-center justify-center overflow-hidden ${className}`}
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          borderWidth: 1.5,
          borderColor: 'rgba(226, 232, 240, 0.72)',
          shadowColor: accent,
          shadowOpacity: 0.45,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 4
        }}>
        <LinearGradient
          colors={[`${accent}55`, bezTheme.isDark ? '#0F172A' : '#E2E8F0', `${bezTheme.secondary}44`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ position: 'absolute', inset: 0 }}
        />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '44%',
            backgroundColor: 'rgba(255,255,255,0.22)'
          }}
        />
        {children}
      </View>
    )
  }

  if (activePack === 'morf') {
    return (
      <View
        className={`items-center justify-center ${className}`}
        style={{
          width: size,
          height: size,
          borderRadius: radius + 2,
          borderWidth: 1,
          borderColor: bezTheme.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.85)',
          backgroundColor: bezTheme.isDark ? 'rgba(30, 34, 44, 0.92)' : 'rgba(241, 245, 249, 0.95)',
          shadowColor: '#000',
          shadowOpacity: bezTheme.isDark ? 0.5 : 0.14,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 3 },
          elevation: 3
        }}>
        {children}
      </View>
    )
  }

  // Стиль по умолчанию: neon
  return (
    <View
      className={`items-center justify-center ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        borderWidth: 1.5,
        borderColor: accent,
        backgroundColor: bezTheme.isDark ? `${accent}18` : `${accent}14`,
        shadowColor: accent,
        shadowOpacity: bezTheme.isDark ? 0.65 : 0.25,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 0 },
        elevation: 4
      }}>
      {children}
    </View>
  )
}
