import React from 'react'
import { View } from 'react-native'

import { YStack } from '@/componentsV2'
import { useTheme } from '@/hooks/useTheme'
import type { Message, MessageBlock } from '@/types/message'
import { MessageBlockType } from '@/types/message'

import MessageBlockRenderer from './blocks'

interface Props {
  message: Message
  blocks: MessageBlock[]
}

const MessageContent: React.FC<Props> = ({ message, blocks = [] }) => {
  const { bezTheme } = useTheme()
  const isUser = message.role === 'user'

  const mediaBlocks = blocks.filter(
    block => block.type === MessageBlockType.IMAGE || block.type === MessageBlockType.FILE
  )
  const contentBlocks = blocks.filter(
    block => block.type !== MessageBlockType.IMAGE && block.type !== MessageBlockType.FILE
  )

  if (isUser)
    return (
      <View className="w-full max-w-full flex-1 rounded-2xl px-3.5">
        {mediaBlocks.length > 0 && <MessageBlockRenderer blocks={mediaBlocks} message={message} />}
        {mediaBlocks.length > 0 && <View className="h-2" />}
        <View className="flex-row justify-end">
          {contentBlocks.length > 0 && (
            <YStack
              className="max-w-[88%] px-4 py-1"
              style={{
                backgroundColor: bezTheme.userBubbleBg,
                borderColor: bezTheme.userBubbleBorder,
                borderWidth: 1,
                borderTopLeftRadius: bezTheme.cardRadius,
                borderTopRightRadius: bezTheme.cardRadius,
                borderBottomLeftRadius: bezTheme.cardRadius,
                borderBottomRightRadius: 4
              }}>
              <MessageBlockRenderer blocks={contentBlocks} message={message} />
            </YStack>
          )}
        </View>
      </View>
    )

  return (
    <View className="flex-1">
      <View className="w-full max-w-full flex-1 rounded-2xl px-3.5">
        {mediaBlocks.length > 0 && <MessageBlockRenderer blocks={mediaBlocks} message={message} />}
        {contentBlocks.length > 0 && (
          <YStack
            className={`w-full max-w-full px-3.5 py-2 ${mediaBlocks.length > 0 ? 'mt-2' : ''}`}
            style={{
              backgroundColor: bezTheme.assistantCardBg,
              borderColor: bezTheme.assistantCardBorder,
              borderWidth: 1,
              borderRadius: bezTheme.cardRadius
            }}>
            <MessageBlockRenderer blocks={contentBlocks} message={message} />
          </YStack>
        )}
      </View>
    </View>
  )
}

export default React.memo(MessageContent)
