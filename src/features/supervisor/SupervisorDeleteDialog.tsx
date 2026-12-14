import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, opacity, radius, spacing, typography } from '@/theme';

type Props = {
  // 삭제할 상사 닉네임. null 이면 닫혀 있다
  nickname: string | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

// 상사 삭제 확인 (임시 UI: 디자인 없음. Alert.alert 는 웹에서 동작하지 않아 직접 만든 Modal.
// 삭제 버튼 색은 community 의 삭제 라벨과 같은 primaryDark 를 쓴다)
export function SupervisorDeleteDialog({ nickname, deleting, onCancel, onConfirm }: Props) {
  return (
    <Modal transparent animationType="fade" visible={nickname !== null} onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <Text style={styles.title}>{nickname} 상사를 삭제할까요?</Text>
          <Text style={styles.body}>
            이 상사에 대한 학습 내용이 함께 삭제되고 되돌릴 수 없어요. 지난 AI 상담 기록은 남아요.
          </Text>
          <View style={styles.buttons}>
            <Pressable
              accessibilityRole="button"
              disabled={deleting}
              onPress={onCancel}
              style={[styles.cancel, deleting && styles.disabled]}
            >
              <Text style={styles.cancelText}>취소</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: deleting, busy: deleting }}
              disabled={deleting}
              onPress={onConfirm}
              style={[styles.confirm, deleting && styles.disabled]}
            >
              <Text style={styles.confirmText}>{deleting ? '삭제 중...' : '삭제'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.screenPadding,
    // 모달 뒤를 어둡게: 토큰에 어두운 값이 없어 shadow 색을 그대로 쓴다
    backgroundColor: colors.shadow,
  },
  dialog: {
    alignSelf: 'stretch',
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  body: {
    ...typography.body,
    color: colors.textBody,
  },
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cancel: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.buttonPaddingY,
  },
  cancelText: {
    ...typography.button,
    color: colors.textLabel,
  },
  confirm: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.buttonPaddingY,
    borderRadius: radius.button,
    backgroundColor: colors.primaryDark,
  },
  confirmText: {
    ...typography.button,
    color: colors.white,
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
