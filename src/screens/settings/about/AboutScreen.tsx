import * as ExpoLinking from 'expo-linking'
import React from 'react'
import { useTranslation } from 'react-i18next'
import FastSquircleView from 'react-native-fast-squircle'

import {
  BeZCard,
  Container,
  HeaderBar,
  Image,
  PressableRow,
  Row,
  SafeAreaContainer,
  Text,
  XStack,
  YStack
} from '@/componentsV2'
import { ArrowUpRight, Copyright, Github, Globe, Rss } from '@/componentsV2/icons/LucideIcon'
import { useTheme } from '@/hooks/useTheme'
import { loggerService } from '@/services/LoggerService'

import packageJson from '../../../../package.json'
const logger = loggerService.withContext('AboutScreen')

const REPO_URL = 'https://github.com/bez1655/BeZ-AI-Assistant-'

export default function AboutScreen() {
  const { t } = useTranslation()
  const { bezTheme } = useTheme()
  const appVersion = packageJson.version ?? '0.2.0'

  const openLink = async (url: string) => {
    try {
      await ExpoLinking.openURL(url)
    } catch (error) {
      logger.error('Failed to open link:', error)
    }
  }

  return (
    <SafeAreaContainer>
      <HeaderBar
        title={t('settings.about.header')}
        rightButton={{
          icon: <Github size={24} color={bezTheme.text} />,
          onPress: async () => await openLink(REPO_URL)
        }}
      />
      <Container>
        <YStack className="flex-1 gap-5">
          {/* Логотип и описание BeZ AI Assistant */}
          <BeZCard accent="primary">
            <Row className="gap-4 p-4">
              <FastSquircleView
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 18,
                  overflow: 'hidden',
                  borderWidth: 1.5,
                  borderColor: bezTheme.primary
                }}
                cornerSmoothing={0.6}>
                <Image className="h-full w-full" source={require('@/assets/app-icon/icon.png')} />
              </FastSquircleView>
              <YStack className="flex-1 gap-1 py-1">
                <Text className="text-[20px] font-extrabold" style={{ color: bezTheme.text }}>
                  {t('bez.app.name')}
                </Text>
                <Text className="text-xs leading-4" style={{ color: bezTheme.textSecondary }} numberOfLines={0}>
                  {t('bez.app.tagline')}
                </Text>
                <Text
                  className="self-start rounded-full px-2.5 py-0.5 text-xs font-bold"
                  style={{
                    color: bezTheme.primary,
                    borderColor: bezTheme.primary,
                    borderWidth: 1,
                    backgroundColor: `${bezTheme.primary}18`
                  }}>
                  v{appVersion}
                </Text>
              </YStack>
            </Row>
          </BeZCard>

          <BeZCard className="overflow-hidden">
            <PressableRow onPress={async () => await openLink(`${REPO_URL}/releases`)}>
              <XStack className="items-center gap-2.5">
                <Rss size={20} color={bezTheme.primary} />
                <Text style={{ color: bezTheme.text }}>{t('settings.about.releases.title')}</Text>
              </XStack>
              <ArrowUpRight size={16} color={bezTheme.textSecondary} />
            </PressableRow>
            <PressableRow onPress={async () => await openLink(REPO_URL)}>
              <XStack className="items-center gap-3">
                <Github size={20} color={bezTheme.primary} />
                <Text style={{ color: bezTheme.text }}>{t('settings.about.feedback.title')}</Text>
              </XStack>
              <ArrowUpRight size={16} color={bezTheme.textSecondary} />
            </PressableRow>
            <PressableRow onPress={async () => await openLink('https://github.com/CherryHQ/cherry-studio-app')}>
              <XStack className="items-center gap-3">
                <Globe size={20} color={bezTheme.secondary} />
                <Text style={{ color: bezTheme.text }}>Cherry Studio App (Upstream)</Text>
              </XStack>
              <ArrowUpRight size={16} color={bezTheme.textSecondary} />
            </PressableRow>
            <PressableRow onPress={async () => await openLink(`${REPO_URL}/blob/main/LICENSE`)}>
              <XStack className="items-center gap-3">
                <Copyright size={20} color={bezTheme.textSecondary} />
                <Text style={{ color: bezTheme.text }}>{t('settings.about.license.title')}</Text>
              </XStack>
              <ArrowUpRight size={16} color={bezTheme.textSecondary} />
            </PressableRow>
          </BeZCard>
        </YStack>
      </Container>
    </SafeAreaContainer>
  )
}
