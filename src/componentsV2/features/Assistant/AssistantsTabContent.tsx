import { LegendList } from '@legendapp/list'
import React, { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import Text from '@/componentsV2/base/Text'
import YStack from '@/componentsV2/layout/YStack'
import type { Assistant } from '@/types/assistant'

import AssistantItemCard from './AssistantItemCard'

interface AssistantsTabProps {
  assistants: Assistant[]
  onAssistantPress: (assistant: Assistant) => void
  numColumns?: number
  estimatedItemSize?: number
}

const AssistantsTabContent: React.FC<AssistantsTabProps> = ({ assistants, onAssistantPress, numColumns }) => {
  const { t } = useTranslation()
  const insets = useSafeAreaInsets()
  const { width, fontScale } = useWindowDimensions()
  const columns = numColumns ?? (fontScale > 1.2 || width < 360 ? 1 : width >= 800 ? 3 : 2)

  const renderItem = useCallback(
    ({ item }: { item: Assistant }) => <AssistantItemCard assistant={item} onAssistantPress={onAssistantPress} />,
    [onAssistantPress]
  )

  if (!assistants || assistants.length === 0) {
    return (
      <YStack className="flex-1 items-center justify-center p-5">
        <Text className="text-base text-zinc-400/60">{t('assistants.market.empty_state')}</Text>
      </YStack>
    )
  }

  return (
    <YStack className="flex-1">
      <LegendList
        data={assistants}
        renderItem={renderItem}
        key={columns}
        numColumns={columns}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        recycleItems
        drawDistance={100}
        estimatedItemSize={230}
        contentContainerStyle={{ paddingBottom: insets.bottom, gap: 8 }}
      />
    </YStack>
  )
}

export default AssistantsTabContent
