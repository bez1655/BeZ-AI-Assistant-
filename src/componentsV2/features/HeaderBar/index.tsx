import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Pressable } from 'react-native'

import Text from '@/componentsV2/base/Text'
import XStack from '@/componentsV2/layout/XStack'

import { useTheme } from '@/hooks/useTheme'

import { ArrowLeft } from '../../icons/LucideIcon'

export interface HeaderBarButton {
  icon: React.ReactNode
  onPress: () => void
}

export interface HeaderBarProps {
  title?: string
  onBackPress?: () => void
  leftButton?: HeaderBarButton
  rightButton?: HeaderBarButton
  rightButtons?: HeaderBarButton[]
  showBackButton?: boolean
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  title = '',
  onBackPress,
  leftButton,
  rightButton,
  rightButtons,
  showBackButton = true
}) => {
  const buttonsToRender = rightButtons || (rightButton ? [rightButton] : [])
  const navigation = useNavigation<any>()
  const { bezTheme } = useTheme()

  const handleBack = () => {
    if (onBackPress) return onBackPress()
    navigation?.goBack?.()
  }

  return (
    <XStack className="relative h-12 items-center justify-between px-4">
      {/* Левая кнопка */}
      <XStack className="min-w-[40px] items-center">
        {leftButton ? (
          <Pressable
            hitSlop={10}
            onPress={leftButton.onPress}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
            {leftButton.icon}
          </Pressable>
        ) : showBackButton ? (
          <Pressable hitSlop={10} onPress={handleBack} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
            <ArrowLeft size={24} color={bezTheme.text} />
          </Pressable>
        ) : (
          <XStack className="w-[40px]" />
        )}
      </XStack>

      {/* Правая группа кнопок */}
      <XStack className="min-w-[40px] items-center justify-end">
        {buttonsToRender.length > 0 ? (
          <XStack className="gap-3">
            {buttonsToRender.map((button, index) => (
              <Pressable
                key={index}
                hitSlop={10}
                onPress={button.onPress}
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
                {button.icon}
              </Pressable>
            ))}
          </XStack>
        ) : (
          <XStack className="w-[40px]" />
        )}
      </XStack>

      {/* Заголовок по центру */}
      <XStack className="absolute inset-y-0 left-12 right-12 items-center justify-center" pointerEvents="none">
        <Text className="text-center text-[18px] font-bold" numberOfLines={1} style={{ color: bezTheme.text }}>
          {title}
        </Text>
      </XStack>
    </XStack>
  )
}

export default HeaderBar
