import { Pressable, StyleSheet, Text } from 'react-native';

import { Sheet } from '@/features/community/Sheet';
import { colors, spacing, typography } from '@/theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  onDelete: () => void;
};

// 상사 카드 ⋯ 메뉴 (임시 UI: 디자인 없음). community/PostMenuSheet 와 같은 패턴으로 삭제 하나만 둔다
export function SupervisorMenuSheet({ visible, onClose, onDelete }: Props) {
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          onClose();
          onDelete();
        }}
        style={styles.row}
      >
        <Text style={styles.danger}>삭제</Text>
      </Pressable>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.md,
  },
  danger: {
    ...typography.title,
    color: colors.primaryDark,
  },
});
