import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';
import { Avatar } from './Avatar';
import { CATEGORY_LABELS, COMMUNITY_TEXT } from './constants';
import type { CommunityPostItem } from './types';
import { formatReactionSummary, formatRelativeTime } from './utils';

type Props = {
  post: CommunityPostItem;
  onPress: (id: string) => void;
};

// 목록의 글 한 개. 상태는 모르고 그리기만 한다
export function PostCard({ post, onPress }: Props) {
  const summary = formatReactionSummary(post.reactionPreview);
  const emojis = post.reactionPreview.emojis.slice(0, 3);

  return (
    <Pressable accessibilityRole="button" onPress={() => onPress(post.id)} style={styles.card}>
      <View style={styles.top}>
        <Avatar nickname={post.author.nickname} />
        <View style={styles.meta}>
          <Text numberOfLines={1} style={styles.nickname}>
            {post.author.nickname}
          </Text>
          <Text numberOfLines={1} style={styles.sub}>
            {`${CATEGORY_LABELS[post.category] ?? ''} · ${formatRelativeTime(post.createdAt)}`}
          </Text>
        </View>
        {post.hasAccepted && (
          <View style={styles.accepted}>
            <Text style={styles.acceptedText}>{COMMUNITY_TEXT.accepted}</Text>
          </View>
        )}
      </View>

      <Text numberOfLines={2} style={styles.title}>
        {post.title}
      </Text>

      <View style={styles.bottom}>
        <View style={styles.reactions}>
          {emojis.length > 0 && <Text style={styles.emojis}>{emojis.join('')}</Text>}
          {summary && (
            <Text numberOfLines={1} style={styles.summary}>
              {summary}
            </Text>
          )}
        </View>
        <Text style={styles.comments}>{`댓글 ${post.commentCount}`}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.white,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  meta: {
    flex: 1,
  },
  nickname: {
    ...typography.cardTitle,
    color: colors.textPrimary,
  },
  sub: {
    ...typography.caption,
    color: colors.textMuted,
  },
  accepted: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.badgePaddingY,
    borderRadius: radius.circle,
    backgroundColor: colors.primary,
  },
  acceptedText: {
    ...typography.badge,
    color: colors.white,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  reactions: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  emojis: {
    ...typography.body,
  },
  summary: {
    ...typography.caption,
    flexShrink: 1,
    color: colors.textLabel,
  },
  comments: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
