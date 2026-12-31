import { cn } from 'heroui-native'
import React from 'react'
import type { ViewProps } from 'react-native'
import { View } from 'react-native'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'

import { ThemeBackground } from '@/componentsV2/theme/ThemeBackground'
import { useTheme } from '@/hooks/useTheme'

export interface SafeAreaContainerProps extends ViewProps {
  className?: string
  /** Скрывает процедурный фон активной темы (например, для прозрачных оверлеев) */
  disableBackground?: boolean
}

const SafeAreaContainer: React.FC<SafeAreaContainerProps> = ({
  className = '',
  disableBackground = false,
  children,
  style,
  ...props
}) => {
  const insets = useSafeAreaInsets()
  const { bezTheme } = useTheme()
  const composed = cn('flex-1', className)

  return (
    <SafeAreaProvider>
      <View
        className={composed}
        style={[
          {
            backgroundColor: disableBackground ? 'transparent' : bezTheme.background,
            paddingTop: insets.top,
            paddingLeft: insets.left,
            paddingRight: insets.right,
            paddingBottom: insets.bottom
          },
          style
        ]}
        {...props}>
        {!disableBackground && <ThemeBackground />}
        {children}
      </View>
    </SafeAreaProvider>
  )
}

export default SafeAreaContainer
