import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, opacity, radius, spacing, typography } from '@/theme';
import { COMMUNITY_LIMITS, COMMUNITY_TEXT, WRITE_TEXT, communityLayout } from './constants';
import type { ReplyTarget } from './useCommunityActions';

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  sending: boolean;
  replyTo: ReplyTarget | null;
  onCancelReply: () => void;
  // 답글 버튼을 누르면 화면이 입력창에 포커스를 줄 수 있게 받는다
  inputRef?: React.Ref<React.ComponentRef<typeof TextInput>>;
};

// 댓글 입력창 + 전송 버튼. 답글 대상이 있으면 위에 "{닉네임}님에게 답글 ✕" 배너가 뜬다.
// 빈 내용이거나 전송 중이면 전송을 막는다
export function CommentInput({ value, onChange, onSend, sending, replyTo, onCancelReply, inputRef }: Props) {
  const canSend = value.trim().length > 0 && !sending;
  return (
    <View style={styles.container}>
      {replyTo && (
        <View style={styles.banner}>
          <Text numberOfLines={1} style={styles.bannerText}>{`${replyTo.nickname}${WRITE_TEXT.replyingTo}`}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="답글 취소" hitSlop={12} onPress={onCancelReply}>
            <Text style={styles.bannerClose}>✕</Text>
          </Pressable>
        </View>
      )}
      <View style={styles.row}>
        <TextInput
          ref={inputRef}
          multiline
          editable={!sending}
          value={value}
          onChangeText={onChange}
          maxLength={COMMUNITY_LIMITS.comment}
          placeholder={COMMUNITY_TEXT.commentPlaceholder}
          placeholderTextColor={colors.chatPlaceholder}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSend, busy: sending }}
          disabled={!canSend}
          onPress={onSend}
          style={[styles.send, !canSend && styles.disabled]}
        >
          <Text style={styles.sendText}>{WRITE_TEXT.send}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.white,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
    backgroundColor: colors.surfaceSelected,
  },
  bannerText: {
    ...typography.caption,
    flex: 1,
    color: colors.primaryDark,
  },
  bannerClose: {
    ...typography.caption,
    color: colors.textLabel,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  input: {
    ...typography.body,
    flex: 1,
    minHeight: communityLayout.inputHeight,
    maxHeight: communityLayout.commentInputMaxHeight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.chip,
    backgroundColor: colors.chatField,
    color: colors.textPrimary,
  },
  send: {
    height: communityLayout.inputHeight,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.chip,
    backgroundColor: colors.primary,
  },
  sendText: {
    ...typography.action,
    color: colors.white,
  },
  disabled: {
    opacity: opacity.disabled,
  },
});
