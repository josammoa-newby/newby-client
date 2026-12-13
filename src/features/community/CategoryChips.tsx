import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';
import { CATEGORY_LABELS } from './constants';
import type { CommunityCategory } from './types';

const KEYS: CommunityCategory[] = ['work', 'company_life', 'free'];

type Props = {
  value: CommunityCategory | null;
  onChange: (category: CommunityCategory) => void;
  disabled?: boolean;
};

// 글쓰기 카테고리 선택(필수). 업무 / 회사생활 / 자유
export function CategoryChips({ value, onChange, disabled = false }: Props) {
  return (
    <View style={styles.row}>
      {KEYS.map((key) => {
        const selected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected, disabled }}
            disabled={disabled}
            onPress={() => onChange(key)}
            style={[styles.chip, selected ? styles.chipSelected : styles.chipIdle]}
          >
            <Text style={[styles.label, { color: selected ? colors.primaryDark : colors.textLabel }]}>
              {CATEGORY_LABELS[key]}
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
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.circle,
    borderWidth: 1,
  },
  chipIdle: {
    borderColor: colors.surface,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceSelected,
  },
  label: {
    ...typography.action,
  },
});
