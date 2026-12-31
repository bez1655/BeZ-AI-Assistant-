import { useNavigation } from '@react-navigation/native'
import { Switch } from 'heroui-native'
import {
  Bot,
  Cloud,
  DollarSign,
  Globe,
  HardDrive,
  Info,
  KeyRound,
  Package,
  Palette,
  Settings2,
  Sparkles
} from 'lucide-react-native'
import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, TextInput, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'

import {
  BeZCard,
  HeaderBar,
  Image,
  PressableRow,
  RowRightArrow,
  SafeAreaContainer,
  Text,
  ThemedIcon,
  XStack,
  YStack
} from '@/componentsV2'
import { useSettings } from '@/hooks/useSettings'
import { useStats } from '@/hooks/useStats'
import { useSwipeGesture } from '@/hooks/useSwipeGesture'
import { useTheme } from '@/hooks/useTheme'
import { formatUsd } from '@/services/BudgetService'
import { BEZ_ICON_PACK_LIST, BEZ_THEME_LIST } from '@/theme/themes'
import type { HomeNavigationProps } from '@/types/naviagate'

export default function SettingsScreen() {
  const { t } = useTranslation()
  const navigation = useNavigation<HomeNavigationProps>()
  const { bezTheme, designThemeId, iconPackId } = useTheme()
  const {
    avatar,
    userName,
    autoRouterEnabled,
    preferFreeModels,
    allowPaidModels,
    dailyBudgetUsd,
    setAutoRouterEnabled,
    setPreferFreeModels,
    setAllowPaidModels,
    setDailyBudgetUsd,
    setDesignTheme,
    setIconPack
  } = useSettings()
  const { stats, refresh } = useStats()
  const panGesture = useSwipeGesture()

  const [budgetDraft, setBudgetDraft] = useState(String(dailyBudgetUsd))

  useEffect(() => {
    setBudgetDraft(String(dailyBudgetUsd))
  }, [dailyBudgetUsd])

  const handleSaveBudget = async () => {
    const parsed = Number.parseFloat(budgetDraft.replace(',', '.'))
    if (Number.isFinite(parsed) && parsed > 0) {
      await setDailyBudgetUsd(parsed)
      await refresh()
    }
  }

  const deepLinks = [
    {
      title: t('settings.assistant.title'),
      screen: 'AssistantSettings',
      specificScreen: 'AssistantSettingsScreen',
      icon: <Package size={20} color={bezTheme.primary} />
    },
    {
      title: t('settings.websearch.title'),
      screen: 'WebSearchSettings',
      specificScreen: 'WebSearchSettingsScreen',
      icon: <Globe size={20} color={bezTheme.primary} />
    },
    {
      title: t('settings.general.title'),
      screen: 'GeneralSettings',
      specificScreen: 'GeneralSettingsScreen',
      icon: <Settings2 size={20} color={bezTheme.secondary} />
    },
    {
      title: t('settings.data.title'),
      screen: 'DataSourcesSettings',
      specificScreen: 'DataSettingsScreen',
      icon: <HardDrive size={20} color={bezTheme.warning} />
    },
    {
      title: t('settings.about.title'),
      screen: 'AboutSettings',
      specificScreen: 'AboutScreen',
      icon: <Info size={20} color={bezTheme.textSecondary} />
    }
  ]

  return (
    <SafeAreaContainer className="flex-1">
      <GestureDetector gesture={panGesture}>
        <View collapsable={false} className="flex-1">
          <HeaderBar title={t('settings.title')} />

          <ScrollView
            className="flex-1 px-4"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: 14, paddingTop: 4, paddingBottom: 36 }}>
            {/* Профиль */}
            <Pressable
              onPress={() => navigation.navigate('AboutSettings', { screen: 'PersonalScreen' })}
              className="active:opacity-85">
              <BeZCard className="px-4 py-3.5">
                <XStack className="items-center justify-between">
                  <XStack className="items-center gap-3">
                    <ThemedIcon size={44} accentColor={bezTheme.primary}>
                      <Image
                        source={avatar ? { uri: avatar } : require('@/assets/app-icon/icon.png')}
                        className="h-9 w-9 rounded-lg"
                        accessibilityLabel={userName}
                      />
                    </ThemedIcon>
                    <YStack>
                      <Text className="text-base font-extrabold" style={{ color: bezTheme.text }}>
                        {userName}
                      </Text>
                      <Text className="text-xs" style={{ color: bezTheme.textSecondary }}>
                        {t('bez.app.name')}
                      </Text>
                    </YStack>
                  </XStack>
                  <RowRightArrow />
                </XStack>
              </BeZCard>
            </Pressable>

            {/* Ключи и провайдеры */}
            <BeZCard accent="primary" className="p-4">
              <XStack className="items-center gap-2">
                <KeyRound size={18} color={bezTheme.warning} />
                <Text className="text-base font-bold" style={{ color: bezTheme.text }}>
                  {t('bez.settings.keys_section')}
                </Text>
              </XStack>
              <Pressable
                onPress={() => navigation.navigate('ProvidersSettings', { screen: 'ProviderListScreen' })}
                className="mt-3 flex-row items-center justify-center gap-2 py-3 active:opacity-85"
                style={{
                  backgroundColor: bezTheme.primary,
                  borderRadius: bezTheme.pillRadius
                }}>
                <Cloud size={17} color={bezTheme.primaryText} />
                <Text className="text-sm font-extrabold" style={{ color: bezTheme.primaryText }}>
                  {t('bez.settings.keys_manage')}
                </Text>
              </Pressable>
              <Text className="mt-2 text-xs leading-4" style={{ color: bezTheme.textSecondary }}>
                {t('bez.settings.keys_hint')}
              </Text>
            </BeZCard>

            {/* Модели и Auto-режим */}
            <BeZCard className="gap-3.5 p-4">
              <XStack className="items-center gap-2">
                <Bot size={18} color={bezTheme.primary} />
                <Text className="text-base font-bold" style={{ color: bezTheme.text }}>
                  {t('bez.settings.models_section')}
                </Text>
              </XStack>

              <XStack className="items-center justify-between">
                <Text className="flex-1 text-sm font-medium" style={{ color: bezTheme.text }}>
                  {t('bez.settings.auto_select')}
                </Text>
                <Switch isSelected={autoRouterEnabled} onSelectedChange={setAutoRouterEnabled} />
              </XStack>

              <XStack className="items-center justify-between">
                <Text className="flex-1 text-sm font-medium" style={{ color: bezTheme.text }}>
                  {t('bez.settings.prefer_free')}
                </Text>
                <Switch isSelected={preferFreeModels} onSelectedChange={setPreferFreeModels} />
              </XStack>

              <XStack className="items-center justify-between">
                <Text className="flex-1 text-sm font-medium" style={{ color: bezTheme.text }}>
                  {t('bez.settings.allow_paid')}
                </Text>
                <Switch isSelected={allowPaidModels} onSelectedChange={setAllowPaidModels} />
              </XStack>
            </BeZCard>

            {/* Бюджет */}
            <BeZCard className="gap-2.5 p-4">
              <XStack className="items-center gap-2">
                <DollarSign size={18} color={bezTheme.warning} />
                <Text className="text-base font-bold" style={{ color: bezTheme.text }}>
                  {t('bez.settings.budget_section')}
                </Text>
              </XStack>

              <XStack className="items-center gap-2.5">
                <TextInput
                  value={budgetDraft}
                  onChangeText={setBudgetDraft}
                  onEndEditing={handleSaveBudget}
                  keyboardType="decimal-pad"
                  style={{
                    flex: 1,
                    backgroundColor: bezTheme.inputBg,
                    borderColor: bezTheme.inputBorder,
                    borderWidth: 1,
                    borderRadius: bezTheme.pillRadius,
                    color: bezTheme.text,
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    fontSize: 15
                  }}
                />
                <Pressable
                  onPress={handleSaveBudget}
                  className="px-4 py-2.5 active:opacity-80"
                  style={{
                    backgroundColor: bezTheme.secondary,
                    borderRadius: bezTheme.pillRadius
                  }}>
                  <Text className="text-xs font-bold" style={{ color: bezTheme.secondaryText }}>
                    {t('common.save')}
                  </Text>
                </Pressable>
              </XStack>

              <Text className="text-xs" style={{ color: bezTheme.textSecondary }}>
                {t('bez.settings.budget_spent', {
                  spent: formatUsd(stats.budget.spentTodayUsd),
                  limit: dailyBudgetUsd.toFixed(2)
                })}
              </Text>
            </BeZCard>

            {/* Тема и стиль иконок */}
            <BeZCard className="gap-3 p-4">
              <XStack className="items-center gap-2">
                <Palette size={18} color={bezTheme.secondary} />
                <Text className="text-base font-bold" style={{ color: bezTheme.text }}>
                  {t('bez.settings.theme_section')}
                </Text>
              </XStack>

              <YStack className="gap-2">
                {BEZ_THEME_LIST.map(themeItem => {
                  const active = themeItem.id === designThemeId
                  return (
                    <Pressable
                      key={themeItem.id}
                      onPress={() => setDesignTheme(themeItem.id)}
                      className="flex-row items-center justify-between px-3 py-2.5 active:opacity-80"
                      style={{
                        backgroundColor: active ? `${bezTheme.primary}20` : bezTheme.surfaceMuted,
                        borderColor: active ? bezTheme.primary : bezTheme.border,
                        borderWidth: active ? 1.5 : 1,
                        borderRadius: bezTheme.pillRadius
                      }}>
                      <XStack className="items-center gap-2.5">
                        <XStack className="gap-1">
                          {themeItem.previewColors.map(color => (
                            <View
                              key={color}
                              style={{
                                width: 14,
                                height: 14,
                                borderRadius: 7,
                                backgroundColor: color,
                                borderWidth: 0.7,
                                borderColor: bezTheme.border
                              }}
                            />
                          ))}
                        </XStack>
                        <Text className="text-sm font-semibold" style={{ color: bezTheme.text }}>
                          {t(themeItem.labelKey)}
                        </Text>
                      </XStack>
                      {active && <Sparkles size={15} color={bezTheme.primary} />}
                    </Pressable>
                  )
                })}
              </YStack>

              <Text className="mt-1 text-xs font-bold" style={{ color: bezTheme.textSecondary }}>
                {t('bez.settings.icon_pack')}
              </Text>

              <XStack className="gap-2">
                {BEZ_ICON_PACK_LIST.map(pack => {
                  const active = pack.id === iconPackId
                  return (
                    <Pressable
                      key={pack.id}
                      onPress={() => setIconPack(pack.id)}
                      className="flex-1 items-center gap-1.5 py-2.5 active:opacity-80"
                      style={{
                        backgroundColor: active ? `${bezTheme.secondary}22` : bezTheme.surfaceMuted,
                        borderColor: active ? bezTheme.secondary : bezTheme.border,
                        borderWidth: active ? 1.5 : 1,
                        borderRadius: bezTheme.pillRadius
                      }}>
                      <ThemedIcon size={30} accentColor={pack.previewAccent} packOverride={pack.id}>
                        <Sparkles size={14} color={pack.previewAccent} />
                      </ThemedIcon>
                      <Text className="text-[11px] font-bold" numberOfLines={1} style={{ color: bezTheme.text }}>
                        {t(pack.labelKey).split(' ')[0]}
                      </Text>
                    </Pressable>
                  )
                })}
              </XStack>
            </BeZCard>

            {/* Все разделы настроек Cherry Studio */}
            <BeZCard className="overflow-hidden">
              {deepLinks.map(item => (
                <PressableRow
                  key={item.screen}
                  onPress={() => navigation.navigate(item.screen as any, { screen: item.specificScreen })}>
                  <XStack className="items-center gap-3">
                    {item.icon}
                    <Text className="text-sm font-semibold" style={{ color: bezTheme.text }}>
                      {item.title}
                    </Text>
                  </XStack>
                  <RowRightArrow />
                </PressableRow>
              ))}
            </BeZCard>
          </ScrollView>
        </View>
      </GestureDetector>
    </SafeAreaContainer>
  )
}
