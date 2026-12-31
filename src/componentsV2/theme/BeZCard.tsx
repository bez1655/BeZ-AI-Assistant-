import React from 'react'
import type { ViewProps } from 'react-native'
import { View } from 'react-native'

import { useTheme } from '@/hooks/useTheme'

export interface BeZCardProps extends ViewProps {
  className?: string
  /** Выделенная рамка (primary или secondary) */
  accent?: 'none' | 'primary' | 'secondary'
  /** Отключает свечение для плотных списков */
  flat?: boolean
}

/**
 * Универсальная тематическая карточка BeZ AI Assistant.
 * Автоматически добавляет:
 * - неоновое свечение в Cyber Neon,
 * - внутреннюю золотую рамку в Art Deco Pearl,
 * - угловые заклёпки в Industrial Dark Metal.
 */
export const BeZCard: React.FC<BeZCardProps> = ({
  children,
  className = '',
  accent = 'none',
  flat = false,
  style,
  ...props
}) => {
  const { bezTheme } = useTheme()

  const borderColor =
    accent === 'primary' ? bezTheme.borderStrong : accent === 'secondary' ? bezTheme.secondary : bezTheme.border

  const backgroundColor =
    accent === 'secondary' ? bezTheme.routerCardBg : flat ? bezTheme.surface : bezTheme.surfaceElevated

  return (
    <View
      className={`overflow-hidden ${className}`}
      style={[
        {
          backgroundColor,
          borderColor,
          borderWidth: bezTheme.hasInnerFrame ? 1.5 : 1,
          borderRadius: bezTheme.cardRadius,
          shadowColor: accent === 'secondary' ? bezTheme.secondary : bezTheme.glowColor,
          shadowOpacity: flat ? 0 : bezTheme.isDark ? 0.35 : 0.14,
          shadowRadius: flat ? 0 : 10,
          shadowOffset: { width: 0, height: 3 },
          elevation: flat ? 0 : 3
        },
        style
      ]}
      {...props}>
      {bezTheme.hasInnerFrame && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 3,
            left: 3,
            right: 3,
            bottom: 3,
            borderRadius: Math.max(4, bezTheme.cardRadius - 3),
            borderWidth: 0.75,
            borderColor: bezTheme.border,
            opacity: 0.7
          }}
        />
      )}

      {bezTheme.hasRivets && (
        <>
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 6,
              left: 6,
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: bezTheme.borderStrong,
              opacity: 0.75
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 6,
              right: 6,
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: bezTheme.borderStrong,
              opacity: 0.75
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              bottom: 6,
              left: 6,
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: bezTheme.borderStrong,
              opacity: 0.75
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              bottom: 6,
              right: 6,
              width: 4,
              height: 4,
              borderRadius: 2,
              backgroundColor: bezTheme.borderStrong,
              opacity: 0.75
            }}
          />
        </>
      )}

      {children}
    </View>
  )
}
