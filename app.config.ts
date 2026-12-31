import 'tsx/cjs'

import packageJson from './package.json'

// Read version from environment variable (set during build) or fallback to package.json
const appVersion = packageJson.version

export default {
  expo: {
    name: 'BeZ AI Assistant',
    slug: 'bez-ai-assistant',
    version: appVersion,
    orientation: 'default',
    icon: './src/assets/app-icon/icon.png',
    scheme: 'bez-ai-assistant',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    entryPoint: './src/app.js',
    updates: {
      url: 'https://u.expo.dev/80096eaf-3ad0-4b87-a466-15f04da1bacc'
    },
    runtimeVersion: {
      policy: 'appVersion'
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.bez.ai-assistant',
      userInterfaceStyle: 'automatic',
      infoPlist: {
        LSApplicationQueriesSchemes: ['shortcuts'],
        NSSpeechRecognitionUsageDescription: 'Allow BeZ AI Assistant to use speech recognition for voice input.',
        NSBonjourServices: ['_bezai._tcp', '_cherrystudio._tcp', '_http._tcp'],
        NSLocalNetworkUsageDescription:
          'BeZ AI Assistant needs to access the local network to discover and connect to desktop applications and local LLMs.'
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './src/assets/app-icon/icon.png',
        backgroundColor: '#05080F'
      },
      edgeToEdgeEnabled: true,
      package: 'com.bez.ai_assistant',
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
            usesCleartextTraffic: true
          }
        }
      ],
      [
        'expo-splash-screen',
        {
          image: './src/assets/app-icon/icon.png',
          imageWidth: 164,
          resizeMode: 'contain',
          backgroundColor: '#05080F',
          dark: {
            image: './src/assets/app-icon/icon.png',
            backgroundColor: '#05080F'
          },
          ios: {
            splash: {
              image: './src/assets/app-icon/icon.png',
              backgroundColor: '#05080F',
              resizeMode: 'contain',
              dark: {
                image: './src/assets/app-icon/icon.png',
                backgroundColor: '#05080F'
              }
            }
          },
          android: {
            splash: {
              image: './src/assets/app-icon/icon.png',
              backgroundColor: '#05080F',
              resizeMode: 'contain',
              dark: {
                image: './src/assets/app-icon/icon.png',
                backgroundColor: '#05080F'
              }
            }
          }
        }
      ],
      'expo-localization',
      'expo-asset',
      'expo-video',
      [
        'expo-font',
        {
          fonts: ['./src/assets/fonts/FiraCode-Regular.ttf']
        }
      ],
      'expo-web-browser',
      'expo-sqlite',
      [
        'expo-document-picker',
        {
          iCloudContainerEnvironment: 'Production'
        }
      ],
      [
        'expo-image-picker',
        {
          photosPermission: 'BeZ AI Assistant accesses your photos to attach images to chats.'
        }
      ],
      [
        'expo-camera',
        {
          cameraPermission: 'Allow BeZ AI Assistant to access your camera',
          recordAudioAndroid: true
        }
      ],
      [
        'expo-media-library',
        {
          photosPermission: 'Allow BeZ AI Assistant to save images to your photo library.',
          savePhotosPermission: 'Allow BeZ AI Assistant to save images to your photo library.',
          isAccessMediaLocationEnabled: true
        }
      ],
      [
        'expo-calendar',
        {
          calendarPermission: 'Allow BeZ AI Assistant to access your calendar.',
          remindersPermission: 'Allow BeZ AI Assistant to access your reminders.'
        }
      ],
      ['react-native-compressor'],
      [
        'expo-speech-recognition',
        {
          microphonePermission: 'Allow BeZ AI Assistant to use your microphone for voice input.',
          speechRecognitionPermission: 'Allow BeZ AI Assistant to use speech recognition.'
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
      eas: {
        projectId: '80096eaf-3ad0-4b87-a466-15f04da1bacc'
      },
      appVersion
    }
  }
}
