import type { RouteProp } from '@react-navigation/native'
import { useRoute } from '@react-navigation/native'
import { Button, Spinner } from 'heroui-native'
import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, ScrollView } from 'react-native'

import {
  Container,
  ExternalLink,
  GroupTitle,
  HeaderBar,
  SafeAreaContainer,
  Text,
  TextField,
  XStack,
  YStack
} from '@/componentsV2'
import { presentProviderCheckSheet } from '@/componentsV2/features/Sheet/ProviderCheckSheet'
import { Eye, EyeOff, ShieldCheck, XCircle } from '@/componentsV2/icons/LucideIcon'
import { PROVIDER_URLS } from '@/config/providers'
import { useProvider } from '@/hooks/useProviders'
import type { ProvidersStackParamList } from '@/navigators/settings/ProvidersStackNavigator'
import { huggingFaceClientId, validHuggingFaceClientId } from '@/services/providers/huggingFaceLogin'
import { canConnectOpenRouter, reusesOpenRouterKeyAtDifferentHost } from '@/services/providers/openRouterLogin'
import {
  canConnectHuggingFace,
  getProviderConnection,
  movesHuggingFaceKeyToCustomHost
} from '@/services/providers/providerConnection'
import type { ApiStatus } from '@/types/assistant'

import { HuggingFaceAccountLogin } from './HuggingFaceAccountLogin'
import { OpenRouterAccountLogin } from './OpenRouterAccountLogin'

type ProviderSettingsRouteProp = RouteProp<ProvidersStackParamList, 'ApiServiceScreen'>

