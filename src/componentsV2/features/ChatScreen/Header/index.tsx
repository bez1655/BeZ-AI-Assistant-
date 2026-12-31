import type { DrawerNavigationProp } from '@react-navigation/drawer'
import type { ParamListBase } from '@react-navigation/native'
import { DrawerActions, useNavigation } from '@react-navigation/native'
import React from 'react'

import { IconButton } from '@/componentsV2/base/IconButton'
import { Menu } from '@/componentsV2/icons/LucideIcon'
import XStack from '@/componentsV2/layout/XStack'
import { useAssistant } from '@/hooks/useAssistant'
import { useTheme } from '@/hooks/useTheme'
import type { Topic } from '@/types/assistant'

import { AssistantSelection } from './AssistantSelection'
import { HistoryTopicButton } from './HistoryTopicButton'
import { NewTopicButton } from './NewTopicButton'

interface HeaderBarProps {
  topic: Topic
}

export const ChatScreenHeader = ({ topic }: HeaderBarProps) => {
  const navigation = useNavigation<DrawerNavigationProp<ParamListBase>>()
  const { assistant, isLoading } = useAssistant(topic.assistantId)
  const { bezTheme } = useTheme()

  const handleMenuPress = () => {
    navigation.dispatch(DrawerActions.openDrawer())
  }

  if (isLoading || !assistant) {
    return null
  }

  return (
    <XStack className="relative h-11 items-center justify-between px-3.5">
      <XStack className="z-10 min-w-10 items-center">
        <IconButton onPress={handleMenuPress} icon={<Menu size={24} color={bezTheme.primary} />} />
      </XStack>
      <XStack className="z-10 min-w-10 items-center justify-end gap-4">
        <NewTopicButton assistant={assistant} />
        <HistoryTopicButton assistant={assistant} />
      </XStack>
      <XStack pointerEvents="box-none" className="absolute inset-y-0 left-3.5 right-3.5 items-center justify-center">
        <AssistantSelection assistant={assistant} topic={topic} />
      </XStack>
    </XStack>
  )
}
