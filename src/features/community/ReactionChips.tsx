import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';
import { communityLayout } from './constants';
import type { CommunityReaction } from './types';

type Props = {
  reactions: CommunityReaction[];
  onPressAdd: () => void;
};

// 반응 칩(이모지 + 개수). 내가 누른 것은 주황으로 강조만 하고, 아직 누를 수는 없다. "+" 는 준비 중 안내
export function ReactionChips({ reactions, onPressAdd }: Props) {
  return (
    <View style={styles.row}>
      {reactions.map((reaction) => (
        <View key={reaction.emoji} style={[styles.chip, reaction.mine ? styles.chipMine : styles.chipIdle]}>
          <Text style={styles.emoji}>{reaction.emoji}</Text>
          <Text style={[styles.count, { color: reaction.mine ? colors.primaryDark : colors.textLabel }]}>
            {reaction.count}
          </Text>
        </View>
      ))}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="반응 추가"
        onPress={onPressAdd}
        style={[styles.chip, styles.chipIdle]}
      >
        <Text style={[styles.count, { color: colors.textLabel }]}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: communityLayout.reactionChipPaddingY,
    borderRadius: radius.circle,
    borderWidth: 1,
  },
  chipIdle: {
    borderColor: colors.surface,
    backgroundColor: colors.surface,
  },
  chipMine: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceSelected,
  },
  emoji: {
    ...typography.body,
  },
  count: {
    ...typography.label,
  },
});
