import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, spacing, typography } from '@/theme';
import { WRITE_TEXT } from './constants';
import { Sheet } from './Sheet';

type Props = {
  visible: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

// 내 글 ⋯ 메뉴: 수정 / 삭제
export function PostMenuSheet({ visible, onClose, onEdit, onDelete }: Props) {
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          onClose();
          onEdit();
        }}
        style={styles.row}
      >
        <Text style={styles.label}>{WRITE_TEXT.edit}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          onClose();
          onDelete();
        }}
        style={styles.row}
      >
        <Text style={[styles.label, styles.danger]}>{WRITE_TEXT.delete}</Text>
      </Pressable>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.md,
  },
  label: {
    ...typography.title,
    color: colors.textPrimary,
  },
  danger: {
    color: colors.primaryDark,
  },
});
