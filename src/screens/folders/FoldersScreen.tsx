import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import {
  Briefcase,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderPlus,
  MessageSquare,
  Microscope,
  Trash2
} from 'lucide-react-native'
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, TextInput } from 'react-native'

import {
  BeZCard,
  HeaderBar,
  presentDialog,
  SafeAreaContainer,
  Text,
  ThemedIcon,
  XStack,
  YStack} from '@/componentsV2'
import { useFolders } from '@/hooks/useFolders'
import { useTheme } from '@/hooks/useTheme'
import { useCurrentTopic, useTopics } from '@/hooks/useTopic'
import type { HomeStackParamList } from '@/navigators/HomeStackNavigator'

const FOLDER_COLORS = ['#00F5D4', '#38BDF8', '#D946EF', '#F59E0B', '#10B981', '#C86D3B']

function FolderGlyph({ icon, color }: { icon: string; color: string }) {
  switch (icon) {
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

const FOLDER_ICONS = ['folder', 'briefcase', 'microscope', 'message-circle'] as const

interface FolderDraft {
  name: string
  color: string
  icon: string
}

interface CreateFolderDialogContentProps {
  initialDraft: FolderDraft
  onChange: (draft: FolderDraft) => void
}

function CreateFolderDialogContent({ initialDraft, onChange }: CreateFolderDialogContentProps) {
  const { t } = useTranslation()
  const { bezTheme } = useTheme()
  const [name, setName] = useState(initialDraft.name)
  const [color, setColor] = useState(initialDraft.color)
  const [icon, setIcon] = useState(initialDraft.icon)

  const updateDraft = (next: Partial<FolderDraft>) => {
    const merged: FolderDraft = {
      name: next.name ?? name,
      color: next.color ?? color,
      icon: next.icon ?? icon
    }
    if (next.name !== undefined) setName(next.name)
    if (next.color !== undefined) setColor(next.color)
    if (next.icon !== undefined) setIcon(next.icon)
    onChange(merged)
  }

  return (
    <YStack className="mt-2 gap-3">
      <TextInput
        value={name}
        placeholder={t('bez.folders.name_placeholder')}
        placeholderTextColor={bezTheme.textMuted}
        onChangeText={value => updateDraft({ name: value })}
        style={{
          backgroundColor: bezTheme.inputBg,
          borderColor: bezTheme.inputBorder,
          borderWidth: 1,
          borderRadius: bezTheme.pillRadius,
          color: bezTheme.text,
          paddingHorizontal: 14,
          paddingVertical: 10
        }}
      />
      <XStack className="gap-2.5">
        {FOLDER_COLORS.map(itemColor => {
          const isSelected = itemColor === color
          return (
            <Pressable
              key={itemColor}
              onPress={() => updateDraft({ color: itemColor })}
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: itemColor,
                borderWidth: isSelected ? 3 : 1,
                borderColor: isSelected ? bezTheme.text : bezTheme.border,
                transform: [{ scale: isSelected ? 1.12 : 1 }]
              }}
            />
          )
        })}
      </XStack>
      <XStack className="gap-2">
        {FOLDER_ICONS.map(itemIcon => {
          const isSelected = itemIcon === icon
          return (
            <Pressable
              key={itemIcon}
              onPress={() => updateDraft({ icon: itemIcon })}
              className="items-center justify-center p-2 active:opacity-80"
              style={{
                backgroundColor: isSelected ? `${color}26` : bezTheme.surfaceMuted,
                borderColor: isSelected ? color : bezTheme.border,
                borderWidth: isSelected ? 1.5 : 1,
                borderRadius: bezTheme.pillRadius
              }}>
              <FolderGlyph icon={itemIcon} color={isSelected ? color : bezTheme.textSecondary} />
            </Pressable>
          )
        })}
      </XStack>
    </YStack>
  )
}

/**
 * Экран «Папки и категории» с аккордеонами и созданием пользовательских папок.
 */
