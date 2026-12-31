import type { DrawerNavigationProp } from '@react-navigation/drawer'
import { DrawerActions, useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import {
  BarChart3,
  Bot,
  Briefcase,
  Folder,
  Menu,
  MessageSquare,
  Microscope,
  MoreVertical,
  PenLine,
  Search,
  Settings,
  Star,
  Trash2
} from 'lucide-react-native'
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, Pressable, View } from 'react-native'

import {
  BeZCard,
  DrawerGestureWrapper,
  presentDialog,
  SafeAreaContainer,
  SearchInput,
  SelectionDropdown,
  Text,
  ThemedIcon,
  XStack,
  YStack} from '@/componentsV2'
import { useCreateNewTopic } from '@/hooks/useCreateNewTopic'
import { useFolders } from '@/hooks/useFolders'
import { useTheme } from '@/hooks/useTheme'
import { useToast } from '@/hooks/useToast'
import { useCurrentTopic, useTopics } from '@/hooks/useTopic'
import type { HomeStackParamList } from '@/navigators/HomeStackNavigator'
import { getDefaultAssistant } from '@/services/AssistantService'
import { deleteMessagesByTopicId } from '@/services/MessagesService'
import { topicService } from '@/services/TopicService'
import type { Folder as FolderModel, Topic } from '@/types/assistant'
import type { DateGroupKey } from '@/utils/date'
import { groupItemsByDate } from '@/utils/date'

type NavProp = DrawerNavigationProp<any> & StackNavigationProp<HomeStackParamList>

type HubRow =
  | { type: 'header'; key: string; title: string }
  | { type: 'topic'; key: string; topic: Topic; folder?: FolderModel }

function renderFolderGlyph(iconName: string, color: string) {
  switch (iconName) {
    case 'briefcase':
      return <Briefcase size={18} color={color} />
    case 'microscope':
      return <Microscope size={18} color={color} />
    case 'message-circle':
      return <MessageSquare size={18} color={color} />
    default:
      return <Folder size={18} color={color} />
  }
}

/**
 * Главный обзорный экран BeZ AI (Хаб чатов) по дизайн-макетам:
 * шапка с меню, поиск, фильтры «Папки / Модели / Статы / Избранное», список диалогов и FAB «Новый чат».
 */
