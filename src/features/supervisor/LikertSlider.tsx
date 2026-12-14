import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontFamily, typography } from '@/theme';
import { LIKERT_LABELS, supervisorColors, supervisorLayout } from './constants';

type Props = {
  // 선택된 칸(0~3). 아직 고르지 않았으면 null
  index: number | null;
  onChange: (index: number) => void;
};

// 4점 슬라이더 (탭으로 선택). 선택 전에는 오리 아이콘이 첫 칸에 연하게 놓이고, 선택하면 해당 칸으로 이동한다.
// 드래그는 구현하지 않았다.
export function LikertSlider({ index, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const column = width / LIKERT_LABELS.length;
  const position = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(position, {
      toValue: (index ?? 0) * column,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [index, column, position]);

  const { duckSize, sliderDot, sliderRowHeight } = supervisorLayout;

  return (
    <View style={styles.container} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View style={[styles.row, { height: sliderRowHeight }]}>
        <View style={styles.line} />
        {LIKERT_LABELS.map((label, i) => (
          <Pressable
            key={i}
            accessibilityRole="radio"
            accessibilityLabel={label.replace('\n', ' ')}
            accessibilityState={{ selected: index === i }}
            onPress={() => onChange(i)}
            style={styles.cell}
          >
            <View style={[styles.dot, { width: sliderDot, height: sliderDot }]} />
          </Pressable>
        ))}
        {width > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.duck,
              {
                width: duckSize,
                height: duckSize,
                left: (column - duckSize) / 2,
                top: (sliderRowHeight - duckSize) / 2,
                opacity: index === null ? 0.35 : 1,
                transform: [{ translateX: position }],
              },
            ]}
          >
            <Image
              source={require('../../../assets/mypage/avatar-duck.png')}
              contentFit="cover"
              style={styles.duckImage}
            />
          </Animated.View>
        )}
      </View>
      <View style={styles.labels}>
        {LIKERT_LABELS.map((label, i) => (
          <Text key={i} style={[styles.label, index === i && styles.labelSelected]}>
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // 첫 점 중심 ~ 마지막 점 중심 (각 칸 폭의 1/8 ~ 7/8)
  line: {
    position: 'absolute',
    left: '12.5%',
    right: '12.5%',
    height: supervisorLayout.sliderLine,
    borderRadius: supervisorLayout.sliderLine,
    backgroundColor: colors.primary,
  },
  cell: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    borderRadius: supervisorLayout.sliderDot,
    borderWidth: supervisorLayout.sliderLine,
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },
  duck: {
    position: 'absolute',
    overflow: 'hidden',
    borderRadius: supervisorLayout.duckRadius,
    backgroundColor: supervisorColors.duckBg,
  },
  duckImage: {
    width: '100%',
    height: '100%',
  },
  labels: {
    flexDirection: 'row',
  },
  label: {
    ...typography.caption,
    flex: 1,
    textAlign: 'center',
    color: colors.textMuted,
  },
  labelSelected: {
    fontFamily: fontFamily.semiBold,
    color: colors.textPrimary,
  },
});
