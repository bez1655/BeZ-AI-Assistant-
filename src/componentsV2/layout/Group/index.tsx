import React from 'react'
import type { ViewProps } from 'react-native'

import { useTheme } from '@/hooks/useTheme'

import YStack from '../YStack'

export interface GroupProps extends ViewProps {
  className?: string
}

const Group: React.FC<GroupProps> = ({ className, children, style, ...props }) => {
  const { bezTheme } = useTheme()

  return (
    <YStack
      className={`overflow-hidden ${className || ''}`}
      style={[
        {
          backgroundColor: bezTheme.surfaceElevated,
          borderColor: bezTheme.border,
          borderWidth: 1,
          borderRadius: bezTheme.cardRadius
        },
        style
      ]}
      {...props}>
      {children}
    </YStack>
  )
}

export default Group
