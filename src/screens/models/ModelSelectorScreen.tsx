import { useNavigation } from '@react-navigation/native'
import { Bot, Check, Sparkles } from 'lucide-react-native'
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, Pressable, View } from 'react-native'

import { BeZCard, HeaderBar, SafeAreaContainer, SearchInput, Text, XStack, YStack } from '@/componentsV2'
import { isFreeModel } from '@/config/models/free'
import { useAssistant } from '@/hooks/useAssistant'
import { useAllProviders } from '@/hooks/useProviders'
import { useSettings } from '@/hooks/useSettings'
import { useTheme } from '@/hooks/useTheme'
import { useToast } from '@/hooks/useToast'
import { useCurrentTopic } from '@/hooks/useTopic'
import type { Model } from '@/types/assistant'

/**
 * Экран «Выбор модели» с режимом Auto (умный выбор), фильтром «Только FREE»
 * и справкой о локальной маршрутизации запросов.
 */
export default function ModelSelectorScreen() {
  const { t } = useTranslation()
  const navigation = useNavigation()
  const { bezTheme } = useTheme()
  const { providers } = useAllProviders()
  const { currentTopic } = useCurrentTopic()
  const { assistant, updateAssistant } = useAssistant(currentTopic?.assistantId ?? '')
  const { autoRouterEnabled, setAutoRouterEnabled, preferFreeModels, setPreferFreeModels } = useSettings()
  const toast = useToast()

  const [searchQuery, setSearchQuery] = useState('')
  const [onlyFree, setOnlyFree] = useState(preferFreeModels)

  const allModels: (Model & { providerName: string; isFree: boolean })[] = []
  for (const provider of providers) {
    if (provider.enabled === false) continue
    for (const model of provider.models ?? []) {
      const freeFlag = isFreeModel(model) || provider.id === 'cherryai'
      allModels.push({
        ...model,
        providerName: provider.name,
        isFree: freeFlag
      })
    }
  }

  const filteredModels = allModels.filter(model => {
    if (onlyFree && !model.isFree) return false
    const query = searchQuery.trim().toLowerCase()
    if (!query) return true
    return (
      model.name.toLowerCase().includes(query) ||
      model.id.toLowerCase().includes(query) ||
      model.providerName.toLowerCase().includes(query)
    )
  })

  const handleToggleAuto = async () => {
    const next = !autoRouterEnabled
    await setAutoRouterEnabled(next)
  }

  const handleToggleFree = async () => {
    const next = !onlyFree
    setOnlyFree(next)
    await setPreferFreeModels(next)
  }

  const handleSelectModel = async (model: Model) => {
    await setAutoRouterEnabled(false)
    if (assistant) {
      await updateAssistant({
        ...assistant,
        model
      })
    }
    toast.show(model.name)
    if (navigation.canGoBack()) {
      navigation.goBack()
    }
  }

  return (
    <SafeAreaContainer className="flex-1">
      <HeaderBar title={t('bez.models.title')} />

      <View className="flex-1 px-4 pt-1">
        <SearchInput
          placeholder={t('bez.models.search_placeholder')}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        {/* Панель Auto-режима и фильтра FREE */}
        <XStack className="mt-3 gap-2.5">
          <Pressable
            onPress={handleToggleAuto}
            className="flex-1 flex-row items-center justify-center gap-2 px-3 py-2.5 active:opacity-80"
            style={{
              backgroundColor: autoRouterEnabled ? `${bezTheme.secondary}2E` : bezTheme.surfaceElevated,
              borderColor: autoRouterEnabled ? bezTheme.secondary : bezTheme.border,
              borderWidth: 1.2,
              borderRadius: bezTheme.pillRadius
            }}>
            {autoRouterEnabled ? (
              <Check size={15} color={bezTheme.secondary} />
            ) : (
              <Bot size={15} color={bezTheme.textSecondary} />
            )}
            <Text
              className="text-xs font-bold"
              numberOfLines={1}
              style={{ color: autoRouterEnabled ? bezTheme.text : bezTheme.textSecondary }}>
              {t('bez.models.auto_mode')}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleToggleFree}
            className="items-center justify-center px-4 py-2.5 active:opacity-80"
            style={{
              backgroundColor: onlyFree ? `${bezTheme.success}28` : bezTheme.surfaceElevated,
              borderColor: onlyFree ? bezTheme.success : bezTheme.border,
              borderWidth: 1.2,
              borderRadius: bezTheme.pillRadius
            }}>
            <Text
              className="text-xs font-bold"
              style={{ color: onlyFree ? bezTheme.success : bezTheme.textSecondary }}>
              {t('bez.models.only_free')}
            </Text>
          </Pressable>
        </XStack>

        <FlatList
          className="mt-3 flex-1"
          data={filteredModels}
          keyExtractor={item => `${item.provider}:${item.id}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ gap: 10, paddingBottom: 32 }}
          renderItem={({ item }) => {
            const isSelected = !autoRouterEnabled && assistant?.model?.id === item.id

            return (
              <Pressable onPress={() => handleSelectModel(item)} className="active:opacity-85">
                <BeZCard accent={isSelected ? 'primary' : 'none'} className="px-4 py-3.5">
                  <XStack className="items-center justify-between gap-2">
                    <YStack className="flex-1 gap-1">
                      <XStack className="items-center gap-2">
                        <Text className="text-[15px] font-bold" numberOfLines={1} style={{ color: bezTheme.text }}>
                          {item.name}
                        </Text>
                        {item.isFree && (
                          <View
                            className="rounded-md px-1.5 py-0.5"
                            style={{ backgroundColor: `${bezTheme.success}26`, borderColor: bezTheme.success, borderWidth: 0.8 }}>
                            <Text className="text-[10px] font-extrabold" style={{ color: bezTheme.success }}>
                              {t('bez.models.free_badge')}
                            </Text>
                          </View>
                        )}
                      </XStack>
                      <Text className="text-xs" numberOfLines={1} style={{ color: bezTheme.textSecondary }}>
                        {item.id}
                      </Text>
                      <Text className="text-[11px]" style={{ color: bezTheme.textMuted }}>
                        {item.providerName} • {item.group}
                      </Text>
                    </YStack>

                    {isSelected && <Check size={18} color={bezTheme.primary} />}
                  </XStack>
                </BeZCard>
              </Pressable>
            )
          }}
          ListFooterComponent={
            <BeZCard accent="secondary" className="mt-2 p-4">
              <XStack className="items-center gap-2">
                <Sparkles size={16} color={bezTheme.secondaryText} />
                <Text className="text-sm font-bold" style={{ color: bezTheme.isDark ? '#FFFFFF' : bezTheme.text }}>
                  {t('bez.models.auto_title')}
                </Text>
              </XStack>
              <Text
                className="mt-2 text-xs leading-5"
                style={{ color: bezTheme.isDark ? '#E2E8F0' : bezTheme.textSecondary }}>
                {t('bez.models.auto_description')}
              </Text>
              <YStack className="mt-3 gap-1">
                <Text className="text-xs font-medium" style={{ color: bezTheme.primary }}>
                  {t('bez.models.auto_coding')}
                </Text>
                <Text className="text-xs font-medium" style={{ color: bezTheme.warning }}>
                  {t('bez.models.auto_creative')}
                </Text>
                <Text className="text-xs font-medium" style={{ color: bezTheme.success }}>
                  {t('bez.models.auto_math')}
                </Text>
              </YStack>
            </BeZCard>
          }
        />
      </View>
    </SafeAreaContainer>
  )
}
