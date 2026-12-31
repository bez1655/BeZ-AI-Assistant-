import React from 'react'
import { View } from 'react-native'
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg'

import { useTheme } from '@/hooks/useTheme'

/**
 * Центральная векторная эмблема пустого чата / приветствия,
 * отражающая характер выбранной дизайнерской темы.
 */
export const ThemeHeroArtwork: React.FC<{ size?: number }> = ({ size = 112 }) => {
  const { bezTheme } = useTheme()
  const { patternType, primary, secondary, borderStrong, surfaceElevated } = bezTheme

  return (
    <View
      className="items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: surfaceElevated,
        borderWidth: 1.5,
        borderColor: borderStrong,
        shadowColor: primary,
        shadowOpacity: bezTheme.isDark ? 0.55 : 0.25,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 0 },
        elevation: 6
      }}>
      <Svg viewBox="0 0 100 100" width={size * 0.68} height={size * 0.68}>
        {patternType === 'circuit' && (
          <G fill="none" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M50 10 L82 28 V72 L50 90 L18 72 V28 Z" stroke={primary} strokeWidth="2.4" />
            <Path d="M50 24 L68 34 V66 L50 76 L32 66 V34 Z" stroke={secondary} strokeWidth="2" />
            <Circle cx="50" cy="50" r="9" fill={primary} opacity={0.9} />
            <Line x1="50" y1="10" x2="50" y2="24" stroke={primary} strokeWidth="2" />
            <Line x1="50" y1="76" x2="50" y2="90" stroke={primary} strokeWidth="2" />
            <Line x1="18" y1="50" x2="32" y2="50" stroke={secondary} strokeWidth="2" />
            <Line x1="68" y1="50" x2="82" y2="50" stroke={secondary} strokeWidth="2" />
          </G>
        )}

        {patternType === 'bio' && (
          <G fill="none" strokeLinecap="round">
            <Circle cx="50" cy="50" r="14" fill={primary} opacity={0.35} stroke={primary} strokeWidth="2.5" />
            <Circle cx="50" cy="20" r="6" fill={secondary} opacity={0.85} />
            <Circle cx="80" cy="36" r="5" fill={primary} opacity={0.85} />
            <Circle cx="76" cy="72" r="6" fill={secondary} opacity={0.85} />
            <Circle cx="24" cy="72" r="5" fill={primary} opacity={0.85} />
            <Circle cx="20" cy="36" r="6" fill={secondary} opacity={0.85} />
            <Line x1="50" y1="36" x2="50" y2="26" stroke={primary} strokeWidth="2" />
            <Line x1="62" y1="44" x2="75" y2="38" stroke={secondary} strokeWidth="2" />
            <Line x1="60" y1="60" x2="72" y2="68" stroke={primary} strokeWidth="2" />
            <Line x1="40" y1="60" x2="28" y2="68" stroke={secondary} strokeWidth="2" />
            <Line x1="38" y1="44" x2="25" y2="38" stroke={primary} strokeWidth="2" />
          </G>
        )}

        {patternType === 'deco' && (
          <G fill="none" stroke={borderStrong} strokeWidth="2">
            <Path d="M12 72 A38 38 0 0 1 88 72 Z" fill={`${primary}22`} />
            <Line x1="50" y1="72" x2="50" y2="22" stroke={primary} strokeWidth="2.4" />
            <Line x1="50" y1="72" x2="25" y2="32" />
            <Line x1="50" y1="72" x2="75" y2="32" />
            <Line x1="50" y1="72" x2="15" y2="52" stroke={secondary} />
            <Line x1="50" y1="72" x2="85" y2="52" stroke={secondary} />
            <Circle cx="50" cy="72" r="6" fill={primary} />
          </G>
        )}

        {patternType === 'metal' && (
          <G fill="none" stroke={primary} strokeWidth="2.6" strokeLinecap="round">
            <Circle cx="50" cy="50" r="26" />
            <Circle cx="50" cy="50" r="14" stroke={secondary} />
            <Rect x="46" y="14" width="8" height="10" rx="1.5" fill={primary} />
            <Rect x="46" y="76" width="8" height="10" rx="1.5" fill={primary} />
            <Rect x="14" y="46" width="10" height="8" rx="1.5" fill={primary} />
            <Rect x="76" y="46" width="10" height="8" rx="1.5" fill={primary} />
            <Line x1="36" y1="50" x2="36" y2="50" />
            <Line x1="42" y1="54" x2="42" y2="46" stroke={secondary} strokeWidth="2.2" />
            <Line x1="50" y1="59" x2="50" y2="41" stroke={secondary} strokeWidth="2.2" />
            <Line x1="58" y1="54" x2="58" y2="46" stroke={secondary} strokeWidth="2.2" />
          </G>
        )}
      </Svg>
    </View>
  )
}
