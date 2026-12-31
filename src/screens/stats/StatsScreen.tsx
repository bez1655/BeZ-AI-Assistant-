import { DollarSign, Folder, MessageCircle, MessageSquareText, Star } from 'lucide-react-native'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { RefreshControl, ScrollView, View } from 'react-native'

import { BeZCard, HeaderBar, SafeAreaContainer, Text, XStack, YStack } from '@/componentsV2'
import { useStats } from '@/hooks/useStats'
import { useTheme } from '@/hooks/useTheme'
import { formatUsd } from '@/services/BudgetService'

/**
 * Экран «Статистика» с 4 карточками метрик, индикатором дневного бюджета,
 * распределением по категориям и описанием локального хранения.
 */
export default function StatsScreen() {
  const { t } = useTranslation()
  const { bezTheme } = useTheme()
  const { stats, isLoading, refresh } = useStats()

  const budgetColor =
    stats.budget.status === 'exceeded'
      ? bezTheme.danger
      : stats.budget.status === 'warning'
        ? bezTheme.warning
        : bezTheme.success

  const maxCategoryCount = Math.max(1, ...stats.distribution.map(item => item.count))

  return (
    <SafeAreaContainer className="flex-1">
      <HeaderBar title={t('bez.stats.title')} />

      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={bezTheme.primary} />}
        contentContainerStyle={{ gap: 14, paddingTop: 6, paddingBottom: 36 }}>
        {/* Сетка метрик 2×2 */}
        <XStack className="gap-3">
          <BeZCard className="flex-1 p-4">
            <MessageCircle size={20} color={bezTheme.primary} />
            <Text className="mt-2 text-2xl font-extrabold" style={{ color: bezTheme.primary }}>
              {stats.totalChats}
            </Text>
            <Text className="mt-0.5 text-xs" style={{ color: bezTheme.textSecondary }}>
              {t('bez.stats.chats_label')}
            </Text>
          </BeZCard>

          <BeZCard className="flex-1 p-4">
            <MessageSquareText size={20} color={bezTheme.secondary} />
            <Text className="mt-2 text-2xl font-extrabold" style={{ color: bezTheme.text }}>
              {stats.totalMessages}
            </Text>
            <Text className="mt-0.5 text-xs" style={{ color: bezTheme.textSecondary }}>
              {t('bez.stats.messages_label')}
            </Text>
          </BeZCard>
        </XStack>

        <XStack className="gap-3">
          <BeZCard className="flex-1 p-4">
            <Star size={20} color={bezTheme.warning} fill={bezTheme.warning} />
            <Text className="mt-2 text-2xl font-extrabold" style={{ color: bezTheme.warning }}>
              {stats.favoriteChats}
            </Text>
            <Text className="mt-0.5 text-xs" style={{ color: bezTheme.textSecondary }}>
              {t('bez.stats.favorites_label')}
            </Text>
          </BeZCard>

          <BeZCard className="flex-1 p-4">
            <DollarSign size={20} color={bezTheme.success} />
            <Text className="mt-2 text-xl font-extrabold" style={{ color: bezTheme.success }}>
              ${formatUsd(stats.budget.spentTodayUsd)}
            </Text>
            <Text className="mt-0.5 text-xs" style={{ color: bezTheme.textSecondary }}>
              {t('bez.stats.today_label')}
            </Text>
          </BeZCard>
        </XStack>

        {/* Бюджет на сегодня */}
        <BeZCard accent="primary" className="p-4">
          <XStack className="items-center justify-between">
            <Text className="text-base font-bold" style={{ color: bezTheme.text }}>
              {t('bez.stats.budget_today')}
            </Text>
            <Text className="text-xs font-extrabold" style={{ color: budgetColor }}>
              {stats.budget.status === 'exceeded' ? t('bez.stats.budget_exceeded') : t('bez.stats.budget_ok')}
            </Text>
          </XStack>

          <View
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: bezTheme.surfaceMuted }}>
            <View
              className="h-full rounded-full"
              style={{
                width: `${Math.max(4, Math.round(stats.budget.progressRatio * 100))}%`,
                backgroundColor: budgetColor
              }}
            />
          </View>

          <Text className="mt-2 text-xs" style={{ color: bezTheme.textSecondary }}>
            {t('bez.stats.budget_remaining', {
              spent: formatUsd(stats.budget.spentTodayUsd),
              limit: stats.budget.dailyLimitUsd.toFixed(2),
              left: formatUsd(stats.budget.remainingUsd)
            })}
          </Text>
        </BeZCard>

        {/* Распределение по категориям */}
        <BeZCard className="p-4">
          <Text className="text-base font-bold" style={{ color: bezTheme.text }}>
            {t('bez.stats.categories_distribution')}
          </Text>

          <YStack className="mt-4 gap-3">
            {stats.distribution.map(item => (
              <YStack key={item.id} className="gap-1.5">
                <XStack className="items-center justify-between">
                  <XStack className="items-center gap-2">
                    <Folder size={14} color={item.color} />
                    <Text className="text-xs font-semibold" style={{ color: bezTheme.text }}>
                      {item.name}
                    </Text>
                  </XStack>
                  <Text className="text-xs font-bold" style={{ color: bezTheme.textSecondary }}>
                    {item.count}
                  </Text>
                </XStack>
                <View
                  className="h-2.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: bezTheme.surfaceMuted }}>
                  <View
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(item.count > 0 ? 10 : 2, Math.round((item.count / maxCategoryCount) * 100))}%`,
                      backgroundColor: item.color
                    }}
                  />
                </View>
              </YStack>
            ))}
          </YStack>
        </BeZCard>

        {/* Информация */}
        <BeZCard accent="secondary" className="p-4">
          <Text className="text-sm font-bold" style={{ color: bezTheme.isDark ? '#FFFFFF' : bezTheme.text }}>
            {t('bez.stats.info_title')}
          </Text>
          <Text
            className="mt-1.5 text-xs leading-5"
            style={{ color: bezTheme.isDark ? '#E2E8F0' : bezTheme.textSecondary }}>
            {t('bez.stats.info_body')}
          </Text>
        </BeZCard>
      </ScrollView>
    </SafeAreaContainer>
  )
}
