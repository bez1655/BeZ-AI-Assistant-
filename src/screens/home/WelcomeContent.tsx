import React from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Pressable } from 'react-native'

import { BeZCard, Text, ThemeHeroArtwork, YStack } from '@/componentsV2'
import { useTheme } from '@/hooks/useTheme'

const WelcomeContent = () => {
  const { t } = useTranslation()
  const { bezTheme } = useTheme()

  return (
    <Pressable
      className="h-full w-full flex-1 items-center justify-center px-6"
      onPress={() => Keyboard.dismiss()}>
      <YStack className="items-center justify-center gap-5">
        <ThemeHeroArtwork size={118} />
        <BeZCard className="w-full max-w-[320px] items-center px-6 py-5">
          <Text className="text-center text-2xl font-extrabold" style={{ color: bezTheme.text }}>
            {t('bez.chat.empty_title')}
          </Text>
          <Text className="mt-2 text-center text-sm leading-5" style={{ color: bezTheme.textSecondary }}>
            {t('bez.chat.empty_hint')}
          </Text>
        </BeZCard>
      </YStack>
    </Pressable>
  )
}

export default WelcomeContent
