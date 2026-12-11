import 'tsx/cjs'

import packageJson from './package.json'

// Read version from environment variable (set during build) or fallback to package.json
const appVersion = packageJson.version
const projectId = process.env.BEZ_EAS_PROJECT_ID?.trim()
const owner = process.env.BEZ_EAS_OWNER?.trim()
const profile = process.env.EAS_BUILD_PROFILE ?? process.env.PROFILE
// Cleartext is never enabled in QA or production. An isolated local development build may opt in.
const allowDevHttp = profile === 'development' && process.env.BEZ_DEV_HTTP === '1'

if (projectId === '80096eaf-3ad0-4b87-a466-15f04da1bacc') {
  throw new Error('The upstream EAS project is not allowed for BeZ builds.')
}

export default {
  expo: {
    name: 'BeZ AI Assistant',
    slug: 'bez-ai-assistant',
    ...(owner ? { owner } : {}),
    version: appVersion,
    // orientation: 'portrait', 锁定竖屏
    orientation: 'default',
    icon: './src/assets/app-icon/icon.png',
    scheme: 'bez-ai',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    updates: {
      // Enable OTA only after linking an independent BeZ EAS project.
      enabled: false
    },
    runtimeVersion: {
      policy: 'appVersion'
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.bez.ai.assistant',
      userInterfaceStyle: 'automatic',
      infoPlist: {
        LSApplicationQueriesSchemes: ['shortcuts'],
        NSSpeechRecognitionUsageDescription: 'Разрешите BeZ AI Assistant распознавать речь для голосового ввода.',
        NSBonjourServices: ['_cherrystudio._tcp', '_http._tcp'],
        NSLocalNetworkUsageDescription:
          'BeZ AI Assistant использует локальную сеть для поиска настольных приложений и подключения к ним.'
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './src/assets/images/adaptive-icon.png',
        backgroundColor: '#0D0F14'
      },
      edgeToEdgeEnabled: true,
      package: 'com.bez.ai.assistant',
      userInterfaceStyle: 'automatic',
      predictiveBackGestureEnabled: false,
      permissions: ['android.permission.ACCESS_WIFI_STATE', 'android.permission.CHANGE_WIFI_MULTICAST_STATE']
    },
    plugins: [
      './plugins/androidThemeColor',
      [
        'expo-build-properties',
        {
          ios: { deploymentTarget: '15.5' },
          android: {
            buildToolsVersion: '35.0.0',
            compileSdkVersion: 35,
            targetSdkVersion: 35,
            minSdkVersion: 24,
            gradleVersion: '8.13',
            androidGradlePluginVersion: '8.13.0',
            buildArchs: ['arm64-v8a'],
            usesCleartextTraffic: allowDevHttp
          }
        }
      ],
      [
        'expo-splash-screen',
        {
          image: './src/assets/images/ios-splash-icon.png',
          imageWidth: 144,
          resizeMode: 'contain',
          backgroundColor: '#ffffff',
          dark: {
            image: './src/assets/images/ios-splash-icon.png',
            backgroundColor: '#0D0F14'
          },
          ios: {
            splash: {
              image: './src/assets/images/ios-splash-icon.png',
              backgroundColor: '#ffffff',
              resizeMode: 'contain',
              dark: {
                image: './src/assets/images/ios-splash-icon.png',
                backgroundColor: '#0D0F14'
              }
            }
          },
          android: {
            splash: {
              image: './src/assets/images/ios-splash-icon.png',
              backgroundColor: '#ffffff',
              resizeMode: 'contain',
              dark: {
                image: './src/assets/images/ios-splash-icon.png',
                backgroundColor: '#0D0F14'
              }
            }
          }
        }
      ],
      'expo-localization',
      'expo-asset',
      [
        'expo-font',
        {
          fonts: ['./src/assets/fonts/FiraCode-Regular.ttf']
        }
      ],
      'expo-web-browser',
      'expo-sqlite',
      ['expo-secure-store', { configureAndroidBackup: true }],
      [
        'expo-document-picker',
        {
          iCloudContainerEnvironment: 'Production'
        }
      ],
      [
        'expo-image-picker',
        {
          photosPermission: 'Разрешите BeZ AI Assistant выбирать фотографии для отправки в чат.'
        }
      ],
      [
        'expo-camera',
        {
          cameraPermission: 'Разрешите BeZ AI Assistant использовать камеру.',
          recordAudioAndroid: true
        }
      ],
      [
        'expo-media-library',
        {
          photosPermission: 'Разрешите BeZ AI Assistant сохранять изображения в медиатеку.',
          savePhotosPermission: 'Разрешите BeZ AI Assistant сохранять изображения в медиатеку.',
          isAccessMediaLocationEnabled: true
        }
      ],
      [
        'expo-calendar',
        {
          calendarPermission: 'Разрешите BeZ AI Assistant доступ к календарю.',
          remindersPermission: 'Разрешите BeZ AI Assistant доступ к напоминаниям.'
        }
      ],
      ['react-native-compressor'],
      [
        'expo-speech-recognition',
        {
          microphonePermission: 'Разрешите BeZ AI Assistant использовать микрофон для голосового ввода.',
          speechRecognitionPermission: 'Разрешите BeZ AI Assistant распознавать речь.'
        }
      ],
      [
        'react-native-edge-to-edge',
        {
          android: {
            parentTheme: 'Material3',
            enforceNavigationBarContrast: false
          }
        }
      ],
      [
        'react-native-share',
        {
          ios: ['fb', 'instagram', 'twitter', 'tiktoksharesdk'],
          android: ['com.facebook.katana', 'com.instagram.android', 'com.twitter.android', 'com.zhiliaoapp.musically'],
          enableBase64ShareAndroid: true
        }
      ],
      './plugins/heapSize'
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
      tsconfigPaths: true
    },
    extra: {
      ...(projectId ? { eas: { projectId } } : {}),
      appVersion
    }
  }
}
