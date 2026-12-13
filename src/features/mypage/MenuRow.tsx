import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, spacing, typography } from '@/theme';
import { mypageLayout, mypageText } from './constants';

type Props = {
  label: string;
  // 오른쪽에 보이는 값 (개수 등). 없으면 화살표만
  value?: string;
  onPress: () => void;
};

// 카드 안 목록 한 줄: 왼쪽 라벨, 오른쪽 회색 값과 화살표
export function MenuRow({ label, value, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {value !== undefined && <Text style={styles.value}>{value}</Text>}
      <Image source={require('../../../assets/mypage/chevron.svg')} style={styles.chevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: mypageLayout.rowHeight,
  },
  label: {
    ...mypageText.row,
    flex: 1,
    color: colors.textPrimary,
  },
  value: {
    ...typography.body,
    color: colors.textMuted,
  },
  chevron: {
    width: mypageLayout.chevron,
    height: mypageLayout.chevron,
  },
});
