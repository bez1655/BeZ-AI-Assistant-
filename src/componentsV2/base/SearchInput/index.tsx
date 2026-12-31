import React from 'react'

import { Search } from '@/componentsV2/icons'
import { useTheme } from '@/hooks/useTheme'

import TextField from '../TextField'

interface SearchInputProps {
  placeholder: string
  onChangeText?: (text: string) => void
  value?: string
}

export const SearchInput = ({ placeholder, onChangeText, value }: SearchInputProps) => {
  const { bezTheme } = useTheme()

  return (
    <TextField
      style={{
        backgroundColor: bezTheme.inputBg,
        borderColor: bezTheme.inputBorder,
        borderWidth: 1,
        borderRadius: bezTheme.pillRadius
      }}>
      <TextField.Input
        placeholder={placeholder}
        placeholderTextColor={bezTheme.textMuted}
        onChangeText={onChangeText}
        value={value}
        className="h-11 w-full"
        selectionColor={bezTheme.primary}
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
        style={{
          fontSize: 16,
          color: bezTheme.text
        }}>
        <TextField.InputStartContent>
          <Search size={18} color={bezTheme.textSecondary} />
        </TextField.InputStartContent>
      </TextField.Input>
    </TextField>
  )
}

export default SearchInput
