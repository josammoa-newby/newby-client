import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';
import { Avatar } from './Avatar';
import { communityLayout, COMMUNITY_TEXT } from './constants';
import { LevelBadge } from './LevelBadge';
import type { CommunityComment, CommunityReply } from './types';
import { formatRelativeTime } from './utils';

type BodyProps = {
  comment: CommunityReply;
  reply?: boolean;
};

function CommentBody({ comment, reply = false }: BodyProps) {
  return (
    <View style={[styles.row, reply && styles.reply]}>
      <Avatar nickname={comment.author.nickname} small />
      <View style={styles.main}>
        <View style={styles.head}>
          <Text numberOfLines={1} style={styles.nickname}>
            {comment.author.nickname}
          </Text>
          <LevelBadge level={comment.author.level} />
          <Text style={styles.time}>{formatRelativeTime(comment.createdAt)}</Text>
        </View>
        <Text style={styles.content}>{comment.content}</Text>
        <Text style={[styles.helpful, comment.helpfulMine && styles.helpfulMine]}>
          {`${COMMUNITY_TEXT.helpful} ${comment.helpfulCount}`}
        </Text>
      </View>
    </View>
  );
}

type Props = {
  comment: CommunityComment;
  // 채택 라벨에 쓰는 글쓴이 닉네임
  postAuthorNickname: string;
};

// 최상위 댓글 + 들여쓴 답글. 채택된 댓글에는 위에 "{글쓴이}님이 채택한 답변" 라벨
export function CommentItem({ comment, postAuthorNickname }: Props) {
  return (
    <View style={styles.item}>
      {comment.isAccepted && (
        <View style={styles.acceptedLabel}>
          <Text style={styles.acceptedText}>{`${postAuthorNickname}님이 채택한 답변`}</Text>
        </View>
      )}
      <CommentBody comment={comment} />
      {comment.replies.map((reply) => (
        <CommentBody key={reply.id} comment={reply} reply />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    gap: spacing.md,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  acceptedLabel: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.badgePaddingY,
    borderRadius: spacing.sm,
    backgroundColor: colors.surfaceSelected,
  },
  acceptedText: {
    ...typography.label,
    color: colors.primaryDark,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  reply: {
    marginLeft: communityLayout.replyIndent,
  },
  main: {
    flex: 1,
    gap: spacing.xs,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  nickname: {
    ...typography.cardTitle,
    flexShrink: 1,
    color: colors.textPrimary,
  },
  time: {
    ...typography.caption,
    color: colors.textMuted,
  },
  content: {
    ...typography.body,
    color: colors.textBody,
  },
  helpful: {
    ...typography.caption,
    color: colors.textMuted,
  },
  helpfulMine: {
    color: colors.primaryDark,
  },
});
