import { Sparkles } from 'lucide-react-native'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import Text from '@/componentsV2/base/Text'
import XStack from '@/componentsV2/layout/XStack'
import YStack from '@/componentsV2/layout/YStack'
import { BeZCard } from '@/componentsV2/theme'
import { useTheme } from '@/hooks/useTheme'
import type { RoutingMeta } from '@/types/message'

interface AutoRouterCardProps {
  routingMeta: RoutingMeta
}

/**
 * Системная карточка решения локального Auto-Router в ленте чата.
 * Показывает тип задачи, выбранную модель, уровень сложности и признак FREE.
 */
export const AutoRouterCard: React.FC<AutoRouterCardProps> = ({ routingMeta }) => {
  const { t } = useTranslation()
  const { bezTheme } = useTheme()

  return (
    <View className="px-3.5">
      <BeZCard accent="secondary" flat className="px-3.5 py-2.5">
        <XStack className="items-center gap-2.5">
          <View
            className="h-7 w-7 items-center justify-center rounded-full"
            style={{ backgroundColor: `${bezTheme.secondary}28` }}>
            <Sparkles size={15} color={bezTheme.secondaryText} />
          </View>
          <YStack className="flex-1 gap-0.5">
            <Text className="text-xs font-bold" style={{ color: bezTheme.isDark ? '#F8FAFC' : bezTheme.text }}>
              {t('bez.chat.task_badge', {
                task: routingMeta.taskLabel,
                model: routingMeta.selectedModelName
              })}
            </Text>
            <Text className="text-[11px]" style={{ color: bezTheme.isDark ? '#E2E8F0' : bezTheme.textSecondary }}>
              {t('bez.chat.task_meta', {
                task: routingMeta.taskLabel,
                complexity: routingMeta.complexity,
                provider: routingMeta.isFreeModel ? `${routingMeta.providerId} • FREE` : routingMeta.providerId
              })}
            </Text>
          </YStack>
        </XStack>
      </BeZCard>
    </View>
  )
}
