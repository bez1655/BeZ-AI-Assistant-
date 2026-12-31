import { useVideoPlayer, VideoView } from 'expo-video'
import React, { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

import Text from '@/componentsV2/base/Text'
import { useTheme } from '@/hooks/useTheme'

const SPLASH_VIDEO = require('@/assets/splash/splash.mp4')

interface SplashVideoOverlayProps {
  onFinish: () => void
}

/**
 * Полноэкранная видеозаставка BeZ AI Assistant (src/assets/splash/splash.mp4).
 * Содержит безопасный таймаут, перехват ошибок плеера и кнопку пропуска, чтобы запуск никогда не зависал.
 */
export const SplashVideoOverlay: React.FC<SplashVideoOverlayProps> = ({ onFinish }) => {
  const { t } = useTranslation()
  const { bezTheme } = useTheme()
  const hasFinishedRef = useRef(false)

  const finishOnce = () => {
    if (hasFinishedRef.current) return
    hasFinishedRef.current = true
    onFinish()
  }

  const player = useVideoPlayer(SPLASH_VIDEO, instance => {
    instance.loop = false
    instance.muted = false
    instance.play()
  })

  useEffect(() => {
    const endSubscription = player.addListener('playToEnd', finishOnce)
    const statusSubscription = player.addListener('statusChange', payload => {
      if (payload.status === 'error') {
        finishOnce()
      }
    })

    // Гарантированный выход, если ролик не сможет завершиться на устройстве
    const fallbackTimer = setTimeout(finishOnce, 6500)

    return () => {
      endSubscription.remove()
      statusSubscription.remove()
      clearTimeout(fallbackTimer)
    }
  }, [player])

  return (
    <View className="absolute inset-0 z-50 bg-[#05080F]">
      <VideoView
        player={player}
        style={{ width: '100%', height: '100%' }}
        contentFit="cover"
        nativeControls={false}
      />

      <Pressable
        onPress={onFinish}
        className="absolute bottom-10 right-6 rounded-full px-5 py-2.5 active:opacity-75"
        style={{
          backgroundColor: 'rgba(5, 8, 15, 0.72)',
          borderColor: bezTheme.primary,
          borderWidth: 1
        }}>
        <Text className="text-sm font-semibold" style={{ color: bezTheme.primary }}>
          {t('bez.splash.skip')}
        </Text>
      </Pressable>
    </View>
  )
}
