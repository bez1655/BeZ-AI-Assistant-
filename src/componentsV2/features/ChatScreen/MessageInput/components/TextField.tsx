import React from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

import Text from '@/componentsV2/base/Text'
import TextField from '@/componentsV2/base/TextField'
import { filterSlashCommands } from '@/features/registry'
import { useTheme } from '@/hooks/useTheme'
import type { PasteEventPayload } from '@/modules/text-input-wrapper'
import { TextInputWrapper } from '@/modules/text-input-wrapper'
import { loggerService } from '@/services/LoggerService'

import { ExpandButton } from '../buttons'
import { useMessageInput } from '../context/MessageInputContext'
import { useInputHeight } from '../hooks'
import { TEXT_FIELD_CONFIG } from '../types'

const logger = loggerService.withContext('MessageTextField')
const { MAX_INPUT_HEIGHT, MIN_INPUT_HEIGHT } = TEXT_FIELD_CONFIG

export const MessageTextField: React.FC = () => {
  const { t } = useTranslation()
  const { bezTheme } = useTheme()
  const { text, setText, handleExpand, handlePasteImages } = useMessageInput()
  const { showExpandButton, handleContentSizeChange } = useInputHeight()

  const slashSuggestions = text.startsWith('/') ? filterSlashCommands(text) : []

  const handlePaste = (payload: PasteEventPayload) => {
    try {
      if (payload.type === 'images') {
        handlePasteImages(payload.uris)
      }
    } catch (error) {
      logger.error('Error handling paste:', error)
    }
  }

  return (
    <>
      <View style={{ flex: 1 }}>
        {slashSuggestions.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 6, paddingBottom: 6, paddingTop: 2 }}>
            {slashSuggestions.map(cmd => (
              <Pressable
                key={cmd.id}
                onPress={() => setText(cmd.template)}
                className="rounded-lg px-2.5 py-1.5 active:opacity-75"
                style={{
                  backgroundColor: `${bezTheme.primary}1F`,
                  borderColor: bezTheme.borderStrong,
                  borderWidth: 1
                }}>
                <Text className="text-xs font-bold" style={{ color: bezTheme.primary }}>
                  {cmd.command}
                </Text>
                <Text className="text-[10px]" style={{ color: bezTheme.textSecondary }}>
                  {cmd.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <TextInputWrapper onPaste={handlePaste}>
          <TextField className="w-full">
            <TextField.Input
              className="h-auto pr-0"
              placeholder={t('bez.chat.input_placeholder')}
              placeholderTextColor={bezTheme.textMuted}
              value={text}
              onChangeText={setText}
              onContentSizeChange={handleContentSizeChange}
              multiline
              numberOfLines={10}
              selectionColor={bezTheme.primary}
              style={{
                maxHeight: MAX_INPUT_HEIGHT,
                minHeight: MIN_INPUT_HEIGHT,
                fontSize: 17,
                lineHeight: 23,
                paddingVertical: 8,
                color: bezTheme.text,
                textAlignVertical: 'center'
              }}
              animation={{
                backgroundColor: {
                  value: {
                    blur: 'transparent',
                    focus: 'transparent',
                    error: 'transparent'
                  }
                },
                borderColor: {
                  value: {
                    blur: 'transparent',
                    focus: 'transparent',
                    error: 'transparent'
                  }
                }
              }}
            />
          </TextField>
        </TextInputWrapper>
      </View>

      {showExpandButton && (
        <View className="absolute right-2 top-2">
          <ExpandButton onPress={handleExpand} />
        </View>
      )}
    </>
  )
}
