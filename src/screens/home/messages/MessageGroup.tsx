import type { FC } from 'react'
import React from 'react'
import { View } from 'react-native'

import type { Assistant } from '@/types/assistant'
import type { GroupedMessage, MessageBlock } from '@/types/message'
import { AssistantMessageStatus } from '@/types/message'

import { AutoRouterCard } from './AutoRouterCard'
import MessageItem from './Message'
import MessageFooter from './MessageFooter'
import MessageHeader from './MessageHeader'
import MultiModelTab from './MultiModelTab'

interface MessageGroupProps {
  assistant: Assistant
  item: [string, GroupedMessage[]]
  messageBlocks: Record<string, MessageBlock[]>
}

const MessageGroup: FC<MessageGroupProps> = ({ assistant, item, messageBlocks }) => {
  const [key, messagesInGroup] = item

  const renderUserMessage = () => {
    return (
      <View className="gap-2">
        <MessageItem message={messagesInGroup[0]} messageBlocks={messageBlocks} />
        <View className="items-end">
          <MessageFooter assistant={assistant} message={messagesInGroup[0]} />
        </View>
      </View>
    )
  }

  const renderAssistantMessages = () => {
    if (messagesInGroup.length === 1) {
      const firstMessage = messagesInGroup[0]
      return (
        <View className="gap-2">
          <View className="px-4">
            <MessageHeader message={firstMessage} />
          </View>
          {firstMessage.routingMeta && <AutoRouterCard routingMeta={firstMessage.routingMeta} />}
          <MessageItem message={firstMessage} messageBlocks={messageBlocks} />
          {firstMessage.status !== AssistantMessageStatus.PROCESSING && (
            <MessageFooter assistant={assistant} message={firstMessage} />
          )}
        </View>
      )
    }

    return (
      <View className="gap-2">
        {/*<MessageHeader assistant={assistant} message={messagesInGroup[0]} />*/}
        <MultiModelTab assistant={assistant} messages={messagesInGroup} messageBlocks={messageBlocks} />
      </View>
    )
  }

  return (
    <View>
      {key.includes('user') && renderUserMessage()}
      {key.includes('assistant') && renderAssistantMessages()}
    </View>
  )
}

export default MessageGroup
