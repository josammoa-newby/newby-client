import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';
import { CATEGORY_LABELS, COMMUNITY_TEXT, communityLayout } from './constants';
import type { CommunityPostItem } from './types';

type Props = {
  posts: CommunityPostItem[];
  onPress: (id: string) => void;
};

// "지금 인기 주제": 카테고리와 상관없는 전체 인기글을 가로 카드로 보여 준다. 글이 없으면 섹션을 숨긴다
export function PopularTopics({ posts, onPress }: Props) {
  if (posts.length === 0) return null;
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{COMMUNITY_TEXT.popularTopics}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
        {posts.map((post, index) => (
          <Pressable
            key={post.id}
            accessibilityRole="button"
            onPress={() => onPress(post.id)}
            style={styles.card}
          >
            <Text style={styles.rank}>{index + 1}</Text>
            <Text numberOfLines={3} style={styles.title}>
              {post.title}
            </Text>
            <Text style={styles.meta}>{`${CATEGORY_LABELS[post.category] ?? ''} · 댓글 ${post.commentCount}`}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  heading: {
    ...typography.title,
    paddingHorizontal: spacing.screenPadding,
    color: colors.textPrimary,
  },
  list: {
    gap: communityLayout.popularCardGap,
    paddingHorizontal: spacing.screenPadding,
  },
  card: {
    width: communityLayout.popularCardWidth,
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.surfaceSelected,
  },
  rank: {
    ...typography.title,
    color: colors.primary,
  },
  title: {
    ...typography.action,
    color: colors.textPrimary,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
