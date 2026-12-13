import { Button } from 'heroui-native'
import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking } from 'react-native'

import { Text, YStack } from '@/componentsV2'
import {
  beginHuggingFaceLogin,
  finishHuggingFaceLogin,
  huggingFaceClientId
} from '@/services/providers/huggingFaceLogin'
import { providerService } from '@/services/ProviderService'

export function HuggingFaceAccountLogin({ disabled }: { disabled: boolean }) {
  const { t } = useTranslation()
  const session = useRef<Awaited<ReturnType<typeof beginHuggingFaceLogin>> | null>(null)
  const mounted = useRef(false)
  const running = useRef(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<'pending' | 'error' | null>(null)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      session.current = null
    }
  }, [])

  const run = async (step: 'start' | 'browser' | 'finish') => {
    if (disabled || running.current) return
    running.current = true
    setBusy(true)
    setNotice(null)
    try {
      if (step === 'start') {
        session.current = null
        setCode('')
        const s = await beginHuggingFaceLogin(huggingFaceClientId)
        if (!mounted.current) return
        session.current = s
        setCode(s.userCode)
      } else if (step === 'browser' && session.current) {
        await Linking.openURL(session.current.verificationUrl)
      } else if (step === 'finish' && session.current) {
        const result = await finishHuggingFaceLogin(huggingFaceClientId, session.current)
        if (!mounted.current) return
        if (result.status === 'pending') {
          session.current = result.session
          setNotice('pending')
        } else {
          session.current = null
          setCode('')
          await providerService.connectHuggingFaceAccount(result.token)
        }
      }
    } catch {
      if (mounted.current) {
        session.current = null
        setCode('')
        setNotice('error')
      }
    } finally {
      running.current = false
      if (mounted.current) setBusy(false)
    }
  }

  return (
    <YStack className="gap-2">
      <Button isDisabled={disabled || busy} onPress={() => run('start')}>
        <Button.Label>{t('settings.provider.connection.hf_start')}</Button.Label>
      </Button>
      {!!code && (
        <>
          <Text selectable>{t('settings.provider.connection.hf_code', { code })}</Text>
          <Button isDisabled={disabled || busy} onPress={() => run('browser')}>
            <Button.Label>{t('settings.provider.connection.hf_browser')}</Button.Label>
          </Button>
          <Button isDisabled={disabled || busy} onPress={() => run('finish')}>
            <Button.Label>{t('settings.provider.connection.hf_confirm')}</Button.Label>
          </Button>
        </>
      )}
      {notice && <Text>{t(`settings.provider.connection.hf_${notice}`)}</Text>}
    </YStack>
  )
}