export default function ChatsHubScreen() {
  const { t } = useTranslation()
  const navigation = useNavigation<NavProp>()
  const { bezTheme } = useTheme()
  const { topics } = useTopics()
  const { folders } = useFolders()
  const { switchTopic } = useCurrentTopic()
  const { createNewTopic } = useCreateNewTopic()
  const toast = useToast()

  const [searchQuery, setSearchQuery] = useState('')
  const [onlyFavorites, setOnlyFavorites] = useState(false)

  const folderMap = new Map(folders.map(folder => [folder.id, folder]))

  const filteredTopics = topics.filter(topic => {
    if (onlyFavorites && !topic.isFavorite) return false
    const query = searchQuery.trim().toLowerCase()
    if (!query) return true
    const folderName = topic.folderId ? (folderMap.get(topic.folderId)?.name ?? '') : ''
    return (
      topic.name.toLowerCase().includes(query) ||
      folderName.toLowerCase().includes(query) ||
      (topic.category ?? '').toLowerCase().includes(query)
    )
  })

  const grouped = groupItemsByDate(filteredTopics, topic => new Date(topic.updatedAt))
  const groupOrder: DateGroupKey[] = ['today', 'yesterday', 'thisWeek', 'lastWeek', 'lastMonth', 'older']
  const groupTitles: Record<DateGroupKey, string> = {
    today: t('common.today'),
    yesterday: t('common.yesterday'),
    thisWeek: t('common.this_week'),
    lastWeek: t('common.last_week'),
    lastMonth: t('common.last_month'),
    older: t('common.older')
  }

  const rows: HubRow[] = []
  for (const key of groupOrder) {
    const items = grouped[key]
    if (items.length > 0) {
      rows.push({ type: 'header', key: `hdr-${key}`, title: groupTitles[key] })
      for (const topic of items) {
        rows.push({
          type: 'topic',
          key: topic.id,
          topic,
          folder: topic.folderId ? folderMap.get(topic.folderId) : undefined
        })
      }
    }
  }

  const handleOpenChat = async (topicId: string) => {
    await switchTopic(topicId)
    navigation.navigate('ChatScreen', { topicId })
  }

  const handleNewChat = async () => {
    const assistant = await getDefaultAssistant()
    const topicId = await createNewTopic(assistant)
    navigation.navigate('ChatScreen', { topicId })
  }

  const handleToggleFavorite = async (topic: Topic) => {
    const nextValue = !topic.isFavorite
    await topicService.updateTopic(topic.id, { isFavorite: nextValue })
    toast.show(nextValue ? t('bez.hub.favorite_added') : t('bez.hub.favorite_removed'))
  }

  const handleDeleteTopic = (topic: Topic) => {
    presentDialog('error', {
      title: t('common.delete'),
      content: topic.name,
      confirmText: t('common.delete'),
      cancelText: t('common.cancel'),
      showCancel: true,
      onConfirm: async () => {
        await deleteMessagesByTopicId(topic.id)
        await topicService.deleteTopic(topic.id)
      }
    })
  }

  const handleMoveToFolder = async (topic: Topic, folderId: string | null) => {
    await topicService.updateTopic(topic.id, { folderId })
  }

  return (
    <SafeAreaContainer className="flex-1">
      <DrawerGestureWrapper>
        <View collapsable={false} className="flex-1 px-4 pt-1">
          {/* Верхняя панель BeZ AI */}
          <XStack className="h-14 items-center justify-between">
            <XStack className="items-center gap-3">
              <Pressable
                hitSlop={10}
                onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                className="active:opacity-70">
                <Menu size={24} color={bezTheme.primary} />
              </Pressable>
              <Text className="text-2xl font-extrabold tracking-wide" style={{ color: bezTheme.primary }}>
                {t('bez.hub.title')}
              </Text>
            </XStack>

            <XStack className="items-center gap-3">
              <Pressable hitSlop={8} onPress={() => navigation.navigate('TopicScreen')} className="active:opacity-70">
                <Search size={21} color={bezTheme.textSecondary} />
              </Pressable>
              <Pressable hitSlop={8} onPress={() => navigation.navigate('FoldersScreen')} className="active:opacity-70">
                <Folder size={21} color={bezTheme.primary} />
              </Pressable>
              <Pressable hitSlop={8} onPress={() => navigation.navigate('SettingsScreen')} className="active:opacity-70">
                <Settings size={21} color={bezTheme.textSecondary} />
              </Pressable>
            </XStack>
          </XStack>

          {/* Поиск по чатам */}
          <View className="mt-1">
            <SearchInput
              placeholder={t('bez.hub.search_placeholder')}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Быстрые фильтры-пилюли */}
          <XStack className="mt-3 gap-2">
            <Pressable
              className="flex-1 flex-row items-center justify-center gap-1.5 py-2 active:opacity-75"
              onPress={() => navigation.navigate('FoldersScreen')}
              style={{
                backgroundColor: bezTheme.surfaceElevated,
                borderColor: bezTheme.border,
                borderWidth: 1,
                borderRadius: bezTheme.pillRadius
              }}>
              <Folder size={14} color={bezTheme.warning} />
              <Text className="text-xs font-semibold" style={{ color: bezTheme.text }} numberOfLines={1}>
                {t('bez.hub.filter_folders')}
              </Text>
            </Pressable>

            <Pressable
              className="flex-1 flex-row items-center justify-center gap-1.5 py-2 active:opacity-75"
              onPress={() => navigation.navigate('ModelSelectorScreen')}
              style={{
                backgroundColor: bezTheme.surfaceElevated,
                borderColor: bezTheme.border,
                borderWidth: 1,
                borderRadius: bezTheme.pillRadius
              }}>
              <Bot size={14} color={bezTheme.primary} />
              <Text className="text-xs font-semibold" style={{ color: bezTheme.text }} numberOfLines={1}>
                {t('bez.hub.filter_models')}
              </Text>
            </Pressable>

            <Pressable
              className="flex-1 flex-row items-center justify-center gap-1.5 py-2 active:opacity-75"
              onPress={() => navigation.navigate('StatsScreen')}
              style={{
                backgroundColor: bezTheme.surfaceElevated,
                borderColor: bezTheme.border,
                borderWidth: 1,
                borderRadius: bezTheme.pillRadius
              }}>
              <BarChart3 size={14} color={bezTheme.secondary} />
              <Text className="text-xs font-semibold" style={{ color: bezTheme.text }} numberOfLines={1}>
                {t('bez.hub.filter_stats')}
              </Text>
            </Pressable>

            <Pressable
              className="items-center justify-center px-3 py-2 active:opacity-75"
              onPress={() => setOnlyFavorites(prev => !prev)}
              style={{
                backgroundColor: onlyFavorites ? `${bezTheme.warning}28` : bezTheme.surfaceElevated,
                borderColor: onlyFavorites ? bezTheme.warning : bezTheme.border,
                borderWidth: 1,
                borderRadius: bezTheme.pillRadius
              }}>
              <Star
                size={14}
                color={bezTheme.warning}
                fill={onlyFavorites ? bezTheme.warning : 'transparent'}
              />
            </Pressable>
          </XStack>

          {/* Список диалогов */}
          <FlatList
            className="mt-4 flex-1"
            data={rows}
            keyExtractor={item => item.key}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 96, gap: 10 }}
            ListEmptyComponent={
              <BeZCard className="mt-8 items-center p-6">
                <Text className="text-base font-semibold" style={{ color: bezTheme.text }}>
                  {t('bez.hub.chats_count_zero')}
                </Text>
                <Text className="mt-1 text-center text-xs" style={{ color: bezTheme.textSecondary }}>
                  {t('bez.chat.empty_hint')}
                </Text>
              </BeZCard>
            }
            renderItem={({ item }) => {
              if (item.type === 'header') {
                return (
                  <Text
                    className="mt-2 px-1 text-xs font-bold uppercase tracking-wider"
                    style={{ color: bezTheme.textSecondary }}>
                    {item.title}
                  </Text>
                )
              }

              const { topic, folder } = item
              const accentColor = folder?.color ?? bezTheme.primary
              const formattedDate = new Date(topic.updatedAt).toLocaleDateString(undefined, {
                day: '2-digit',
                month: 'short'
              })

              const menuItems = [
                {
                  id: 'fav',
                  label: topic.isFavorite ? t('bez.hub.favorite_removed') : t('bez.hub.filter_favorites'),
                  icon: <Star size={16} color={bezTheme.warning} />,
                  onSelect: () => handleToggleFavorite(topic)
                },
                ...folders.map(f => ({
                  id: `move-${f.id}`,
                  label: `${t('bez.folders.move_to')}: ${f.name}`,
                  icon: <Folder size={16} color={f.color} />,
                  onSelect: () => handleMoveToFolder(topic, f.id)
                })),
                {
                  id: 'move-none',
                  label: `${t('bez.folders.move_to')}: ${t('bez.folders.uncategorized')}`,
                  icon: <Folder size={16} color={bezTheme.textMuted} />,
                  onSelect: () => handleMoveToFolder(topic, null)
                },
                {
                  id: 'delete',
                  label: t('common.delete'),
                  icon: <Trash2 size={16} color={bezTheme.danger} />,
                  destructive: true,
                  onSelect: () => handleDeleteTopic(topic)
                }
              ]

              return (
                <Pressable onPress={() => handleOpenChat(topic.id)} className="active:opacity-85">
                  <BeZCard className="px-3.5 py-3">
                    <XStack className="items-center gap-3">
                      <ThemedIcon size={40} accentColor={accentColor}>
                        {renderFolderGlyph(folder?.icon ?? 'folder', accentColor)}
                      </ThemedIcon>

                      <YStack className="flex-1 gap-0.5">
                        <XStack className="items-center gap-1.5">
                          <Text
                            className="flex-1 text-[15px] font-bold"
                            numberOfLines={1}
                            style={{ color: bezTheme.text }}>
                            {topic.name}
                          </Text>
                          {topic.isFavorite && (
                            <Star size={13} color={bezTheme.warning} fill={bezTheme.warning} />
                          )}
                        </XStack>
                        <Text className="text-xs" numberOfLines={1} style={{ color: bezTheme.textSecondary }}>
                          {folder?.name ?? t('bez.folders.uncategorized')}
                          {topic.category ? ` • ${topic.category}` : ''}
                        </Text>
                      </YStack>

                      <YStack className="items-end gap-1.5">
                        <Text className="text-[11px]" style={{ color: bezTheme.textMuted }}>
                          {formattedDate}
                        </Text>
                        <SelectionDropdown items={menuItems}>
                          <Pressable hitSlop={8}>
                            <MoreVertical size={17} color={bezTheme.textSecondary} />
                          </Pressable>
                        </SelectionDropdown>
                      </YStack>
                    </XStack>
                  </BeZCard>
                </Pressable>
              )
            }}
          />

          {/* Кнопка создания нового чата */}
          <Pressable
            onPress={handleNewChat}
            className="absolute bottom-6 right-5 flex-row items-center gap-2 px-5 py-3.5 active:opacity-85"
            style={{
              backgroundColor: bezTheme.primary,
              borderRadius: bezTheme.pillRadius + 4,
              shadowColor: bezTheme.primary,
              shadowOpacity: bezTheme.isDark ? 0.5 : 0.25,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              elevation: 6
            }}>
            <PenLine size={17} color={bezTheme.primaryText} />
            <Text className="text-sm font-bold" style={{ color: bezTheme.primaryText }}>
              {t('bez.hub.new_chat')}
            </Text>
          </Pressable>
        </View>
      </DrawerGestureWrapper>
    </SafeAreaContainer>
  )
}
