import { Switch } from 'heroui-native'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

import { BeZCard, Group, GroupTitle, HeaderBar, SafeAreaContainer, Text, XStack, YStack } from '@/componentsV2'
import { LanguageDropdown } from '@/componentsV2/features/SettingsScreen/general/LanguageDropdown'
import { usePreference } from '@/hooks/usePreference'
import { useSettings } from '@/hooks/useSettings'
import { useTheme } from '@/hooks/useTheme'
import { BEZ_ICON_PACK_LIST, BEZ_THEME_LIST } from '@/theme/themes'

export default function GeneralSettingsScreen() {
  const { t } = useTranslation()
  const { bezTheme, designThemeId, iconPackId } = useTheme()
  const { setDesignTheme, setIconPack, startScreen, setStartScreen } = useSettings()
  const [developerMode, setDeveloperMode] = usePreference('app.developer_mode')
  const [autoScroll, setAutoScroll] = usePreference('chat.auto_scroll')

  return (
    <SafeAreaContainer className="flex-1">
      <HeaderBar title={t('settings.general.title')} />
      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ gap: 18, paddingTop: 6, paddingBottom: 32 }}>
        {/* Выбор дизайн-темы и иконок */}
        <YStack className="gap-2">
          <GroupTitle>{t('bez.settings.design_theme')}</GroupTitle>
          <BeZCard className="gap-2 p-3">
            {BEZ_THEME_LIST.map(themeItem => {
              const active = themeItem.id === designThemeId
              return (
                <Pressable
                  key={themeItem.id}
                  onPress={() => setDesignTheme(themeItem.id)}
                  className="flex-row items-center justify-between px-3 py-2.5 active:opacity-80"
                  style={{
                    backgroundColor: active ? `${bezTheme.primary}22` : bezTheme.surfaceMuted,
                    borderColor: active ? bezTheme.primary : bezTheme.border,
                    borderWidth: 1,
                    borderRadius: bezTheme.pillRadius
                  }}>
                  <XStack className="items-center gap-2.5">
                    <View
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 9,
                        backgroundColor: themeItem.previewColors[1],
                        borderWidth: 2,
                        borderColor: themeItem.previewColors[0]
                      }}
                    />
                    <Text className="text-sm font-semibold" style={{ color: bezTheme.text }}>
                      {t(themeItem.labelKey)}
                    </Text>
                  </XStack>
                </Pressable>
              )
            })}

            <XStack className="mt-1 gap-2">
              {BEZ_ICON_PACK_LIST.map(pack => {
                const active = pack.id === iconPackId
                return (
                  <Pressable
                    key={pack.id}
                    onPress={() => setIconPack(pack.id)}
                    className="flex-1 items-center py-2 active:opacity-80"
                    style={{
                      backgroundColor: active ? `${bezTheme.secondary}26` : bezTheme.surfaceMuted,
                      borderColor: active ? bezTheme.secondary : bezTheme.border,
                      borderWidth: 1,
                      borderRadius: bezTheme.pillRadius
                    }}>
                    <Text className="text-xs font-bold" style={{ color: bezTheme.text }}>
                      {t(pack.labelKey).split(' ')[0]}
                    </Text>
                  </Pressable>
                )
              })}
            </XStack>
          </BeZCard>
        </YStack>

        {/* Стартовый экран */}
        <YStack className="gap-2">
          <GroupTitle>{t('bez.settings.start_screen')}</GroupTitle>
          <BeZCard className="p-3">
            <XStack className="gap-2">
              {(['hub', 'chat'] as const).map(mode => {
                const active = startScreen === mode
                return (
                  <Pressable
                    key={mode}
                    onPress={() => setStartScreen(mode)}
                    className="flex-1 items-center py-2.5 active:opacity-80"
                    style={{
                      backgroundColor: active ? `${bezTheme.primary}26` : bezTheme.surfaceMuted,
                      borderColor: active ? bezTheme.primary : bezTheme.border,
                      borderWidth: 1,
                      borderRadius: bezTheme.pillRadius
                    }}>
                    <Text className="text-xs font-bold" style={{ color: bezTheme.text }}>
                      {mode === 'hub' ? t('bez.settings.start_hub') : t('bez.settings.start_chat')}
                    </Text>
                  </Pressable>
                )
              })}
            </XStack>
          </BeZCard>
        </YStack>

        {/* Язык */}
        <YStack className="gap-2">
          <GroupTitle>{t('settings.general.title')}</GroupTitle>
          <Group>
            <XStack className="items-center justify-between p-4">
              <Text className="text-lg">{t('settings.general.language.title')}</Text>
              <LanguageDropdown />
            </XStack>
          </Group>
        </YStack>

        {/* Автопрокрутка */}
        <YStack className="gap-2">
          <GroupTitle>{t('settings.general.auto_scroll.title')}</GroupTitle>
          <Group>
            <XStack className="items-center justify-between p-4">
              <YStack className="flex-1 pr-4">
                <Text className="text-lg">{t('settings.general.auto_scroll.title')}</Text>
                <Text className="mt-1 text-sm" style={{ color: bezTheme.textSecondary }}>
                  {t('settings.general.auto_scroll.description')}
                </Text>
              </YStack>
              <Switch isSelected={autoScroll} onSelectedChange={setAutoScroll} />
            </XStack>
          </Group>
        </YStack>

        {/* Режим разработчика */}
        <YStack className="gap-2">
          <GroupTitle>{t('settings.general.developer_mode.title')}</GroupTitle>
          <Group>
            <XStack className="items-center justify-between p-4">
              <Text className="text-lg">{t('settings.general.developer_mode.title')}</Text>
              <Switch isSelected={developerMode} onSelectedChange={setDeveloperMode} />
            </XStack>
          </Group>
        </YStack>
      </ScrollView>
    </SafeAreaContainer>
  )
}
