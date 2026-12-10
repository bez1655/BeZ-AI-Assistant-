import React from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, Pressable } from 'react-native'
import FastSquircleView from 'react-native-fast-squircle'
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated'

import { Image, Text, YStack } from '@/componentsV2'

const WelcomeContent = () => {
  const { t } = useTranslation()

  return (
    <Pressable className="h-full w-full flex-1 items-center justify-center" onPress={() => Keyboard.dismiss()}>
      <Animated.View
        entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)}
        style={{ width: '100%', alignItems: 'center' }}>
        <YStack className="w-full max-w-[440px] items-center justify-center gap-3 px-6">
          <FastSquircleView
            style={{
              width: 112,
              height: 112,
              borderRadius: 28,
              overflow: 'hidden'
            }}
            cornerSmoothing={0.6}>
            <Image className="h-full w-full" source={require('@/assets/images/favicon.png')} />
          </FastSquircleView>
          <Text className="mt-2 text-center text-2xl font-bold">{t('chat.title')}</Text>
          <Text className="text-foreground-secondary text-center text-sm">{t('common.cherry_studio_description')}</Text>
        </YStack>
      </Animated.View>
    </Pressable>
  )
}

export default WelcomeContent
