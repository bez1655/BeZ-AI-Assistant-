import React, { memo } from 'react'
import { Pressable, View } from 'react-native'

import Text from '@/componentsV2/base/Text'
import XStack from '@/componentsV2/layout/XStack'
import YStack from '@/componentsV2/layout/YStack'
import { useTheme } from '@/hooks/useTheme'
import type { Assistant } from '@/types/assistant'

import EmojiAvatar from './EmojiAvatar'
import GroupTag from './GroupTag'

interface AssistantItemCardProps {
  assistant: Assistant
  onAssistantPress: (assistant: Assistant) => void
}

const AssistantItemCard = ({ assistant, onAssistantPress }: AssistantItemCardProps) => {
  const { isDark } = useTheme()

  const handlePress = () => {
    onAssistantPress(assistant)
  }

  return (
    <View className="w-full">
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        className="bg-card border-border active:bg-primary/10 h-[230px] overflow-hidden rounded-2xl border"
        style={{ height: 230 }}>
        <YStack className="flex-1 items-center gap-2 rounded-2xl px-3.5 py-4">
          <EmojiAvatar emoji={assistant.emoji} size={64} borderWidth={2} borderColor={isDark ? '#6366F1' : '#C7D2FE'} />
          <Text className="text-foreground text-center text-base" numberOfLines={2} ellipsizeMode="tail">
            {assistant.name}
          </Text>
          <YStack className="flex-1 items-center justify-between">
            <Text
              className="text-foreground-secondary text-center text-xs leading-4"
              numberOfLines={3}
              ellipsizeMode="tail">
              {assistant.description}
            </Text>
            <XStack className="h-[18px] flex-wrap justify-center gap-2.5 overflow-hidden">
              {assistant.group &&
                assistant.group.map((group, index) => (
                  <GroupTag key={index} group={group} className="primary-badge border-[0.5px] text-[10px]" />
                ))}
            </XStack>
          </YStack>
        </YStack>
      </Pressable>
    </View>
  )
}

export default memo(AssistantItemCard)
