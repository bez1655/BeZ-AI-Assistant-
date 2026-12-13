import { Button } from 'heroui-native'
import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking } from 'react-native'

import { GroupTitle, Text, TextField, YStack } from '@/componentsV2'
import type { OpenRouterLoginAttempt } from '@/services/providers/openRouterLogin'
import { beginOpenRouterLogin, exchangeOpenRouterCode, isOpenRouterCode } from '@/services/providers/openRouterLogin'
import { providerService } from '@/services/ProviderService'

export function OpenRouterAccountLogin({ disabled }: { disabled: boolean }) {
  const { t } = useTranslation()
  const [code, setCode] = useState('')
  const [pending, setPending] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const attempt = useRef<OpenRouterLoginAttempt | null>(null)
  const running = useRef(false)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      attempt.current = null
    }
  }, [])

  const start = async () => {
    if (disabled || running.current) return
    running.current = true
    attempt.current = null
    setBusy(true)
    setPending(false)
    setError(false)
    setCode('')
    try {
      const session = await beginOpenRouterLogin()
      if (!mounted.current) return
      await Linking.openURL(session.authorizationUrl)
      if (!mounted.current) return
      attempt.current = session
      setPending(true)
    } catch {
      if (mounted.current) setError(true)
    } finally {
      running.current = false
      if (mounted.current) setBusy(false)
    }
  }

  const finish = async () => {
    const session = attempt.current
    if (!session || disabled || running.current || !isOpenRouterCode(code)) return
    running.current = true
    attempt.current = null
    setBusy(true)
    setPending(false)
    setError(false)
    setCode('')
    try {
      const key = await exchangeOpenRouterCode(session, code)
      if (mounted.current) await providerService.connectOpenRouterAccount(key)
    } catch {
      if (mounted.current) setError(true)
    } finally {
      running.current = false
      if (mounted.current) setBusy(false)
    }
  }

  return (
    <YStack className="gap-2">
      <GroupTitle>OpenRouter</GroupTitle>
      <Text className="text-foreground-secondary text-xs">{t('settings.provider.openrouter_login.hint')}</Text>
      <Button isDisabled={disabled || busy} onPress={start}>
        <Button.Label>{t('settings.provider.openrouter_login.start')}</Button.Label>
      </Button>
      {pending && (
        <>
          <TextField>
            <TextField.Input
              placeholder={t('settings.provider.openrouter_login.code')}
              accessibilityLabel={t('settings.provider.openrouter_login.code')}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
              maxLength={2048}
              editable={!disabled && !busy}
              value={code}
              onChangeText={setCode}
            />
          </TextField>
          <Button isDisabled={disabled || busy || !isOpenRouterCode(code)} onPress={finish}>
            <Button.Label>{t('settings.provider.openrouter_login.confirm')}</Button.Label>
          </Button>
        </>
      )}
      {error && <Text className="text-red-500">{t('settings.provider.openrouter_login.error')}</Text>}
    </YStack>
  )
}
