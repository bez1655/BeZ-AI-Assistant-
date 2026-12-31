import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Keyboard, Pressable } from 'react-native'

import Text from '@/componentsV2/base/Text'
import { ChevronRight } from '@/componentsV2/icons'
import XStack from '@/componentsV2/layout/XStack'
import YStack from '@/componentsV2/layout/YStack'
import { useSettings } from '@/hooks/useSettings'
import { useTheme } from '@/hooks/useTheme'
import type { Assistant, Topic } from '@/types/assistant'
import type { HomeNavigationProps } from '@/types/naviagate'

interface AssistantSelectionProps {
  assistant: Assistant
  topic: Topic
}

export const AssistantSelection: React.FC<AssistantSelectionProps> = ({ assistant, topic }) => {
  const navigation = useNavigation<HomeNavigationProps>()
  const { bezTheme } = useTheme()
  const { autoRouterEnabled } = useSettings()

  const handlePress = () => {
    Keyboard.dismiss()
    navigation.navigate('ModelSelectorScreen')
  }

  const subtitle = autoRouterEnabled
    ? `Auto → ${assistant.model?.name ?? assistant.name}`
    : (assistant.model?.name ?? assistant.name)

  return (
    <Pressable onPress={handlePress} className="active:opacity-65">
      <XStack className="items-center justify-center">
        <YStack className="items-center justify-start gap-0.5">
          <XStack className="items-center justify-start gap-0.5">
            <Text
              className="max-w-[44vw] text-[15px] font-bold"
              style={{ color: bezTheme.text }}
              ellipsizeMode="tail"
              numberOfLines={1}>
              {topic.name}
            </Text>
            <ChevronRight color={bezTheme.primary} size={17} />
          </XStack>
          <Text
            className="max-w-[48vw] text-center text-[11px] font-medium"
            style={{ color: autoRouterEnabled ? bezTheme.primary : bezTheme.textSecondary }}
            ellipsizeMode="tail"
            numberOfLines={1}>
            {subtitle}
          </Text>
        </YStack>
      </XStack>
    </Pressable>
  )
}
