import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';
import { diaryColors } from '../constants';
import { MOODS, writeLayout } from './constants';

type Props = {
  // 서버에 저장된 값이 MOODS 에 없어도 받을 수 있게 string (칸이 선택되지 않을 뿐)
  value: string | null;
  onChange: (mood: string | null) => void;
};

// 감정 선택(선택 사항). 오리 아이콘 + 라벨 5칸. 선택한 칸을 다시 누르면 해제된다
export function MoodChips({ value, onChange }: Props) {
  return (
    <View style={styles.row}>
      {MOODS.map((mood) => {
        const selected = value === mood.label;
        return (
          <Pressable
            key={mood.label}
            accessibilityRole="button"
            accessibilityLabel={mood.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(selected ? null : mood.label)}
            style={[styles.cell, selected ? styles.cellSelected : styles.cellIdle]}
          >
            <Image source={mood.icon} contentFit="contain" style={styles.icon} />
            <Text style={[styles.label, { color: selected ? colors.primaryDark : colors.textLabel }]}>
              {mood.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: radius.chip,
    borderWidth: 1,
  },
  cellIdle: {
    borderColor: colors.surface, // 테두리 없는 모양. 선택 때 크기가 변하지 않게 배경과 같은 색으로 둔다
    backgroundColor: colors.surface,
  },
  cellSelected: {
    borderColor: colors.primary,
    backgroundColor: diaryColors.chipBackground,
  },
  icon: {
    width: writeLayout.moodIconWidth,
    height: writeLayout.moodIconHeight,
  },
  label: {
    ...typography.label,
  },
});
