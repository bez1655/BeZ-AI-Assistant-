import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import FastSquircleView from 'react-native-fast-squircle'

import { BeZCard, Image, SafeAreaContainer, Text, XStack, YStack } from '@/componentsV2'
import { useAppState } from '@/hooks/useAppState'
import { useSettings } from '@/hooks/useSettings'
import { useTheme } from '@/hooks/useTheme'
import { useCurrentTopic } from '@/hooks/useTopic'
import { getDefaultAssistant } from '@/services/AssistantService'
import { topicService } from '@/services/TopicService'
import { BEZ_THEME_LIST } from '@/theme/themes'
import type { RootNavigationProps } from '@/types/naviagate'

import { presentImportDataSheet } from './ImportDataSheet'
import WelcomeTitle from './WelcomeTitle'

export default function WelcomeScreen() {
  const navigation = useNavigation<RootNavigationProps>()
  const { setWelcomeShown } = useAppState()
  const { switchTopic } = useCurrentTopic()
  const { bezTheme, designThemeId } = useTheme()
  const { setDesignTheme, startScreen } = useSettings()
  const { t } = useTranslation()

  const handleStart = async () => {
    const defaultAssistant = await getDefaultAssistant()
    const newTopic = await topicService.createTopic(defaultAssistant)
    await switchTopic(newTopic.id)

    if (startScreen === 'chat') {
      navigation.navigate('HomeScreen', {
        screen: 'Home',
        params: {
          screen: 'ChatScreen',
          params: { topicId: newTopic.id }
        }
      })
    } else {
      navigation.navigate('HomeScreen', {
        screen: 'Home',
        params: {
          screen: 'ChatsHubScreen'
        }
      })
    }

    await setWelcomeShown(true)
  }

  const handleImportData = () => {
    presentImportDataSheet({ handleStart })
  }

  return (
    <SafeAreaContainer className="flex-1 justify-between px-5 pb-6">
      <View className="flex-1 items-center justify-center gap-6">
        <FastSquircleView
          style={{
            width: 172,
            height: 172,
            borderRadius: 36,
            overflow: 'hidden',
            borderWidth: 2,
            borderColor: bezTheme.primary
          }}
          cornerSmoothing={0.6}>
          <Image className="h-full w-full" source={require('@/assets/app-icon/icon.png')} />
        </FastSquircleView>

        <YStack className="items-center gap-2 px-3">
          <WelcomeTitle className="text-center text-2xl font-extrabold" style={{ color: bezTheme.text }} />
          <Text className="text-center text-sm" style={{ color: bezTheme.textSecondary }}>
            {t('bez.app.tagline')}
          </Text>
        </YStack>

        {/* Быстрый выбор дизайн-темы прямо на экране приветствия */}
        <XStack className="mt-2 gap-2.5">
          {BEZ_THEME_LIST.map(item => {
            const isSelected = item.id === designThemeId
            return (
              <Pressable
                key={item.id}
                onPress={() => setDesignTheme(item.id)}
                className="active:opacity-80"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: item.previewColors[0],
                  borderWidth: isSelected ? 2.5 : 1,
                  borderColor: isSelected ? item.previewColors[1] : bezTheme.border,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                <View
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: 7,
                    backgroundColor: item.previewColors[1]
                  }}
                />
              </Pressable>
            )
          })}
        </XStack>
      </View>

      <BeZCard className="w-full p-4">
        <YStack className="gap-3">
          <Pressable
            onPress={handleImportData}
            className="w-full items-center py-3.5 active:opacity-80"
            style={{
              backgroundColor: bezTheme.surfaceMuted,
              borderColor: bezTheme.border,
              borderWidth: 1,
              borderRadius: bezTheme.pillRadius
            }}>
            <Text className="text-sm font-semibold" style={{ color: bezTheme.text }}>
              {t('common.import_from_cherry_studio')}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleStart}
            className="w-full items-center py-3.5 active:opacity-85"
            style={{
              backgroundColor: bezTheme.primary,
              borderRadius: bezTheme.pillRadius
            }}>
            <Text className="text-sm font-extrabold" style={{ color: bezTheme.primaryText }}>
              {t('common.start')}
            </Text>
          </Pressable>
        </YStack>
      </BeZCard>
    </SafeAreaContainer>
  )
}
