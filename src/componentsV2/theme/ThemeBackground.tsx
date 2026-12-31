import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { View } from 'react-native'
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg'

import { useTheme } from '@/hooks/useTheme'

/**
 * Процедурный векторный фон активной темы BeZ AI Assistant.
 * Лёгкий и адаптивный: не нагружает память тяжёлыми растровыми обоями.
 */
export const ThemeBackground: React.FC = () => {
  const { bezTheme } = useTheme()
  const { backgroundGradient, patternType, patternColor, patternAccent, patternOpacity } = bezTheme

  return (
    <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
      <LinearGradient
        colors={backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: 'absolute', inset: 0 }}
      />

      <Svg
        viewBox="0 0 360 780"
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="100%"
        style={{ position: 'absolute', inset: 0, opacity: patternOpacity }}>
        {patternType === 'circuit' && (
          <G strokeWidth="1.2" fill="none">
            <Path d="M0 110 H70 L95 135 H185" stroke={patternColor} />
            <Path d="M360 160 H280 L255 185 H170 L145 210" stroke={patternAccent} />
            <Path d="M40 0 V85 L75 120 V260 L110 295" stroke={patternColor} />
            <Path d="M315 0 V140 L280 175 V330 L245 365" stroke={patternAccent} />
            <Path d="M0 540 H90 L125 505 H215 L250 540 H360" stroke={patternColor} />
            <Path d="M0 640 H110 L145 605 V710" stroke={patternAccent} />
            <Path d="M290 780 V620 L255 585 H180" stroke={patternColor} />
            <Path d="M65 780 V690 L95 660 H165" stroke={patternColor} />
            <Circle cx="185" cy="135" r="3.5" fill={patternColor} />
            <Circle cx="145" cy="210" r="3.5" fill={patternAccent} />
            <Circle cx="110" cy="295" r="3.5" fill={patternColor} />
            <Circle cx="245" cy="365" r="3.5" fill={patternAccent} />
            <Circle cx="145" cy="710" r="3.5" fill={patternAccent} />
            <Circle cx="180" cy="585" r="3.5" fill={patternColor} />
          </G>
        )}

        {patternType === 'bio' && (
          <G fill="none">
            <Circle cx="45" cy="120" r="115" fill={patternColor} opacity={0.22} />
            <Circle cx="320" cy="260" r="135" fill={patternAccent} opacity={0.18} />
            <Circle cx="90" cy="640" r="150" fill={patternAccent} opacity={0.18} />
            <Circle cx="310" cy="690" r="120" fill={patternColor} opacity={0.2} />
            <Path
              d="M0 240 Q90 190 180 250 T360 210"
              stroke={patternColor}
              strokeWidth="1.5"
              opacity={0.7}
            />
            <Path
              d="M0 530 Q100 470 200 540 T360 500"
              stroke={patternAccent}
              strokeWidth="1.5"
              opacity={0.7}
            />
          </G>
        )}

        {patternType === 'deco' && (
          <G stroke={patternColor} strokeWidth="1" fill="none">
            <Circle cx="180" cy="390" r="95" />
            <Circle cx="180" cy="390" r="165" stroke={patternAccent} opacity={0.5} />
            <Circle cx="180" cy="390" r="245" />
            <Line x1="180" y1="0" x2="180" y2="780" />
            <Line x1="0" y1="390" x2="360" y2="390" />
            <Line x1="0" y1="0" x2="360" y2="780" opacity={0.45} />
            <Line x1="360" y1="0" x2="0" y2="780" opacity={0.45} />
            <Path d="M18 18 H342 V762 H18 Z" strokeWidth="1.4" />
            <Path d="M26 26 H334 V754 H26 Z" stroke={patternAccent} strokeWidth="0.8" />
          </G>
        )}

        {patternType === 'metal' && (
          <G fill="none">
            <Rect x="10" y="10" width="340" height="760" rx="8" stroke={patternColor} strokeWidth="1.8" />
            <Line x1="0" y1="120" x2="360" y2="120" stroke={patternColor} strokeWidth="0.9" opacity={0.5} />
            <Line x1="0" y1="390" x2="360" y2="390" stroke={patternColor} strokeWidth="0.9" opacity={0.5} />
            <Line x1="0" y1="660" x2="360" y2="660" stroke={patternColor} strokeWidth="0.9" opacity={0.5} />
            <Circle cx="24" cy="24" r="4" fill={patternAccent} />
            <Circle cx="336" cy="24" r="4" fill={patternAccent} />
            <Circle cx="24" cy="756" r="4" fill={patternAccent} />
            <Circle cx="336" cy="756" r="4" fill={patternAccent} />
            <Path d="M0 190 H90 L120 220 H240 L270 190 H360" stroke={patternAccent} strokeWidth="1" opacity={0.45} />
            <Path d="M0 570 H110 L140 540 H220 L250 570 H360" stroke={patternAccent} strokeWidth="1" opacity={0.45} />
          </G>
        )}
      </Svg>
    </View>
  )
}