export default function FoldersScreen() {
  const { t } = useTranslation()
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>()
  const { bezTheme } = useTheme()
  const { folders, createFolder, deleteFolder } = useFolders()
  const { topics } = useTopics()
  const { switchTopic } = useCurrentTopic()

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({ uncategorized: true })

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const handleOpenTopic = async (topicId: string) => {
    await switchTopic(topicId)
    navigation.navigate('ChatScreen', { topicId })
  }

  const handleCreateFolder = () => {
    let draft: FolderDraft = {
      name: '',
      color: FOLDER_COLORS[0],
      icon: 'folder'
    }

    presentDialog('info', {
      title: t('bez.folders.create_title'),
      content: (
        <CreateFolderDialogContent
          initialDraft={draft}
          onChange={nextDraft => {
            draft = nextDraft
          }}
        />
      ),
      confirmText: t('common.save'),
      cancelText: t('common.cancel'),
      showCancel: true,
      onConfirm: async () => {
        if (!draft.name.trim()) return
        await createFolder({ name: draft.name.trim(), color: draft.color, icon: draft.icon })
      }
    })
  }

  const folderIdSet = new Set(folders.map(folder => folder.id))
  const uncategorizedTopics = topics.filter(topic => !topic.folderId || !folderIdSet.has(topic.folderId))

  const sections = [
    ...folders.map(folder => ({
      id: folder.id,
      name: folder.name,
      icon: folder.icon,
      color: folder.color,
      isSystem: Boolean(folder.isSystem),
      items: topics.filter(topic => topic.folderId === folder.id)
    })),
    {
      id: 'uncategorized',
      name: t('bez.folders.uncategorized'),
      icon: 'folder',
      color: bezTheme.warning,
      isSystem: true,
      items: uncategorizedTopics
    }
  ]

  return (
    <SafeAreaContainer className="flex-1">
      <HeaderBar title={t('bez.folders.title')} />

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ gap: 12, paddingTop: 8, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}>
        {sections.map(section => {
          const isOpen = Boolean(expandedIds[section.id])

          return (
            <BeZCard key={section.id} className="overflow-hidden">
              <Pressable onPress={() => toggleExpanded(section.id)} className="px-4 py-3.5 active:opacity-80">
                <XStack className="items-center gap-3">
                  <ThemedIcon size={38} accentColor={section.color}>
                    <FolderGlyph icon={section.icon} color={section.color} />
                  </ThemedIcon>

                  <YStack className="flex-1">
                    <Text className="text-base font-bold" style={{ color: bezTheme.text }}>
                      {section.name}
                    </Text>
                    <Text className="text-xs" style={{ color: bezTheme.textSecondary }}>
                      {section.items.length}
                    </Text>
                  </YStack>

                  {!section.isSystem && (
                    <Pressable hitSlop={8} onPress={() => deleteFolder(section.id)} className="mr-1 active:opacity-70">
                      <Trash2 size={17} color={bezTheme.danger} />
                    </Pressable>
                  )}

                  {isOpen ? (
                    <ChevronDown size={20} color={bezTheme.textSecondary} />
                  ) : (
                    <ChevronRight size={20} color={bezTheme.textSecondary} />
                  )}
                </XStack>
              </Pressable>

              {isOpen && (
                <YStack
                  className="gap-2 px-4 pb-3.5 pt-1"
                  style={{ borderTopWidth: 1, borderTopColor: bezTheme.border }}>
                  {section.items.length === 0 ? (
                    <Text className="py-1 text-xs" style={{ color: bezTheme.textMuted }}>
                      {t('bez.folders.empty')}
                    </Text>
                  ) : (
                    section.items.map(topic => (
                      <Pressable
                        key={topic.id}
                        onPress={() => handleOpenTopic(topic.id)}
                        className="flex-row items-center gap-2.5 rounded-xl px-3 py-2.5 active:opacity-80"
                        style={{ backgroundColor: bezTheme.surfaceMuted }}>
                        <Folder size={15} color={section.color} />
                        <Text className="flex-1 text-sm font-medium" numberOfLines={1} style={{ color: bezTheme.text }}>
                          {topic.name}
                        </Text>
                      </Pressable>
                    ))
                  )}
                </YStack>
              )}
            </BeZCard>
          )
        })}
      </ScrollView>

      {/* Кнопка добавления новой папки */}
      <Pressable
        onPress={handleCreateFolder}
        className="absolute bottom-6 right-5 flex-row items-center gap-2 px-5 py-3.5 active:opacity-85"
        style={{
          backgroundColor: bezTheme.primary,
          borderRadius: bezTheme.pillRadius + 4,
          shadowColor: bezTheme.primary,
          shadowOpacity: 0.45,
          shadowRadius: 10,
          elevation: 6
        }}>
        <FolderPlus size={18} color={bezTheme.primaryText} />
        <Text className="text-sm font-bold" style={{ color: bezTheme.primaryText }}>
          {t('bez.folders.new_folder')}
        </Text>
      </Pressable>
    </SafeAreaContainer>
  )
}
