import { StyleSheet, Text, View } from 'react-native';

import { diaryColors } from '@/features/diary/constants';
import { colors, spacing, typography } from '@/theme';

// `Lv.N` 배지. filled 면 주황 바탕 + 흰 글씨(XP 카드), 아니면 연주황 바탕 + 주황 글씨(프로필 카드)
export function LevelTag({ level, filled = false }: { level: number; filled?: boolean }) {
  return (
    <View style={[styles.tag, filled ? styles.filled : styles.soft]}>
      <Text style={[styles.text, { color: filled ? colors.white : colors.primary }]}>{`Lv.${level}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.badgePaddingY,
    borderRadius: spacing.xs,
  },
  soft: {
    backgroundColor: diaryColors.chipBackground,
  },
  filled: {
    backgroundColor: colors.primary,
  },
  text: {
    ...typography.badge,
  },
});
