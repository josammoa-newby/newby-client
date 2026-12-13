import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';
import { CATEGORY_TABS, communityLayout } from './constants';
import type { CategoryFilter } from './types';

type Props = {
  value: CategoryFilter;
  onChange: (tab: CategoryFilter) => void;
};

// 전체 / 업무 / 회사생활 / 자유. 선택한 탭 아래에 주황 선을 긋는다
export function CategoryTabs({ value, onChange }: Props) {
  return (
    <View style={styles.row}>
      {CATEGORY_TABS.map((tab) => {
        const selected = tab.key === value;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.key)}
            style={[styles.tab, selected && styles.tabSelected]}
          >
            <Text style={[styles.label, { color: selected ? colors.textPrimary : colors.textMuted }]}>
              {tab.label}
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
    gap: spacing.xl,
    paddingHorizontal: spacing.screenPadding,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  tab: {
    paddingVertical: spacing.md,
    borderBottomWidth: communityLayout.tabBorder,
    borderBottomColor: 'transparent', // 비활성 탭 아래에는 아무것도 그리지 않아 행 전체의 얇은 구분선만 보인다
    marginBottom: -1, // 아래 구분선 위에 겹쳐 그린다
  },
  tabSelected: {
    borderBottomColor: colors.primary,
  },
  label: {
    ...typography.action,
  },
});
