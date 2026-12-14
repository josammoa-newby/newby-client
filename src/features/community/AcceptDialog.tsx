import { Image } from 'expo-image';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components';
import { colors, fontFamily, opacity, radius, spacing, typography } from '@/theme';

type Props = {
  visible: boolean;
  // 채택할 답변 작성자의 표시 이름
  nickname: string;
  // 요청 중이면 버튼을 잠가 중복 클릭을 막는다
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

// 화면 전용 값 (theme 에 같은 값이 없음)
const DIM = 'rgba(23, 23, 28, 0.5)';
const ICON_SIZE = 64;

// Figma: 답변 채택 확인 다이얼로그. 딤/X/"아니오"는 닫기만 하고, "예"만 채택을 진행한다.
export function AcceptDialog({ visible, nickname, busy = false, onCancel, onConfirm }: Props) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={busy ? undefined : onCancel}>
      <Pressable style={styles.backdrop} onPress={busy ? undefined : onCancel}>
        {/* 카드 안쪽 탭이 딤 탭으로 전달되지 않게 한다 */}
        <Pressable style={styles.dialog} onPress={() => {}}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="닫기"
            disabled={busy}
            hitSlop={12}
            onPress={onCancel}
            style={styles.close}
          >
            <Image source={require('../../../assets/mypage/close.svg')} style={styles.closeIcon} />
          </Pressable>
          {/* 주황 체크 원형 아이콘: 이미지 에셋이 없어 View 로 그린 임시 대체 */}
          <View style={styles.icon}>
            <View style={styles.check} />
          </View>
          <Text style={styles.title}>{`${nickname}님의 답변을\n채택하시겠습니까?`}</Text>
          <Text style={styles.body}>
            {'채택한 답변은 질문의 대표 답변으로 등록되며,\n채택 후에는 변경할 수 없어요.'}
          </Text>
          <View style={styles.buttons}>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={onCancel}
              style={[styles.no, busy && styles.disabled]}
            >
              <Text style={styles.noText}>아니오</Text>
            </Pressable>
            <Button title="예" loading={busy} onPress={onConfirm} style={styles.yes} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl + spacing.sm, // 이미지 기준 좌우 여백 32
    backgroundColor: DIM,
  },
  dialog: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg + 2,
    paddingTop: spacing.xl + spacing.sm,
    paddingBottom: spacing.lg + 2,
    borderRadius: radius.aiCard,
    backgroundColor: colors.white,
  },
  close: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
  },
  closeIcon: {
    width: 24,
    height: 24,
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.circle,
    backgroundColor: colors.primary,
  },
  // 흰 체크 표시 (오른쪽·아래 테두리를 회전)
  check: {
    width: 16,
    height: 28,
    marginTop: -4,
    borderRightWidth: 5,
    borderBottomWidth: 5,
    borderColor: colors.white,
    transform: [{ rotate: '45deg' }],
  },
  title: {
    ...typography.question,
    fontFamily: fontFamily.bold,
    lineHeight: 30,
    marginTop: spacing.sm,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  body: {
    ...typography.label,
    fontSize: 13,
    lineHeight: 22,
    textAlign: 'center',
    color: colors.textMuted,
  },
  buttons: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    gap: 4, // 이미지 기준 두 버튼 사이 4
    marginTop: spacing.md,
  },
  no: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.buttonPaddingY,
    borderRadius: radius.input,
    backgroundColor: colors.surfaceSelected,
  },
  noText: {
    ...typography.button,
    color: colors.primaryDark,
  },
  yes: {
    flex: 1,
    borderRadius: radius.input, // "아니오" 와 같은 반지름
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
