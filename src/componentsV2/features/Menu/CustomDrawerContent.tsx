import type { DrawerContentComponentProps } from '@react-navigation/drawer'
import { Divider } from 'heroui-native'
import {
  BarChart3,
  Bot,
  Folder,
  Lightbulb,
  MessageSquare,
  Search,
  Settings,
  Store,
  Users,
  Wrench
} from 'lucide-react-native'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

import Image from '@/componentsV2/base/Image'
import Text from '@/componentsV2/base/Text'
import XStack from '@/componentsV2/layout/XStack'
import YStack from '@/componentsV2/layout/YStack'
import { BeZCard, ThemedIcon } from '@/componentsV2/theme'
import { useSafeArea } from '@/hooks/useSafeArea'
import { useSettings } from '@/hooks/useSettings'
import { useStats } from '@/hooks/useStats'
import { useTheme } from '@/hooks/useTheme'
import { formatUsd } from '@/services/BudgetService'

export default function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { t } = useTranslation()
  const { bezTheme } = useTheme()
  const { avatar, userName, autoRouterEnabled } = useSettings()
  const { stats } = useStats()
  const insets = useSafeArea()

  const navigateHome = (screen: string) => {
    props.navigation.navigate('Home', { screen })
  }

  const navItems = [
    {
      id: 'chats',
      label: t('bez.drawer.chats'),
      icon: <MessageSquare size={18} color={bezTheme.primary} />,
      accent: bezTheme.primary,
      highlighted: true,
      onPress: () => navigateHome('ChatsHubScreen')
    },
    {
      id: 'folders',
      label: t('bez.drawer.folders'),
      icon: <Folder size={18} color={bezTheme.warning} />,
      accent: bezTheme.warning,
      onPress: () => navigateHome('FoldersScreen')
    },
    {
      id: 'search',
      label: t('bez.drawer.search'),
      icon: <Search size={18} color={bezTheme.primary} />,
      accent: bezTheme.primary,
      onPress: () => navigateHome('TopicScreen')
    },
    {
      id: 'models',
      label: t('bez.drawer.models'),
      icon: <Bot size={18} color={bezTheme.secondary} />,
      accent: bezTheme.secondary,
      onPress: () => navigateHome('ModelSelectorScreen')
    },
    {
      id: 'stats',
      label: t('bez.drawer.stats'),
      icon: <BarChart3 size={18} color={bezTheme.success} />,
      accent: bezTheme.success,
      onPress: () => navigateHome('StatsScreen')
    }
  ]

  const extraItems = [
    {
      id: 'assistants',
      label: t('bez.drawer.assistants'),
      icon: <Users size={18} color={bezTheme.textSecondary} />,
      onPress: () => props.navigation.navigate('Assistant', { screen: 'AssistantScreen' })
    },
    {
      id: 'market',
      label: t('bez.drawer.market'),
      icon: <Store size={18} color={bezTheme.textSecondary} />,
      onPress: () => props.navigation.navigate('AssistantMarket', { screen: 'AssistantMarketScreen' })
    },
    {
      id: 'mcp',
      label: t('bez.drawer.mcp'),
      icon: <Wrench size={18} color={bezTheme.textSecondary} />,
      onPress: () => props.navigation.navigate('Mcp', { screen: 'McpScreen' })
    },
    {
      id: 'settings',
      label: t('bez.drawer.settings'),
      icon: <Settings size={18} color={bezTheme.textSecondary} />,
      onPress: () => navigateHome('SettingsScreen')
    }
  ]

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top + 10,
        paddingBottom: insets.bottom + 12,
        backgroundColor: bezTheme.drawerBackground,
        borderRightWidth: 1,
        borderRightColor: bezTheme.border
      }}>
      {/* Шапка BeZ AI Assistant */}
      <Pressable
        onPress={() => props.navigation.navigate('Home', { screen: 'AboutSettings', params: { screen: 'PersonalScreen' } })}
        className="px-4 pb-3 active:opacity-80">
        <XStack className="items-center gap-3">
          <ThemedIcon size={46} accentColor={bezTheme.primary}>
            <Image
              className="h-9 w-9 rounded-lg"
              source={avatar ? { uri: avatar } : require('@/assets/app-icon/icon.png')}
            />
          </ThemedIcon>
          <YStack className="flex-1 gap-0.5">
            <Text className="text-lg font-extrabold" numberOfLines={1} style={{ color: bezTheme.text }}>
              {userName || t('bez.app.name')}
            </Text>
            <Text className="text-xs" numberOfLines={1} style={{ color: bezTheme.textSecondary }}>
              {t('bez.drawer.summary', {
                chats: stats.totalChats,
                spent: formatUsd(stats.budget.spentTodayUsd)
              })}
            </Text>
          </YStack>
        </XStack>
      </Pressable>

      <YStack className="px-4 pb-2">
        <Divider />
      </YStack>

      <ScrollView className="flex-1 px-3" showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {navItems.map(item => (
          <Pressable
            key={item.id}
            onPress={item.onPress}
            className="flex-row items-center gap-3 px-3 py-2.5 active:opacity-75"
            style={
              item.highlighted
                ? {
                    borderRadius: bezTheme.pillRadius,
                    borderWidth: 1,
                    borderColor: bezTheme.secondary,
                    backgroundColor: `${bezTheme.secondary}20`
                  }
                : { borderRadius: bezTheme.pillRadius }
            }>
            {item.icon}
            <Text className="text-[15px] font-semibold" style={{ color: bezTheme.text }}>
              {item.label}
            </Text>
          </Pressable>
        ))}

        <YStack className="my-2 px-1">
          <Divider />
        </YStack>

        {extraItems.map(item => (
          <Pressable
            key={item.id}
            onPress={item.onPress}
            className="flex-row items-center gap-3 rounded-xl px-3 py-2.5 active:opacity-75">
            {item.icon}
            <Text className="text-[15px] font-medium" style={{ color: bezTheme.textSecondary }}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Нижняя карточка статуса Авто-выбора модели */}
      <Pressable onPress={() => navigateHome('ModelSelectorScreen')} className="px-3.5 pt-2 active:opacity-85">
        <BeZCard accent="secondary" className="p-3.5">
          <XStack className="items-center gap-2">
            <Lightbulb size={15} color={bezTheme.warning} />
            <Text
              className="text-xs font-bold"
              style={{ color: bezTheme.isDark ? '#FFFFFF' : bezTheme.text }}>
              {t('bez.drawer.auto_title')} {autoRouterEnabled ? '• ON' : '• OFF'}
            </Text>
          </XStack>
          <Text
            className="mt-1.5 text-[11px] leading-4"
            style={{ color: bezTheme.isDark ? '#E2E8F0' : bezTheme.textSecondary }}>
            {t('bez.drawer.auto_hint')}
          </Text>
        </BeZCard>
      </Pressable>
    </View>
  )
}
