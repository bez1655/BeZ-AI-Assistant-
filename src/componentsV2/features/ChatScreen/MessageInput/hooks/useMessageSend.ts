import { messageDatabase } from '@database'
import { isEmpty } from 'lodash'
import { useTranslation } from 'react-i18next'
import { Keyboard } from 'react-native'

import { presentDialog } from '@/componentsV2/base/Dialog'
import { useMessageEdit } from '@/hooks/useMessageEdit'
import { useMessageOperations } from '@/hooks/useMessageOperation'
import { selectModelAutomatically } from '@/services/AutoModelRouterService'
import { calculateBudgetSummary } from '@/services/BudgetService'
import { loggerService } from '@/services/LoggerService'
import { editUserMessageAndRegenerate, getUserMessage, sendMessage as _sendMessage } from '@/services/MessagesService'
import { preferenceService } from '@/services/PreferenceService'
import { providerService } from '@/services/ProviderService'
import { topicService } from '@/services/TopicService'
import type { Assistant, Model, Topic } from '@/types/assistant'
import type { FileMetadata } from '@/types/file'
import { FileTypes } from '@/types/file'
import type { MessageInputBaseParams, RoutingMeta } from '@/types/message'

const logger = loggerService.withContext('useMessageSend')

export interface UseMessageSendOptions {
  topic: Topic
  assistant: Assistant
  text: string
  files: FileMetadata[]
  mentions: Model[]
  clearInputs: () => void
  restoreInputs: (text: string, files: FileMetadata[]) => void
  onEditStart?: (content: string, files?: FileMetadata[]) => void
  onEditCancel?: () => void
}

export interface UseMessageSendReturn {
  sendMessage: (overrideText?: string) => Promise<void>
  onPause: () => Promise<void>
  isEditing: boolean
  cancelEditing: () => void
}

/**
 * Хук отправки и редактирования сообщений с поддержкой локального Auto-Router BeZ AI Assistant
 */
export function useMessageSend(options: UseMessageSendOptions): UseMessageSendReturn {
  const { topic, assistant, text, files, mentions, clearInputs, restoreInputs, onEditStart, onEditCancel } = options
  const { t } = useTranslation()

  const { pauseMessages } = useMessageOperations(topic)
  const { editingMessage, isEditing, cancelEdit, clearEditingState } = useMessageEdit({
    topicId: topic.id,
    onEditStart,
    onEditCancel
  })

  const sendMessage = async (overrideText?: string) => {
    logger.info('sendMessage called', {
      hasOverrideText: !!overrideText,
      textLength: text.length,
      filesCount: files.length
    })

    const textToSend = overrideText ?? text
    const trimmedText = textToSend.trim()
    const hasText = !isEmpty(trimmedText)
    const currentText = textToSend
    const currentFiles = files
    const currentMentions = mentions
    const currentEditingMessage = editingMessage
    const hasFiles = currentFiles.length > 0

    if (!hasText && !hasFiles) {
      return
    }

    clearInputs()
    Keyboard.dismiss()

    // Режим редактирования существующего сообщения
    if (currentEditingMessage) {
      clearEditingState()
      await topicService.updateTopic(topic.id, { isLoading: true })

      try {
        await editUserMessageAndRegenerate(
          currentEditingMessage.id,
          hasText ? currentText : '',
          currentFiles,
          assistant,
          topic.id
        )
      } catch (error) {
        logger.error('Error editing message:', error)
        await topicService.updateTopic(topic.id, { isLoading: false })
        restoreInputs(currentText, currentFiles)
        presentDialog('error', {
          title: t('message.edit_failed.title'),
          content: t('message.edit_failed.content')
        })
      }
      return
    }

    // Обычная отправка с локальным Auto-Router (если включён и не заданы явные @mentions)
    await topicService.updateTopic(topic.id, { isLoading: true })

    try {
      let effectiveAssistant = assistant
      let routingMeta: RoutingMeta | undefined

      if (currentMentions.length === 0) {
        const [autoEnabled, preferFree, allowPaid, dailyLimit] = await Promise.all([
          preferenceService.get('router.auto_enabled'),
          preferenceService.get('router.prefer_free'),
          preferenceService.get('router.allow_paid'),
          preferenceService.get('budget.daily_limit_usd')
        ])

        if (autoEnabled) {
          const [providers, allMessages] = await Promise.all([
            providerService.getAllProviders(),
            messageDatabase.getAllMessages()
          ])
          const budget = calculateBudgetSummary(allMessages, dailyLimit)
          const hasImages = currentFiles.some(file => file.type === FileTypes.IMAGE)
          const routeResult = selectModelAutomatically({
            prompt: currentText,
            hasImages,
            hasFiles,
            providers,
            fallbackModel: assistant.model,
            preferFree,
            allowPaid,
            isBudgetExceeded: budget.status === 'exceeded'
          })

          routingMeta = routeResult.routingMeta
          if (routeResult.model) {
            effectiveAssistant = { ...assistant, model: routeResult.model }
          }

          await topicService.updateTopic(topic.id, { category: routeResult.routingMeta.taskLabel })
        }
      }

      const baseUserMessage: MessageInputBaseParams = { assistant: effectiveAssistant, topic }

      if (hasText) {
        baseUserMessage.content = currentText
      }

      if (currentFiles.length > 0) {
        baseUserMessage.files = currentFiles
      }

      const { message, blocks } = getUserMessage(baseUserMessage)

      if (currentMentions.length > 0) {
        message.mentions = currentMentions
      }

      if (routingMeta) {
        await _sendMessage(message, blocks, effectiveAssistant, topic.id, routingMeta)
      } else {
        await _sendMessage(message, blocks, effectiveAssistant, topic.id)
      }
    } catch (error) {
      logger.error('Error sending message:', error)
      await topicService.updateTopic(topic.id, { isLoading: false })
      restoreInputs(currentText, currentFiles)
      presentDialog('error', {
        title: t('message.send_failed.title'),
        content: t('message.send_failed.content')
      })
    }
  }

  const onPause = async () => {
    try {
      await pauseMessages()
    } catch (error) {
      logger.error('Error pause message:', error)
      presentDialog('error', {
        title: t('message.pause_failed.title'),
        content: t('message.pause_failed.content')
      })
    }
  }

  return {
    sendMessage,
    onPause,
    isEditing,
    cancelEditing: cancelEdit
  }
}
