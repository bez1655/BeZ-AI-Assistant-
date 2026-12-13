import React from 'react'

import { IconButton } from '@/componentsV2/base/IconButton'
import { ArrowUp } from '@/componentsV2/icons'

interface SendButtonProps {
  onSend: () => void
}

export const SendButton: React.FC<SendButtonProps> = ({ onSend }) => {
  return (
    <IconButton
      icon={<ArrowUp size={22} color="#FFFFFF" />}
      onPress={onSend}
      style={{
        borderRadius: 99,
        padding: 10,
        backgroundColor: '#4F46E5'
      }}
    />
  )
}
