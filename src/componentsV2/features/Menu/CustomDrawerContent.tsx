import type { DrawerContentComponentProps } from '@react-navigation/drawer'
import { Divider } from 'heroui-native'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import BrandIcon from '@/componentsV2/base/BrandIcon'
import { IconButton } from '@/componentsV2/base/IconButton'
import Image from '@/componentsV2/base/Image'
import Text from '@/componentsV2/base/Text'
import { MarketIcon, MCPIcon, Settings } from '@/componentsV2/icons'
import PressableRow from '@/componentsV2/layout/PressableRow'
import RowRightArrow from '@/componentsV2/layout/Row/RowRightArrow'
import XStack from '@/componentsV2/layout/XStack'
import YStack from '@/componentsV2/layout/YStack'
import { useAssistants } from '@/hooks/useAssistant'
import { useSafeArea } from '@/hooks/useSafeArea'
import { useSettings } from '@/hooks/useSettings'
import { useTheme } from '@/hooks/useTheme'
import { useCurrentTopic } from '@/hooks/useTopic'
import { loggerService } from '@/services/LoggerService'
import { topicService } from '@/services/TopicService'
import type { Assistant } from '@/types/assistant'

import { AssistantList } from './AssistantList'
import { MenuTabContent } from './MenuTabContent'

const logger = loggerService.withContext('CustomDrawerContent')

export default function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { t } = useTranslation()
  const { isDark } = useTheme()
  const { avatar, userName } = useSettings()
  const insets = useSafeArea()
  const { switchTopic } = useCurrentTopic()

  const { assistants, isLoading: isAssistantsLoading } = useAssistants()

  const handleNavigateAssistantScreen = () => {
    props.navigation.navigate('Assistant', { screen: 'AssistantScreen' })
  }

  const handleNavigateAssistantMarketScreen = () => {
    props.navigation.navigate('AssistantMarket', { screen: 'AssistantMarketScreen' })
  }

  const handleNavigateMcpScreen = () => {
    props.navigation.navigate('Mcp', { screen: 'McpScreen' })
  }

  const handleNavigateSettingsScreen = () => {
    props.navigation.navigate('Home', { screen: 'SettingsScreen' })
  }

  const handleNavigatePersonalScreen = () => {
    props.navigation.navigate('Home', { screen: 'AboutSettings', params: { screen: 'PersonalScreen' } })
  }

  const handleNavigateChatScreen = (topicId: string) => {
    props.navigation.navigate('Home', { screen: 'ChatScreen', params: { topicId: topicId } })
  }

  const handleAssistantItemPress = async (assistant: Assistant) => {
    try {
      const assistantTopics = await topicService.getTopicsByAssistantId(assistant.id)
      const latestTopic = assistantTopics[0]

      if (latestTopic) {
        await switchTopic(latestTopic.id)
        handleNavigateChatScreen(latestTopic.id)
        return
      }

      const newTopic = await topicService.createTopic(assistant)
      await switchTopic(newTopic.id)
      handleNavigateChatScreen(newTopic.id)
    } catch (error) {
      logger.error('Failed to open assistant topic from drawer', error as Error)
    }
  }

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        backgroundColor: isDark ? '#0D0F14' : '#f7f7f7'
      }}>
      <YStack className="flex-1 gap-2.5">
        <YStack className="gap-2 px-3">
          <XStack className="bg-card border-border items-center gap-3 rounded-2xl border p-3">
            <Image className="h-12 w-12 rounded-xl" source={require('@/assets/app-icon/icon.png')} />
            <YStack className="min-w-0 flex-1 gap-1">
              <Text className="text-base font-bold">{t('common.cherry_studio')}</Text>
              <Text className="text-foreground-secondary text-xs">{t('common.welcome.message2')}</Text>
            </YStack>
          </XStack>
          <PressableRow
            className="bg-card min-h-12 flex-row items-center justify-between rounded-xl px-3 py-3"
            onPress={handleNavigateAssistantMarketScreen}>
            <XStack className="flex-1 items-center gap-3">
              <View className="bg-primary/15 rounded-xl p-2">
                <BrandIcon name="assistants" fallback={<MarketIcon size={22} />} />
              </View>
              <Text className="flex-1 text-base">{t('assistants.market.title')}</Text>
            </XStack>
            <RowRightArrow />
          </PressableRow>

          <PressableRow
            className="bg-card min-h-12 flex-row items-center justify-between rounded-xl px-3 py-3"
            onPress={handleNavigateMcpScreen}>
            <XStack className="flex-1 items-center gap-3">
              <View className="bg-primary/15 rounded-xl p-2">
                <MCPIcon size={22} />
              </View>
              <Text className="flex-1 text-base">{t('mcp.server.title')}</Text>
            </XStack>
            <RowRightArrow />
          </PressableRow>
          <YStack className="px-2.5">
            <Divider />
          </YStack>
        </YStack>

        <MenuTabContent title={t('assistants.title.mine')} onSeeAllPress={handleNavigateAssistantScreen}>
          <AssistantList
            assistants={assistants}
            isLoading={isAssistantsLoading}
            onAssistantPress={handleAssistantItemPress}
          />
        </MenuTabContent>
      </YStack>

      <YStack className="px-5 pb-2.5">
        <Divider />
      </YStack>

      <XStack className="items-center justify-between">
        <PressableRow className="min-w-0 flex-1 items-center gap-2.5" onPress={handleNavigatePersonalScreen}>
          <Image
            className="h-12 w-12 rounded-full"
            source={avatar ? { uri: avatar } : require('@/assets/images/favicon.png')}
          />
          <Text className="flex-1 text-base" numberOfLines={2}>
            {userName || t('common.cherry_studio')}
          </Text>
        </PressableRow>
        <IconButton
          icon={<BrandIcon name="settings" fallback={<Settings size={24} />} />}
          onPress={handleNavigateSettingsScreen}
          style={{ paddingRight: 16 }}
        />
      </XStack>
    </View>
  )
}
