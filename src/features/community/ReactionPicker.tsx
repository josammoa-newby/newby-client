import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';
import { REACTION_EMOJIS, WRITE_TEXT } from './constants';
import type { CommunityReaction } from './types';
import { Sheet } from './Sheet';

type Props = {
  visible: boolean;
  reactions: CommunityReaction[];
  onSelect: (emoji: string) => void;
  onClose: () => void;
};

// "+" 를 누르면 뜨는 이모지 선택창. 고르면 그 이모지를 토글한다 (내가 이미 누른 것은 강조)
export function ReactionPicker({ visible, reactions, onSelect, onClose }: Props) {
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text style={styles.title}>{WRITE_TEXT.reactionPickerTitle}</Text>
      <View style={styles.row}>
        {REACTION_EMOJIS.map((emoji) => {
          const mine = reactions.some((reaction) => reaction.emoji === emoji && reaction.mine);
          return (
            <Pressable
              key={emoji}
              accessibilityRole="button"
              accessibilityLabel={emoji}
              accessibilityState={{ selected: mine }}
              onPress={() => {
                onSelect(emoji);
                onClose();
              }}
              style={[styles.cell, mine ? styles.cellMine : styles.cellIdle]}
            >
              <Text style={styles.emoji}>{emoji}</Text>
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: radius.circle,
    borderWidth: 1,
  },
  cellIdle: {
    borderColor: colors.surface,
    backgroundColor: colors.surface,
  },
  cellMine: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceSelected,
  },
  emoji: {
    ...typography.stepTitle,
  },
});
