import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components';
import { colors, opacity, radius, spacing, typography } from '@/theme';
import { WRITE_TEXT } from './constants';

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel?: string;
  // 요청 중이면 버튼을 잠가 중복 클릭을 막는다
  busy?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

// 확인 다이얼로그 (일기 DeleteConfirmModal 과 같은 모양)
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = WRITE_TEXT.cancel,
  busy = false,
  error,
  onCancel,
  onConfirm,
}: Props) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={busy ? undefined : onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          {message && <Text style={styles.body}>{message}</Text>}
          {error && <Text style={styles.error}>{error}</Text>}
          <View style={styles.buttons}>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={onCancel}
              style={[styles.cancel, busy && styles.disabled]}
            >
              <Text style={styles.cancelText}>{cancelLabel}</Text>
            </Pressable>
            <Button title={confirmLabel} loading={busy} onPress={onConfirm} style={styles.confirm} />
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
  error: {
    ...typography.caption,
    color: colors.primaryDark,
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
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
