import { createNativeStackNavigator } from '@react-navigation/native-stack'
import React from 'react'

import { usePreference } from '@/hooks/usePreference'
import { useSettings } from '@/hooks/useSettings'
import AssistantDetailScreen from '@/screens/assistant/AssistantDetailScreen'
import FoldersScreen from '@/screens/folders/FoldersScreen'
import ChatScreen from '@/screens/home/ChatScreen'
import ChatsHubScreen from '@/screens/home/ChatsHubScreen'
import HtmlPreviewScreen from '@/screens/home/HtmlPreviewScreen'
import ModelSelectorScreen from '@/screens/models/ModelSelectorScreen'
import SettingsScreen from '@/screens/settings/SettingsScreen'
import StatsScreen from '@/screens/stats/StatsScreen'
import TopicScreen from '@/screens/topic/TopicScreen'
import type { AssistantDetailScreenParams } from '@/types/naviagate'

import AboutStackNavigator from './settings/AboutStackNavigator'
import AssistantSettingsStackNavigator from './settings/AssistantSettingsStackNavigator'
import DataSourcesStackNavigator from './settings/DataSourcesStackNavigator'
import GeneralSettingsStackNavigator from './settings/GeneralSettingsStackNavigator'
import ProvidersStackNavigator from './settings/ProvidersStackNavigator'
import WebSearchStackNavigator from './settings/WebSearchStackNavigator'

export type HomeStackParamList = {
  ChatsHubScreen: undefined
  ChatScreen: { topicId: string }
  TopicScreen: { assistantId?: string } | undefined
  FoldersScreen: undefined
  ModelSelectorScreen: undefined
  StatsScreen: undefined
  AssistantDetailScreen: AssistantDetailScreenParams
  SettingsScreen: undefined
  HtmlPreviewScreen: undefined
  GeneralSettings: { screen?: string; params?: any } | undefined
  AssistantSettings: { screen?: string; params?: any } | undefined
  ProvidersSettings: { screen?: string; params?: any } | undefined
  DataSourcesSettings: { screen?: string; params?: any } | undefined
  WebSearchSettings: { screen?: string; params?: any } | undefined
  AboutSettings: { screen?: string; params?: any } | undefined
}

const Stack = createNativeStackNavigator<HomeStackParamList>()

export default function HomeStackNavigator() {
  const { startScreen } = useSettings()
  const [currentTopicId] = usePreference('topic.current_id')
  const initialRouteName: keyof HomeStackParamList =
    startScreen === 'chat' && currentTopicId ? 'ChatScreen' : 'ChatsHubScreen'

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        animation: 'ios_from_right',
        gestureEnabled: true,
        fullScreenGestureEnabled: true
      }}>
      <Stack.Screen name="ChatsHubScreen" component={ChatsHubScreen} />
      <Stack.Screen
        name="ChatScreen"
        component={ChatScreen}
        initialParams={currentTopicId ? { topicId: currentTopicId } : undefined}
      />
      <Stack.Screen name="TopicScreen" component={TopicScreen} />
      <Stack.Screen name="FoldersScreen" component={FoldersScreen} />
      <Stack.Screen name="ModelSelectorScreen" component={ModelSelectorScreen} />
      <Stack.Screen name="StatsScreen" component={StatsScreen} />
      <Stack.Screen
        name="AssistantDetailScreen"
        component={AssistantDetailScreen}
        options={{ gestureEnabled: false, fullScreenGestureEnabled: false }}
      />
      <Stack.Screen
        name="SettingsScreen"
        component={SettingsScreen}
        options={{ gestureEnabled: false, fullScreenGestureEnabled: false }}
      />
      <Stack.Screen name="HtmlPreviewScreen" component={HtmlPreviewScreen} />
      <Stack.Screen name="GeneralSettings" component={GeneralSettingsStackNavigator} />
      <Stack.Screen name="AssistantSettings" component={AssistantSettingsStackNavigator} />
      <Stack.Screen name="ProvidersSettings" component={ProvidersStackNavigator} />
      <Stack.Screen name="DataSourcesSettings" component={DataSourcesStackNavigator} />
      <Stack.Screen name="WebSearchSettings" component={WebSearchStackNavigator} />
      <Stack.Screen name="AboutSettings" component={AboutStackNavigator} />
    </Stack.Navigator>
  )
}
