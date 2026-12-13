import React from 'react'
import { Image, View } from 'react-native'

import { useTheme } from '@/hooks/useTheme'

const regions = {
  models: [558, 244],
  settings: [248, 244],
  assistants: [558, 446],
  data: [176, 1228],
  about: [428, 1228]
} as const

type BrandIconName = keyof typeof regions

interface BrandIconProps {
  name: BrandIconName
  fallback: React.ReactNode
  size?: number
}

// The original 704 × 1524 sheet contains labeled icons.
// Clip only the icon cells, keeping the labels outside the viewport.
export default function BrandIcon({ name, fallback, size = 36 }: BrandIconProps) {
  const { isDark } = useTheme()
  const [x, y] = regions[name]
  const scale = size / 104

  if (!isDark) return <>{fallback}</>

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: 8, overflow: 'hidden' }}>
      <Image
        accessible={false}
        source={require('@/assets/branding/icons/iconeon.png')}
        resizeMode="stretch"
        style={{
          position: 'absolute',
          width: 704 * scale,
          height: 1524 * scale,
          left: -x * scale,
          top: -y * scale
        }}
      />
    </View>
  )
}
