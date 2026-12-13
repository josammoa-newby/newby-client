import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

export function LevelBadge({ level }: { level: number }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>{`Lv.${level}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.badgePaddingY,
    borderRadius: radius.circle,
    backgroundColor: colors.surfaceSelected,
  },
  text: {
    ...typography.badge,
    color: colors.primaryDark,
  },
});