export default function ApiServiceScreen() {
  const { t } = useTranslation()
  const route = useRoute<ProviderSettingsRouteProp>()

  const { providerId } = route.params
  const { provider, isLoading, updateProvider } = useProvider(providerId)

  const [showApiKey, setShowApiKey] = useState(false)
  const [checkApiStatus, setCheckApiStatus] = useState<ApiStatus>('idle')
  const [apiKey, setApiKey] = useState(provider?.apiKey || '')
  const [apiHost, setApiHost] = useState(provider?.apiHost || '')
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)

  // 当 provider 改变时更新本地状态
  useEffect(() => {
    if (provider) {
      setApiKey(provider.apiKey || '')
      setApiHost(provider.apiHost || '')
    }
    setShowApiKey(false)
    setCheckApiStatus('idle')
  }, [provider])

  if (isLoading) {
    return (
      <SafeAreaContainer className="items-center justify-center">
        <ActivityIndicator />
      </SafeAreaContainer>
    )
  }

  if (!provider) {
    return (
      <SafeAreaContainer>
        <HeaderBar title={t('settings.provider.not_found')} />
        <Container>
          <Text className="text-zinc-400/400 py-6 text-center">{t('settings.provider.not_found_message')}</Text>
        </Container>
      </SafeAreaContainer>
    )
  }

  const hasChanges = apiKey !== (provider.apiKey || '') || apiHost !== (provider.apiHost || '')

  const hfReady = validHuggingFaceClientId(huggingFaceClientId)
  const connection = getProviderConnection(provider, PROVIDER_URLS[provider.id]?.websites, hfReady)
  const canStartOpenRouter = canConnectOpenRouter(provider)
  const canStartHuggingFace = hfReady && canConnectHuggingFace(provider)
  const draftCredentials = { apiHost: apiHost.trim(), apiKey }
  const blockedHostChange =
    reusesOpenRouterKeyAtDifferentHost(provider, draftCredentials) ||
    movesHuggingFaceKeyToCustomHost(provider, draftCredentials)

  const handleProviderCheck = () => {
    presentProviderCheckSheet(provider, setCheckApiStatus)
  }

  const toggleApiKeyVisibility = () => {
    setShowApiKey(prevShowApiKey => !prevShowApiKey)
  }

  const saveConfig = async () => {
    setIsSaving(true)
    setSaveError(false)
    setCheckApiStatus('idle')
    try {
      await updateProvider({ ...provider, apiKey: apiKey.trim(), apiHost: apiHost.trim() })
      setShowApiKey(false)
    } catch {
      setSaveError(true)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <SafeAreaContainer className="flex-1">
      <HeaderBar title={t('settings.provider.api_service')} />
      <ScrollView keyboardShouldPersistTaps="handled">
        <Container>
          <YStack className="gap-2">
            <GroupTitle>{t('settings.provider.connection.title')}</GroupTitle>
            <Text className="text-foreground-secondary text-xs">
              {t(`settings.provider.connection.${connection.mode}`)}
            </Text>
            {connection.mode === 'account' && !canStartOpenRouter && !canStartHuggingFace && (
              <Text className="text-foreground-secondary text-xs">
                {t('settings.provider.connection.account_requires_official_host')}
              </Text>
            )}
            {connection.keyUrl ? (
              <ExternalLink href={connection.keyUrl} content={t('settings.provider.connection.open_keys')} />
            ) : connection.consoleUrl ? (
              <ExternalLink href={connection.consoleUrl} content={t('settings.provider.connection.open_console')} />
            ) : null}
          </YStack>
          {canStartOpenRouter && <OpenRouterAccountLogin disabled={hasChanges || isSaving} />}
          {canStartHuggingFace && <HuggingFaceAccountLogin disabled={hasChanges || isSaving} />}
          {/* API Key 配置 */}
          <YStack className="gap-2">
            <XStack className="items-center justify-between">
              <GroupTitle>{t('settings.provider.api_key.label')}</GroupTitle>
              <Button
                pressableFeedbackVariant="ripple"
                size="sm"
                isIconOnly
                variant="ghost"
                isDisabled={hasChanges || isSaving}
                onPress={handleProviderCheck}>
                <Button.Label>
                  {checkApiStatus === 'idle' && <ShieldCheck size={16} />}
                  {checkApiStatus === 'error' && <XCircle size={16} />}
                  {checkApiStatus === 'processing' && <Spinner size="sm" />}
                  {checkApiStatus === 'success' && <ShieldCheck size={16} className="primary-text" />}
                </Button.Label>
              </Button>
            </XStack>

            <XStack className="relative gap-2">
              <TextField className="flex-1">
                <TextField.Input
                  className="h-12 pr-0"
                  value={apiKey}
                  secureTextEntry={!showApiKey}
                  placeholder={t('settings.provider.api_key.placeholder')}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isSaving}
                  onChangeText={setApiKey}>
                  <TextField.InputEndContent>
                    <Button
                      pressableFeedbackVariant="ripple"
                      size="sm"
                      variant="ghost"
                      isIconOnly
                      onPress={toggleApiKeyVisibility}>
                      <Button.Label>
                        {showApiKey ? <EyeOff className="text-foreground" size={16} /> : <Eye size={16} />}
                      </Button.Label>
                    </Button>
                  </TextField.InputEndContent>
                </TextField.Input>
              </TextField>
            </XStack>

            <XStack className="flex-wrap items-center justify-between gap-2 px-3">
              <Text className="text-foreground-secondary text-xs">{t('settings.provider.api_key.tip')}</Text>
            </XStack>
          </YStack>

          {/* API Host 配置 */}
          <YStack className="gap-2">
            <XStack className="items-center justify-between pr-3">
              <GroupTitle>{t('settings.provider.api_host.label')}</GroupTitle>
            </XStack>
            <TextField>
              <TextField.Input
                className="h-12"
                placeholder={t('settings.provider.api_host.placeholder')}
                value={apiHost}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                editable={!isSaving}
                onChangeText={setApiHost}
              />
            </TextField>
          </YStack>
          {saveError && <Text className="text-red-500">{t('common.error_occurred')}</Text>}
          {blockedHostChange && <Text className="text-red-500">{t('settings.provider.connection.host_change')}</Text>}
          <Button isDisabled={!hasChanges || isSaving || blockedHostChange} onPress={saveConfig}>
            <Button.Label>{isSaving ? t('common.loading') : t('common.save')}</Button.Label>
          </Button>
        </Container>
      </ScrollView>
    </SafeAreaContainer>
  )
}
