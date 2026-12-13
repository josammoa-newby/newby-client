import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { MyCommentItem } from '@/api/community';
import { formatRelativeTime } from '@/features/community/utils';
import { colors, spacing, typography } from '@/theme';
import { MYPAGE_TEXT } from './constants';

// 내가 쓴 답변 카드: 내용 2줄, 원글 제목, 시간, 도움돼요 N. 누르면 원글 상세로
export function MyCommentCard({ comment }: { comment: MyCommentItem }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/community/[id]', params: { id: comment.post.id } })}
      style={styles.card}
    >
      <Text numberOfLines={2} style={styles.content}>
        {comment.content}
      </Text>
      <Text numberOfLines={1} style={styles.postTitle}>
        {`${comment.parentId ? `${MYPAGE_TEXT.reply} · ` : ''}${comment.post.title}`}
      </Text>
      <View style={styles.meta}>
        <Text style={styles.metaText}>{formatRelativeTime(comment.createdAt)}</Text>
        <Text style={styles.metaText}>{`${MYPAGE_TEXT.helpful} ${comment.helpfulCount}`}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.white,
  },
  content: {
    ...typography.body,
    color: colors.textPrimary,
  },
  postTitle: {
    ...typography.caption,
    color: colors.textLabel,
  },
  meta: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  metaText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
