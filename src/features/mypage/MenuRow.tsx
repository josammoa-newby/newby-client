import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, spacing, typography } from '@/theme';
import { mypageLayout } from './constants';

type Props = {
  label: string;
  // 오른쪽에 보이는 값 (개수 등)
  value?: string;
  danger?: boolean;
  onPress: () => void;
};

// 목록 한 줄: 왼쪽 라벨, 오른쪽 값과 화살표
export function MenuRow({ label, value, danger = false, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}>
      <Text style={[styles.label, danger && styles.danger]}>{label}</Text>
      {value !== undefined && <Text style={styles.value}>{value}</Text>}
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: mypageLayout.rowHeight,
    paddingHorizontal: spacing.screenPadding,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  label: {
    ...typography.title,
    flex: 1,
    color: colors.textPrimary,
  },
  danger: {
    color: colors.primaryDark,
  },
  value: {
    ...typography.body,
    color: colors.textMuted,
  },
  chevron: {
    ...typography.title,
    color: colors.textMuted,
  },
});
