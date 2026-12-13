import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components';
import { colors, radius, size, spacing, typography } from '@/theme';
import { DiaryError, DiaryLoading } from '@/features/diary/DiaryStatus';
import { Toast } from '@/features/diary/write/Toast';
import { Avatar } from './Avatar';
import { CommentItem } from './CommentItem';
import { CATEGORY_LABELS, COMMUNITY_TEXT, communityLayout } from './constants';
import { LevelBadge } from './LevelBadge';
import { ReactionChips } from './ReactionChips';
import { useCommunityPostDetail } from './useCommunityPostDetail';
import { useToast } from './useToast';
import { formatRelativeTime } from './utils';

const close = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/community');
};

// Figma 커뮤니티_상세(41:2987). 읽기 전용: 반응·댓글 입력은 모양만 있고 누르면 "준비 중이에요"
export function CommunityPostScreen({ id }: { id: string }) {
  const insets = useSafeAreaInsets();
  const d = useCommunityPostDetail(id);
  const toast = useToast();
  const comingSoon = () => toast.show(COMMUNITY_TEXT.comingSoon);

  let body: React.ReactElement;
  if (d.loading && !d.post) {
    body = <DiaryLoading />;
  } else if (d.notFound) {
    body = (
      <View style={styles.centered}>
        <Text style={styles.message}>{COMMUNITY_TEXT.postNotFound}</Text>
        <Button title={COMMUNITY_TEXT.back} onPress={close} />
      </View>
    );
  } else if (d.error || !d.post) {
    body = <DiaryError message={d.error ?? ''} onRetry={d.retry} />;
  } else {
    const post = d.post;
    let comments: React.ReactElement;
    if (d.commentsError && !d.comments) {
      comments = (
        <View style={styles.commentsState}>
          <Text style={styles.message}>{COMMUNITY_TEXT.commentsFailed}</Text>
          <Button title={COMMUNITY_TEXT.retry} onPress={d.retry} />
        </View>
      );
    } else if (!d.comments) {
      comments = <DiaryLoading />;
    } else if (d.comments.length === 0) {
      comments = (
        <View style={styles.commentsState}>
          <Text style={styles.message}>{COMMUNITY_TEXT.commentsEmpty}</Text>
        </View>
      );
    } else {
      comments = (
        <View>
          {d.comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} postAuthorNickname={post.author.nickname} />
          ))}
        </View>
      );
    }

    body = (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.category}>{CATEGORY_LABELS[post.category] ?? ''}</Text>
        <Text style={styles.postTitle}>{post.title}</Text>
        <View style={styles.author}>
          <Avatar nickname={post.author.nickname} />
          <View style={styles.authorMeta}>
            <View style={styles.authorLine}>
              <Text numberOfLines={1} style={styles.nickname}>
                {post.author.nickname}
              </Text>
              <LevelBadge level={post.author.level} />
            </View>
            <Text style={styles.time}>{formatRelativeTime(post.createdAt)}</Text>
          </View>
        </View>
        <Text style={styles.postContent}>{post.content}</Text>
        <ReactionChips reactions={post.reactions} onPressAdd={comingSoon} />
        <View style={styles.divider} />
        <Text style={styles.commentsHeading}>{`댓글 ${post.commentCount}`}</Text>
        {comments}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="뒤로가기" hitSlop={16} onPress={close}>
          <Image source={require('../../../assets/signup/back-arrow.svg')} style={styles.back} />
        </Pressable>
        <Text style={styles.title}>{COMMUNITY_TEXT.title}</Text>
        <View style={styles.headerSide} />
      </View>
      <View style={styles.flex}>{body}</View>
      {d.post && (
        <Pressable accessibilityRole="button" onPress={comingSoon} style={styles.input}>
          <Text style={styles.inputText}>{COMMUNITY_TEXT.commentPlaceholder}</Text>
        </Pressable>
      )}
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.screenPadding,
    paddingVertical: spacing.lg,
  },
  back: {
    width: size.backArrowWidth,
    height: size.backArrowHeight,
  },
  headerSide: {
    width: size.backArrowWidth,
  },
  title: {
    ...typography.header,
    flex: 1,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  content: {
    gap: spacing.lg,
    paddingHorizontal: spacing.screenPadding,
    // 아래 댓글 입력창이 마지막 댓글을 가리지 않게 입력창 높이 + 여유를 둔다
    paddingBottom: communityLayout.inputHeight + spacing.xl,
  },
  category: {
    ...typography.label,
    color: colors.primaryDark,
  },
  postTitle: {
    ...typography.header,
    color: colors.textPrimary,
  },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  authorMeta: {
    flex: 1,
    gap: spacing.badgePaddingY,
  },
  authorLine: {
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
  postContent: {
    ...typography.body,
    color: colors.textBody,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
  },
  commentsHeading: {
    ...typography.title,
    color: colors.textPrimary,
  },
  commentsState: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.xl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.screenPadding,
  },
  message: {
    ...typography.body,
    color: colors.textMuted,
  },
  input: {
    height: communityLayout.inputHeight,
    justifyContent: 'center',
    marginHorizontal: spacing.screenPadding,
    marginVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.circle,
    backgroundColor: colors.chatField,
  },
  inputText: {
    ...typography.body,
    color: colors.chatPlaceholder,
  },
});
