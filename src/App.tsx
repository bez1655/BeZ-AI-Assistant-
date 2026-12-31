import '@/i18n'
import 'react-native-reanimated'

import { db, expoDb } from '@db'
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native'
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator'
import { useDrizzleStudio } from 'expo-drizzle-studio-plugin'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { HeroUINativeProvider } from 'heroui-native'
import React, { useEffect } from 'react'
import { ActivityIndicator } from 'react-native'
import { SystemBars } from 'react-native-edge-to-edge'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { Uniwind } from 'uniwind'

import { DialogManager } from '@/componentsV2'
import SheetManager from '@/componentsV2/features/Sheet/SheetManager'
import { SplashVideoOverlay } from '@/componentsV2/features/SplashVideoOverlay'
import { UpdatePrompt } from '@/componentsV2/features/UpdatePrompt'
import { useTheme } from '@/hooks/useTheme'
import { loggerService } from '@/services/LoggerService'
import store, { persistor } from '@/store'

import migrations from '../drizzle/migrations'
import { ShortcutCallbackManager } from './aiCore/tools/SystemTools/ShortcutCallbackManager'
import { DialogProvider } from './hooks/useDialog'
import { ToastProvider } from './hooks/useToast'
import MainStackNavigator from './navigators/MainStackNavigator'
import { runAppDataMigrations } from './services/AppInitializationService'

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync()
const logger = loggerService.withContext('AppInitialization')

// 数据库初始化组件
function DatabaseInitializer({ children }: { children: React.ReactNode }) {
  const { success, error } = useMigrations(db, migrations)
  const [loaded] = useFonts({
    FiraCode: require('./assets/fonts/FiraCode-Regular.ttf')
  })

  useDrizzleStudio(expoDb)

  useEffect(() => {
    if (success) {
      logger.info('Database migrations completed successfully', expoDb.databasePath)
      // Initialize iOS Shortcuts callback listener
      ShortcutCallbackManager.initializeListener()
    }

    if (error) {
      logger.error('Database migrations failed', error as Error)
    }
  }, [success, error])

  useEffect(() => {
    if (success && loaded) {
      const initializeApp = async () => {
        try {
          await runAppDataMigrations()
          logger.info('App data initialized successfully')
        } catch (e) {
          logger.error('Failed to initialize app data', e as Error)
        }
      }

      initializeApp()
    }
  }, [success, loaded])

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync()
    }
  }, [loaded])

  // 如果迁移失败，显示错误界面
  if (error) {
    return <ActivityIndicator size="large" color="red" />
  }

  // 如果迁移还未完成或字体未加载，显示加载指示器
  if (!success || !loaded) {
    return <ActivityIndicator size="large" />
  }

  // 迁移成功且字体已加载，渲染子组件
  return <>{children}</>
}

// Тема и корневая навигация
function ThemedApp() {
  const { isDark, bezTheme } = useTheme()
  const [showSplashVideo, setShowSplashVideo] = React.useState(true)

  useEffect(() => {
    Uniwind.setTheme(isDark ? 'dark' : 'light')
  }, [isDark])

  const baseNavTheme = isDark ? DarkTheme : DefaultTheme
  const navigationTheme = {
    ...baseNavTheme,
    dark: isDark,
    colors: {
      ...baseNavTheme.colors,
      primary: bezTheme.primary,
      background: bezTheme.background,
      card: bezTheme.surfaceElevated,
      text: bezTheme.text,
      border: bezTheme.border,
      notification: bezTheme.secondary
    }
  }

  return (
    <HeroUINativeProvider>
      <KeyboardProvider>
        <NavigationContainer theme={navigationTheme}>
          <SystemBars style={isDark ? 'light' : 'dark'} />
          <DialogProvider>
            <ToastProvider>
              <MainStackNavigator />
              <SheetManager />
              <DialogManager />
              <UpdatePrompt />
              {showSplashVideo && <SplashVideoOverlay onFinish={() => setShowSplashVideo(false)} />}
            </ToastProvider>
          </DialogProvider>
        </NavigationContainer>
      </KeyboardProvider>
    </HeroUINativeProvider>
  )
}

// Redux-обёртка
function AppWithRedux() {
  return (
    <Provider store={store}>
      <PersistGate loading={<ActivityIndicator size="large" />} persistor={persistor}>
        <DatabaseInitializer>
          <ThemedApp />
        </DatabaseInitializer>
      </PersistGate>
    </Provider>
  )
}

// Корневой компонент приложения BeZ AI Assistant
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppWithRedux />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
